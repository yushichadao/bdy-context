# Частые вопросы
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Это официальная версия dsh-context?

Нет. Это портированная версия проекта dsh-context, которую поддерживает yushichadao. Номер версии синхронизируется с выпусками upstream, но это не означает одобрения со стороны upstream. Авторские права на upstream принадлежат bowenliang123, лицензия — Apache-2.0.

## Какие системы поддерживаются?

Поддерживаются только WorkBuddy / WorkBuddy Code на рабочем столе Windows. macOS, Linux и чисто браузерное развёртывание не поддерживаются.

## Передаются ли данные на сервер?

Нет. Сессии, файлы, команды и учётные данные обрабатываются только на локальном компьютере. Единственный исходящий запрос — запрос остатка; текст сессий, Token, Cookie и локальные пути на внешние серверы не загружаются.

## Почему некоторые каталоги сессий не сканируются?

Каталоги для сканирования определяются программой из конфигурации продукта и хранилища сессий; каталоги не угадываются и поиск по всему диску не производится. Старые каталоги, которые были изменены до установки навыка и не оставили следов в продукте, нельзя восстановить автоматически — их нужно явно добавить в `session-roots.txt`. Этот файл содержит локальные пути и исключён через .gitignore.

## Почему баллы отображаются как недоступные?

Причиной может быть недоступность учётных данных, отказ интерфейса, отклонение снимка другого аккаунта или недоступность сети. Панель не выдумывает числа. Настоящая причина указана в причине неудачи, а не сведена к общему «не вошли в систему».

## Как обновиться?

Скачайте новый портативный пакет с https://github.com/yushichadao/bdy-context/releases/latest, распакуйте и замените им текущий. Файл `bin/lib/update-check.mjs` в репозитории проверяет releases/latest этого репозитория, а в карточке плагина отображается значок обновления.

## Почему отсутствует какая-то функция upstream?

Возможности, зависящие от DeepSeek Harness, такие как префикс и суффикс системного промпта, серверный инкремент и панель Context в правой боковой панели, не были перенесены. Полный перечень границ см. в `docs/EDGE-CASES.md` репозитория.

Вернуться на [главную страницу Wiki](Home).
