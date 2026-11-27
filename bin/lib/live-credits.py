"""
Fetch WorkBuddy credits from the REAL billing API using the signed-in desktop
app's own access token, read from the app process memory. Fully automatic:
no user input, no cookie files. Each machine reads its own logged-in account.

Windows only (uses win32 APIs); on other platforms prints nothing and exits 0.
Output: the raw API JSON on stdout on success; nothing on failure.
"""
import sys, json, re, base64, ctypes
from ctypes import wintypes

# The bundled runtime has no console locale assumptions: always emit UTF-8 so
# the Node collector can parse Chinese package names reliably on any machine.
try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass

ENDPOINT = 'https://www.workbuddy.cn'
SUMMARY_PATH = '/billing/meter/get-user-resource-summary'

def _windows_token_candidates():
    import win32api, win32con, win32process
    kernel32 = ctypes.WinDLL('kernel32', use_last_error=True)
    kernel32.VirtualQueryEx.argtypes = [wintypes.HANDLE, wintypes.LPCVOID, ctypes.c_void_p, ctypes.c_size_t]
    kernel32.VirtualQueryEx.restype = ctypes.c_size_t
    kernel32.ReadProcessMemory.argtypes = [wintypes.HANDLE, wintypes.LPCVOID, wintypes.LPVOID, ctypes.c_size_t, ctypes.POINTER(ctypes.c_size_t)]
    kernel32.ReadProcessMemory.restype = wintypes.BOOL

    class MBI(ctypes.Structure):
        _fields_ = [('BaseAddress', ctypes.c_void_p), ('AllocationBase', ctypes.c_void_p),
                    ('AllocationProtect', wintypes.DWORD), ('RegionSize', ctypes.c_size_t),
                    ('State', wintypes.DWORD), ('Protect', wintypes.DWORD), ('Type', wintypes.DWORD)]

    # Find WorkBuddy/daemon processes by name via EnumProcesses
    pids = []
    try:
        for pid in win32process.EnumProcesses():
            try:
                hProc = win32api.OpenProcess(win32con.PROCESS_QUERY_INFORMATION | win32con.PROCESS_VM_READ, False, pid)
                name = win32process.GetModuleFileNameEx(hProc, 0)
                hProc.Close()
                if name.lower().endswith('workbuddy.exe'):
                    pids.append(pid)
            except Exception:
                continue
    except Exception:
        pids = []  # never bind to a machine-specific PID

    pat = re.compile(rb'eyJ[A-Za-z0-9_.-]{40,1500}')
    tokens = {}
    for pid in pids:
        try:
            h = win32api.OpenProcess(win32con.PROCESS_VM_READ | win32con.PROCESS_QUERY_INFORMATION, False, pid)
        except Exception:
            continue
        addr = 0
        try:
            while addr < 0x7FFFFFFF00000000:
                mbi = MBI()
                if not kernel32.VirtualQueryEx(ctypes.c_void_p(int(h)), ctypes.c_void_p(addr), ctypes.byref(mbi), ctypes.sizeof(mbi)):
                    break
                base = mbi.BaseAddress or 0
                size = mbi.RegionSize or 0
                if mbi.State == 0x1000 and mbi.Protect in (0x01, 0x04, 0x20, 0x40) and 0 < size < 200_000_000:
                    buf = ctypes.create_string_buffer(size)
                    read = ctypes.c_size_t(0)
                    if kernel32.ReadProcessMemory(ctypes.c_void_p(int(h)), ctypes.c_void_p(base), buf, size, ctypes.byref(read)) and read.value:
                        for m in pat.finditer(buf.raw[:read.value]):
                            t = m.group(0).decode('ascii', 'ignore')
                            try:
                                payload = t.split('.')[1]
                                obj = json.loads(base64.urlsafe_b64decode(payload + '=' * (-len(payload) % 4)))
                                exp = int(obj.get('exp', 0))
                                aud = obj.get('aud', '')
                                if aud in ('account', 'codebuddy') or obj.get('app_type'):
                                    if t not in tokens or exp > tokens[t][0]:
                                        tokens[t] = (exp, obj.get('sub', ''))
                            except Exception:
                                pass
                addr = base + size
                if not size:
                    break
        finally:
            h.Close()
    # Prefer tokens farthest in the future (the freshest access tokens), then by uid presence
    ordered = sorted(tokens.items(), key=lambda kv: (kv[1][0], bool(kv[1][1])), reverse=True)
    return [t for t, _ in ordered]

def _call_api(token, uid):
    import urllib.request, urllib.error
    headers = {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token,
        'Accept': 'application/json',
        'User-Agent': 'WorkBuddy/1.0',
        'Origin': 'https://www.workbuddy.cn',
    }
    if uid:
        headers['X-User-Id'] = uid
    req = urllib.request.Request(ENDPOINT + SUMMARY_PATH, data=b'{}', method='POST', headers=headers)
    with urllib.request.urlopen(req, timeout=12) as resp:
        body = resp.read().decode('utf-8', 'replace')
        data = json.loads(body)
    value = data.get('data') if isinstance(data, dict) else None
    if not isinstance(value, dict) or not isinstance(value.get('Packages'), list):
        raise ValueError('no packages in response')
    return data

def main():
    try:
        import win32api  # noqa: F401
    except Exception:
        return 0  # non-Windows / no pywin32: silent degrade
    try:
        tokens = _windows_token_candidates()
    except Exception:
        return 0
    for token in tokens[:12]:
        try:
            obj = json.loads(base64.urlsafe_b64decode(token.split('.')[1] + '=' * (-len(token.split('.')[1]) % 4)))
            uid = obj.get('sub', '')
        except Exception:
            uid = ''
        try:
            data = _call_api(token, uid)
            # Attach the account id decoded from this token so the collector can
            # verify the billing balance belongs to the same person as the local
            # session_usage rows. Never write the raw token itself to stdout.
            if isinstance(data, dict):
                data = dict(data)
                data['_bdyAccount'] = {'id': uid} if uid else {}
            sys.stdout.write(json.dumps(data, ensure_ascii=False))
            return 0
        except Exception:
            continue
    return 0

if __name__ == '__main__':
    sys.exit(main())
