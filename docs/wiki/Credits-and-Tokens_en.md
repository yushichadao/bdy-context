# Credits and Tokens
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## The two standards for tokens

- Estimated: locally rebuilt context composition at roughly 4 characters ≈ 1 token, plus fixed overhead for messages and text blocks, reconstructed from the transcript.
- Actual: the model usage already written to disk in WorkBuddy / WorkBuddy Code sessions, read directly by the dashboard without requesting it from the provider.

The two are shown separately and never mixed. The footer text does not include a provider-reported standard.

## The two parts of credits

- Historical usage: from the `session_usage` table of the local `workbuddy.db`, attributed by request, without depending on login.
- Account balance: from the read-only API of workbuddy.cn, cross-checked for the same person against local usage. It is bound by account rather than machine ID, so the same account gets a real-time value even on a different machine.

When the balance cannot be retrieved, the dashboard shows "balance unavailable" rather than inventing a number. Credits are not currency, and other providers' model prices are not used to explain the numbers here.

## Credentials and the switch

A balance query needs a logged-in state. The automatic path reads the data of the user's own, local, logged-in account: on Windows, the built-in Python reads the access token from the running WorkBuddy process memory; the browser path reads only the login cookie for the workbuddy.cn domain. Neither is written to disk, written to logs, or sent out.

If you do not want the automatic path enabled, set `WORKBUDDY_NO_AUTO_CREDENTIALS=1` and use a manually supplied `WORKBUDDY_ACCESS_TOKEN` / `WORKBUDDY_COOKIE`, or supply `WORKBUDDY_CREDITS_JSON` directly to skip the API.

For credential priority, same-person checks and troubleshooting, see the repository's `docs/OPERATIONS.md`.

Back to [Wiki Home](Home).
