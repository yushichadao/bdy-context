# Quick Start
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Download

The portable package needs no installation; the target machine does not need a separate installation of Node, Python, npm or node_modules. It bundles Node 22 and a slim Python 3.14, does not read the system PATH and does not write to the registry.

Download `bdy-context-v0.99.0.zip` from https://github.com/yushichadao/bdy-context/releases/latest and extract it to any directory. Inside the package, `app/data/` contains only stubs and no one's session content.

## Open the dashboard

Two ways:

1. Put the directory in the WorkBuddy / WorkBuddy Code skills directory and say "open the context dashboard". The AI follows `SKILL.md`.
2. On Windows, double-click `打开看板.bat`.

Equivalent command, where `SKILL_DIR` is the skill root directory:

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
# 上下文看板已就绪：http://127.0.0.1:4178/
```

When there is no local snapshot, `open` first collects data, then starts the service in the background and opens the browser; an existing snapshot is reused directly, and while the service runs it performs incremental refreshes based on transcript changes. If the port is occupied, a free one is chosen automatically.

## Stop and keep-alive

- `stop`: stops only the current service and keeps the scheduled task.
- `keepalive off`: removes the Windows scheduled task and stops the service.
- Keep-alive depends on the current user's permissions; it fails if company policy disables `schtasks.exe` or `wscript.exe`, if the Task Scheduler service is disabled, or if the user is not logged in.

For the full command list and troubleshooting, see the repository's `docs/OPERATIONS.md`.

Back to [Wiki Home](Home).
