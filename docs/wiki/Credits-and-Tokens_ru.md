# Баллы и Token
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Два порядка расчёта Token

- Оценка: локально, исходя из того, что примерно 4 символа ≈ 1 token, с учётом фиксированных накладных расходов на сообщения и текстовые блоки, состав контекста восстанавливается из transcript.
- Фактическое значение: уже сохранённые в сессиях WorkBuddy / WorkBuddy Code данные об использовании модели; панель читает их напрямую, не обращаясь к провайдеру.

Они отображаются раздельно и не смешиваются. Текст в нижней части страницы не включает данные, сообщённые провайдером.

## Две части баллов

- История расходов: из таблицы `session_usage` локальной базы `workbuddy.db`, привязана к запросам, не зависит от входа в систему.
- Остаток аккаунта: запрос к интерфейсу только для чтения на workbuddy.cn с проверкой совпадения личности по локальному расходу. Привязка идёт к аккаунту, а не к идентификатору машины, поэтому тот же аккаунт на другой машине тоже даёт актуальное значение.

Если остаток получить нельзя, отображается «остаток недоступен»; числа не выдумываются. Баллы — не валюта, и эти числа нельзя объяснять ценами моделей других поставщиков.

## Учётные данные и переключатель

Для запроса остатка требуется состояние входа. Автоматический путь читает данные самого пользователя, его локального уже вошедшего в систему аккаунта: в Windows встроенный Python считывает access token из памяти работающего процесса WorkBuddy; путь через браузер читает только Cookie входа для домена workbuddy.cn. Ни то, ни другое не сохраняется на диск, не записывается в журналы и не передаётся вовне.

Если не хотите включать автоматический путь, задайте `WORKBUDDY_NO_AUTO_CREDENTIALS=1` и используйте вручную предоставленные `WORKBUDDY_ACCESS_TOKEN` / `WORKBUDDY_COOKIE` либо сразу укажите `WORKBUDDY_CREDITS_JSON`, чтобы пропустить запрос к интерфейсу.

Приоритет учётных данных, проверка совпадения личности и устранение неполадок см. в `docs/OPERATIONS.md` репозитория.

Вернуться на [главную страницу Wiki](Home).
