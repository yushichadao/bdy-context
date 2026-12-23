# Dashboard Features
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

| Card | Question it answers |
| --- | --- |
| Context stats / Token stats | How much context a session used, and how much is taken by the system prompt, tool definitions, user messages, injected content, assistant replies and tool results. |
| Current context | What is in the model window right now; the stacked bar shows each item against the full window. |
| Context timeline | How much each request grew the window, and at which step compaction, pruning, skill injection and model switches happened. |
| Context browser | The original text of any step, with tool parameters, tool results and assistant replies that can be expanded and checked. |
| Events / File activity / Command execution | Which files the Agent read or wrote, which commands it ran, and what the results were. |
| Fleet and insights | The relationship between the current Agent, its parent and subagents; how context changes when multiple sessions are viewed together. |

## Reading the details

- The dashboard lets you switch between WorkBuddy, WorkBuddy Code, or both combined.
- Session titles and paths come from the real values in the transcript, with Windows backslashes kept intact.
- Subagents are not listed as separate sessions, but are fully preserved in the timeline, statistics and fleet views.
- Long lists show 50 items per page; the list window is fixed to the viewport height and scrolls internally, with the pager pinned to the bottom of the card.
- Timestamps are localized to the browser language, active duration uses unlimited `H:MM:SS`, and idle periods over 30 minutes are not counted.
- The timeline supports scroll-wheel zooming and fit-to-width.

For the origin of the interface details, see the repository's `docs/DIFFERENCES.md`.

Back to [Wiki Home](Home).
