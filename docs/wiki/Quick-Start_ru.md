# Быстрый старт
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Скачивание

Портативный пакет не требует установки: на целевом компьютере не нужно отдельно ставить Node, Python, npm или node_modules. Встроены Node 22 и компактный Python 3.14; системный PATH не читается, реестр не изменяется.

Скачайте `bdy-context-v0.99.0.zip` с https://github.com/yushichadao/bdy-context/releases/latest и распакуйте в любой каталог. Внутри пакета в `app/data/` находятся только пустые заглушки, ничьего текста сессий там нет.

## Открытие панели

Два способа:

1. Поместите каталог в папку skills для WorkBuddy / WorkBuddy Code и скажите «Открой панель контекста». ИИ действует согласно `SKILL.md`.
2. В Windows дважды щёлкните по `打开看板.bat`.

Эквивалентная команда, `SKILL_DIR` — корневой каталог навыка:

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
# 上下文看板已就绪：http://127.0.0.1:4178/
```

`open` при отсутствии локального снимка сначала собирает данные, затем запускает службу в фоне и открывает браузер; при наличии снимка он используется повторно, а во время работы службы выполняется инкрементное обновление по изменениям transcript. Если порт занят, автоматически выбирается свободный.

## Остановка и поддержание работы

- `stop`: останавливает только текущую службу, задание планировщика сохраняется.
- `keepalive off`: удаляет задание планировщика Windows и останавливает службу.
- Поддержание работы зависит от прав текущего пользователя; оно перестаёт действовать, если корпоративная политика запрещает `schtasks.exe` или `wscript.exe`, служба планировщика заданий отключена либо пользователь не вошёл в систему.

Полный перечень команд и устранение неполадок см. в `docs/OPERATIONS.md` репозитория.

Вернуться на [главную страницу Wiki](Home).
