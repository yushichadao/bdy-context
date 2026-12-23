# Безопасность и конфиденциальность
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Область чтения

Панель контекста — локальная панель: разбор и отображение происходят на локальном компьютере. Она читает только данные трёх видов:

1. Созданные WorkBuddy / WorkBuddy Code на локальном компьютере файлы сессий JSONL — только для чтения, исходный текст не изменяется.
2. Расход баллов из таблицы `session_usage` в `~/.workbuddy/workbuddy.db` — открывается только для чтения.
3. Остаток текущего вошедшего в систему аккаунта из официального интерфейса баллов workbuddy.cn — только для чтения.

Текст сессий, пути файлов, записи команд, Cookie и Token не загружаются на внешние серверы и не записываются вне проекта. Единственный исходящий запрос — пункт 3.

## Обработка конфиденциальных данных

Автоматический путь запроса остатка считывает token уже вошедшего в систему локального аккаунта или Cookie домена workbuddy.cn, использует их только для этого запроса, не сохраняет на диск, не пишет в журналы и не передаёт вовне. Чтобы отключить автоматический путь, задайте `WORKBUDDY_NO_AUTO_CREDENTIALS=1`.

Локальная служба слушает только адрес петли (loopback) и не открыта для внешней сети. Точка открытия системных файлов обрабатывает только локальные пути, по которым щелкнул пользователь, и не отправляет содержимое этих путей ни на какие серверы.

## Меры укрепления безопасности

- Когда панель не используется, выполняйте `node bin/cli.mjs stop`.
- Чтобы полностью отключить постоянную проверку, выполните `node bin/cli.mjs keepalive off`.
- Перед передачей каталога убедитесь, что в `app/data/` нет реальных данных сессий.
- При сборке из исходников проверьте, что хеш дерева `upstream/` не изменён; авторитетное значение см. в `docs/PUBLISHING.md` репозитория.

## Сообщение о проблемах безопасности

Предпочтительно отправлять приватные сообщения через https://github.com/yushichadao/bdy-context/security/advisories/new. Открытые Issue предназначены только для неконфиденциальных вопросов; не вставляйте туда реальные Token, Cookie, текст сессий или локальные пути.

Вернуться на [главную страницу Wiki](Home).
