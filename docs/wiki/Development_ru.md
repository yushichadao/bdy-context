# Разработка и публикация
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Пересборка из исходников

В репозитории отслеживаются исходники, встроенные среды выполнения Node и Python и данные-заглушки; не отслеживаются артефакты сборки `dist/web/assets/`, реальные снимки `app/data/` и файлы локального состояния.

```bash
npm install
npm run build
node bin/cli.mjs serve --port 4178
```

После изменения исходников фронтенда необходимо пересобрать проект, чтобы изменения попали в артефакты Release. Сборка записывает только `dist/web/` и не изменяет `upstream/`.

## Переписывание на этапе сборки

Transform на этапе сборки Vite подключает интерфейс upstream к локальной реализации: API shim, тексты баллов, порядок расчёта в примечании Token, уведомления об обновлениях и значок версии. Transform опирается на совпадение строк или регулярных выражений в исходниках upstream, поэтому после обновления upstream нужно по пунктам проверять срабатывания — нельзя просто перезаписать весь пакет.

## Границы upstream

`upstream/` — снимок исходного кода dsh-context, он сохраняется без изменений и не редактируется напрямую. Авторитетное значение хеша дерева и команда проверки поддерживаются только в `docs/PUBLISHING.md` репозитория. Объектом переноса является сам проект, а не полный снимок какой-то конкретной версии upstream.

## Процесс публикации

1. Убедитесь, что версия синхронизирована с upstream; текущая — 0.88.0.
2. Пересоберите проект и проверьте совпадение основного bundle с тремя каталогами установки.
3. Создайте портативный пакет без `.git`, `node_modules` и реальных данных сессий.
4. Создайте или перезапишите вложение GitHub Release с тем же именем и обновите SHA256.
5. Официальный сайт собирается из каталога `/docs` ветки main; после изменения `docs/index.html` он обновляется автоматически.

Границы публикации и контрольный список см. в `docs/PUBLISHING.md` репозитория.

Вернуться на [главную страницу Wiki](Home).
