# Вики «Панель контекста»
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Панель контекста — локальная панель для WorkBuddy / WorkBuddy Code на рабочем столе Windows, портированная из проекта dsh-context авторства bowenliang123. Внешнее название продукта — «Панель контекста»; интерфейс показывает перевод на восьми языках: упрощённом китайском, английском, японском, испанском, французском, немецком, русском и португальском. Кодовое имя bdy-context — технический идентификатор, на любом языке оно остаётся на английском и используется как имя навыка, имя каталога и имя команды. Текущая версия — v0.99.0, номер синхронизируется с выпусками upstream dsh-context; этот проект не является официальной версией dsh-context и не означает одобрения со стороны upstream.

## Быстрые ссылки

| Вход | Адрес |
| --- | --- |
| Официальный сайт | https://cub3d-editor.cn/bdy-context/ |
| Репозиторий | https://github.com/yushichadao/bdy-context |
| Скачивание портативного пакета | https://github.com/yushichadao/bdy-context/releases/latest |
| Безопасность и конфиденциальность | https://github.com/yushichadao/bdy-context/security |

## Навигация по Wiki

- [Быстрый старт](https://github.com/yushichadao/bdy-context/wiki/Quick-Start): скачивание, установка, открытие панели, остановка и поддержание работы.
- [Возможности панели](https://github.com/yushichadao/bdy-context/wiki/Features): шесть категорий карточек, переключение хостов, обработка сессий и дочерних агентов.
- [Баллы и Token](https://github.com/yushichadao/bdy-context/wiki/Credits-and-Tokens): два порядка расчёта — локальная оценка и фактическое использование, источник остатка и переключатель отключения.
- [Частые вопросы](https://github.com/yushichadao/bdy-context/wiki/FAQ): поддерживаемые среды, границы данных, номер версии, обновление и устранение неполадок.
- [Безопасность и конфиденциальность](https://github.com/yushichadao/bdy-context/wiki/Security-and-Privacy): область чтения, обработка конфиденциальных данных, точка сообщения об уязвимостях.
- [Разработка и публикация](https://github.com/yushichadao/bdy-context/wiki/Development): сборка из исходников, ограничения transform, Release и границы upstream.
- [Ссылки](https://github.com/yushichadao/bdy-context/wiki/Links): официальный сайт, репозиторий, Releases, upstream-проект и лицензия.

## Что она делает

Она преобразует созданные обеими системами локальные JSONL-сессии в удобочитаемую панель и отвечает на три вопроса: что несёт с собой Agent, откуда взялось это содержимое и как оно используется. Разбор, подсчёт и отображение происходят на локальном компьютере; единственный исходящий запрос — чтение остатка текущего аккаунта.
- 23.12 версия синхронизирована с v0.99.0 upstream, а WorkBuddy Code стал публичным именем; порядковый номер во временных именах `writeAtomic` устранил гонку rename ENOENT при параллельной записи деталей. Фиксированные технические ключи (каталоги, процессы, переменные окружения и пути логов) сохраняют совместимость.

## Поддерживаемые среды

Поддерживаются только WorkBuddy / WorkBuddy Code на рабочем столе Windows. macOS, Linux и чисто браузерное развёртывание не поддерживаются; веб-развёртывание также не позволяет открывать локальные пути системными программами.
