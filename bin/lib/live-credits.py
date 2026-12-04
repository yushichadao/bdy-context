"""
Fetch WorkBuddy credits from the REAL billing API using the signed-in desktop
app's own access token, read from the app process memory. Fully automatic:
no user input, no cookie files. Each machine reads its own logged-in account.

Windows only (uses win32 APIs); on other platforms prints nothing and exits 0.
Output: the raw API JSON on stdout on success; on authentication/network failure a
small structured error object with the HTTP status and non-sensitive token claims.
Never print the token itself.
"""
import sys, json, re, base64, ctypes, time, os
from ctypes import wintypes

# The bundled runtime has no console locale assumptions: always emit UTF-8 so
# the Node collector can parse Chinese package names reliably on any machine.
try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass

ENDPOINT = 'https://www.workbuddy.cn'
SUMMARY_PATH = '/billing/meter/get-user-resource-summary'
# The desktop client resolves the user id from GET /console/accounts (the account
# object returned by the signed-in session) and injects it as X-User-Id via a
# request interceptor. It does NOT use the JWT `sub` claim. On some machines the
# two differ, which made every billing request 401 even with a valid token.
ACCOUNTS_PATH = '/console/accounts'

# Bound the two phases separately. A full Windows memory scan can take ~19s on a
# cloned VM, and the useful copilot token may sit in a later process. The old
# 9s cap plus "stop after 12 hits" threw it away, so every request got 401 even
# though the token itself was valid. Scan gets a budget wide enough to cover all
# processes; the request phase still gets a FRESH budget. Both are recorded so a
# slow machine can be diagnosed from the error summary.
SCAN_BUDGET_S = 25.0
REQUEST_BUDGET_S = 8.0
REQUEST_TIMEOUT_S = 3.0
_SCAN_START = time.monotonic()
_REQUEST_START = None


def _scan_remaining():
    return SCAN_BUDGET_S - (time.monotonic() - _SCAN_START)


def _request_remaining():
    if _REQUEST_START is None:
        return REQUEST_BUDGET_S
    return REQUEST_BUDGET_S - (time.monotonic() - _REQUEST_START)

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
                # The signed-in desktop process is named WorkBuddy-app.exe on
                # current builds, not workbuddy.exe. Older releases and the
                # CodeBuddy CN client use other names; cover all of them so a
                # rename never silently turns the automatic credit lookup into
                # a 0.05s empty scan again.
                base = os.path.basename(name).lower()
                if base in ('workbuddy.exe', 'workbuddy-app.exe', 'codebuddy.exe', 'codebuddy cn.exe'):
                    pids.append(pid)
            except Exception:
                continue
    except Exception:
        pids = []  # never bind to a machine-specific PID

    pat = re.compile(rb'eyJ[A-Za-z0-9_%.-]{40,4000}')
    tokens = {}
    for pid in pids:
        try:
            h = win32api.OpenProcess(win32con.PROCESS_VM_READ | win32con.PROCESS_QUERY_INFORMATION, False, pid)
        except Exception:
            continue
        addr = 0
        try:
            while addr < 0x7FFFFFFF00000000:
                # A whole-process scan can take 20s+ on a busy machine. Stop at
                # the cap and use whatever tokens were already found, instead of
                # blowing the collector's deadline before a single request runs.
                if _scan_remaining() <= 0:
                    break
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
                                # Keep every unexpired JWT, not just the account
                                # client's tokens. The billing gateway may accept a
                                # different audience/client than the one we first
                                # guessed; filtering here used to throw away the
                                # only credential that could work. Try them all.
                                if exp <= int(time.time()):
                                    continue
                                aud = obj.get('aud', '')
                                app_type = obj.get('app_type', '')
                                issuer = obj.get('iss', '')
                                if t not in tokens or exp > tokens[t][0]:
                                    tokens[t] = (exp, obj.get('sub', ''), aud, app_type, issuer)
                            except Exception:
                                pass
                addr = base + size
                if not size:
                    break
        finally:
            h.Close()
    # Prefer copilot-realm account tokens: those are the ones the desktop client
    # uses and the only ones proven to pass /console/accounts. Within that group
    # take the freshest token, then one carrying a uid.
    # Return (token, exp, uid, aud, app_type, issuer) so main() can try each
    # claim profile without re-decoding the JWT.
    def priority(meta):
        exp, uid, aud, app_type, issuer = meta
        preferred = ('/realms/copilot' in str(issuer)) and str(aud) == 'account'
        return (1 if preferred else 0, exp, bool(uid))
    ordered = sorted(tokens.items(), key=lambda kv: priority(kv[1]), reverse=True)
    return [(t, meta[0], meta[1], meta[2], meta[3], meta[4]) for t, meta in ordered]

def _request_headers(token, uid=None):
    headers = {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token,
        'Accept': 'application/json',
        'User-Agent': 'WorkBuddy/1.0',
        'Origin': 'https://www.workbuddy.cn',
    }
    if uid:
        headers['X-User-Id'] = uid
    return headers


def _urlopen_budgeted(req):
    """Open a request under both the fixed timeout and the request-phase budget."""
    import urllib.request
    budget = _request_remaining()
    if budget <= 0.5:
        raise TimeoutError('request budget exhausted before request')
    return urllib.request.urlopen(req, timeout=max(0.5, min(REQUEST_TIMEOUT_S, budget - 0.2)))


def _resolve_account_uid(token, jwt_uid):
    """Return (uid, personal_found, rejected) exactly as the desktop client does.

    The real client reads the account object from GET /console/accounts and sets
    X-User-Id = account.uid. It never derives the header from the JWT `sub`.
    Try that first so machines where the two differ (the VM) send the right id.
    `rejected=True` means the token itself was refused (401/403); such a token
    will also fail billing, so the caller can skip it and save a request.
    Falls back to the JWT uid only on network/parse failure, never raises.
    """
    import urllib.request, urllib.error
    try:
        req = urllib.request.Request(ENDPOINT + ACCOUNTS_PATH, data=None, method='GET',
                                     headers=_request_headers(token))
        with _urlopen_budgeted(req) as resp:
            data = json.loads(resp.read().decode('utf-8', 'replace'))
        accounts = (data.get('data') or {}).get('accounts') if isinstance(data, dict) else None
        if isinstance(accounts, list) and accounts:
            # Prefer the personal account, matching profile()'s selection order.
            chosen = None
            for acct in accounts:
                if not acct.get('enterpriseId') and not acct.get('enterprise_id'):
                    chosen = acct
                    break
            chosen = chosen or accounts[0]
            uid = chosen.get('uid') or chosen.get('uin') or ''
            if uid:
                return str(uid), True, False
        # 200 but empty accounts: treat as rejected, no billing will work either.
        return '', False, True
    except urllib.error.HTTPError as exc:
        return '', False, int(exc.code) in (401, 403)
    except Exception:
        pass
    return jwt_uid or '', False, False


def _call_api(token, uid):
    import urllib.request
    req = urllib.request.Request(ENDPOINT + SUMMARY_PATH, data=b'{}', method='POST',
                                 headers=_request_headers(token, uid))
    with _urlopen_budgeted(req) as resp:
        body = resp.read().decode('utf-8', 'replace')
        data = json.loads(body)
    value = data.get('data') if isinstance(data, dict) else None
    if not isinstance(value, dict) or not isinstance(value.get('Packages'), list):
        raise ValueError('no packages in response')
    return data

def _error_summary(errors, token_count, profiles=None):
    """Pick the most actionable failure and describe it without secrets."""
    http_errors = [e for e in errors if e.get('kind') == 'http']
    pick = next((e for e in http_errors if e.get('status') == 401), None)
    if pick is None and http_errors:
        pick = http_errors[-1]
    if pick is None and errors:
        pick = errors[-1]
    if pick is None:
        return None
    if pick.get('kind') == 'scan':
        message = '内存扫描未找到可用凭证（' + str(pick.get('reason', '未知原因')) + '）'
    elif pick.get('kind') == 'http':
        message = '积分接口 HTTP %d' % int(pick['status'])
        details = []
        if pick.get('app_type'):
            details.append('凭证 app_type=' + str(pick['app_type']))
        if pick.get('aud'):
            details.append('aud=' + str(pick['aud']))
        if pick.get('issuer'):
            details.append('iss=' + str(pick['issuer']))
        if details:
            message += '（' + '，'.join(details) + '）'
    else:
        message = '积分接口请求失败（' + str(pick.get('reason', '未知错误')) + '）'
    summary = dict(pick)
    summary.update(message=message, attempts=len(errors), tokenCount=token_count)
    # Distinct claim profiles found in memory (no token values), so a machine
    # that only has WorkBuddy can show *which* audiences were actually tried.
    if profiles:
        summary['triedProfiles'] = profiles
    return {'_bdyError': summary}


def main():
    try:
        import win32api  # noqa: F401
    except Exception:
        return 0  # non-Windows / no pywin32: silent degrade
    try:
        tokens = _windows_token_candidates()
    except Exception:
        return 0
    scan_seconds = round(time.monotonic() - _SCAN_START, 2)
    scan_exhausted = _scan_remaining() <= 0
    import urllib.error
    errors = []
    # Deduplicate claim profiles: many memory hits are the same token repeated.
    # Try at most a few tokens per unique (aud, app_type, has-uid) profile so a
    # machine with only WorkBuddy still exercises every credential type without
    # hammering the gateway with hundreds of identical requests.
    seen_profiles = {}
    selected = []
    for token, exp, uid, aud, app_type, issuer in tokens:
        profile = (str(aud), str(app_type), bool(uid), str(issuer))
        count = seen_profiles.get(profile, 0)
        if count >= 4:
            continue
        seen_profiles[profile] = count + 1
        selected.append((token, uid, aud, app_type, issuer))
    tried_profiles = [
        {'aud': a, 'app_type': t, 'hasUserId': u, 'issuer': s, 'attempts': n}
        for (a, t, u, s), n in seen_profiles.items()
    ]
    # The request budget starts HERE, after the scan. Resetting it here is what
    # keeps a 20s scan on a busy VM from leaving zero time for any request.
    global _REQUEST_START
    _REQUEST_START = time.monotonic()
    uid_sources = []
    for token, jwt_uid, aud, app_type, issuer in selected[:40]:
        if _request_remaining() <= 0.5:
            break
        # Resolve the account uid the same way the desktop client does, then send
        # it as X-User-Id. This is the fix for machines where JWT sub != account
        # uid; those machines used to get 401 on every billing request. We stop at
        # the first token that succeeds, so on a healthy machine this is a single
        # extra request, not one per token.
        uid, personal, rejected = _resolve_account_uid(token, jwt_uid)
        uid_sources.append({'source': 'console-accounts' if personal else ('rejected' if rejected else 'jwt-sub'),
                            'hasUserId': bool(uid)})
        if rejected:
            errors.append({'kind': 'http', 'status': 401,
                           'note': 'rejected by /console/accounts'})
            # Still try billing once with the JWT uid. Some gateways allow the
            # billing path while refusing /console/accounts; skipping entirely
            # would make this machine worse than the old code. Cap the fallback
            # to the first few tokens so a VM full of bad tokens cannot burn the
            # whole request budget here.
            if not jwt_uid or _request_remaining() <= 2.0:
                continue
            uid = jwt_uid
            personal = False
        try:
            data = _call_api(token, uid)
            # Attach the account id used for this request so the collector can
            # verify the billing balance belongs to the same person as the local
            # session_usage rows. Never write the raw token itself to stdout.
            if isinstance(data, dict):
                data = dict(data)
                data['_bdyAccount'] = {'id': uid} if uid else {}
                # Diagnostic marker: proves the VM used the real account uid rather
                # than the JWT sub that used to cause 401 everywhere.
                data['_bdyUidSource'] = 'console-accounts' if personal else 'jwt-sub'
            sys.stdout.write(json.dumps(data, ensure_ascii=False))
            return 0
        except urllib.error.HTTPError as exc:
            item = {'kind': 'http', 'status': int(exc.code)}
            if app_type:
                item['app_type'] = app_type
            if aud:
                item['aud'] = aud
            if issuer:
                item['issuer'] = issuer
            if uid:
                item['hasUserId'] = True
            errors.append(item)
        except Exception as exc:
            errors.append({'kind': 'network', 'reason': type(exc).__name__})
    # Even when the scan found nothing or the request phase never ran, emit a
    # structured error. Empty stdout is indistinguishable from a killed process
    # and is exactly what produced the misleading "timeout" in the first place.
    if not errors:
        errors.append({'kind': 'scan', 'reason': 'no usable token within scan cap'})
    summary = _error_summary(errors, len(tokens), tried_profiles)
    if summary is not None:
        payload = summary.get('_bdyError', {})
        # Separate scan and request timings so a slow VM is diagnosable at a
        # glance: a large scanSeconds with no requests means the scan cap bit.
        payload['scanSeconds'] = scan_seconds
        payload['scanExhausted'] = bool(scan_exhausted)
        payload['requestSeconds'] = round(time.monotonic() - _REQUEST_START, 2)
        payload['elapsedSeconds'] = round(time.monotonic() - _SCAN_START, 2)
        payload['scanBudgetSeconds'] = SCAN_BUDGET_S
        payload['requestBudgetSeconds'] = REQUEST_BUDGET_S
        payload['requestTimeoutSeconds'] = REQUEST_TIMEOUT_S
        payload['budgetExhausted'] = _request_remaining() <= 0.5
        # How often the real account uid was resolved vs falling back to JWT sub.
        # If the VM still fails, this shows whether /console/accounts is reachable.
        if uid_sources:
            payload['uidResolution'] = {
                'consoleAccounts': sum(1 for u in uid_sources if u['source'] == 'console-accounts'),
                'jwtSubFallback': sum(1 for u in uid_sources if u['source'] == 'jwt-sub'),
                'rejected': sum(1 for u in uid_sources if u['source'] == 'rejected'),
                'withUserId': sum(1 for u in uid_sources if u['hasUserId']),
                'attempts': len(uid_sources),
            }
        sys.stdout.write(json.dumps(summary, ensure_ascii=False))
    return 0

if __name__ == '__main__':
    sys.exit(main())
