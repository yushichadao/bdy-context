# Panel de Contexto (bdy-context)

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Copyright 2026 yushichadao

Este archivo es la declaración de atribución y de cambios exigida por Apache-2.0: la procedencia del upstream, qué modificaciones se han realizado en esta adaptación y los runtimes de terceros distribuidos con el paquete. La posición del proyecto está en README.md, los límites completos en COMPLIANCE.md y las comprobaciones de publicación en docs/PUBLISHING.md.

Este producto incluye el código fuente del proyecto dsh-context, desarrollado por bowenliang123, y sus implementaciones derivadas (https://github.com/bowenliang123/dsh-context), bajo Apache License 2.0. El texto íntegro de la licencia upstream se conserva tal cual en upstream/LICENSE.

El código fuente del cliente upstream, los tipos compartidos, los diccionarios de idioma y los CSS se conservan tal como están en disco bajo upstream/; las diferencias de interfaz provienen de las transformaciones en tiempo de compilación, del contenedor host y de la capa de adaptación de fuentes de datos, no de la edición directa de archivos del upstream. Actualmente upstream/ contiene 217 archivos fuente (incluidos los archivos de interacción de la línea de tiempo con actualizaciones controladas); el hash del árbol y el método de verificación están en docs/PUBLISHING.md.

Panel de Contexto es una portación del proyecto dsh-context, mantenida por yushichadao, para la visualización local del contexto de WorkBuddy / WorkBuddy Code en Windows. El objeto de la portación es el proyecto dsh-context en sí, no una instantánea completa de una versión upstream concreta; el nombre de producto es «Panel de Contexto», la interfaz muestra la traducción correspondiente en ocho idiomas, el número de versión sigue sincronizado con los lanzamientos del upstream dsh-context y su valor actual se rige por `package.json`; «bdy-context» es el nombre en clave y se conserva en inglés en cualquier idioma, usado como nombre interno de la skill, nombre de directorio y nombre de comando.

Los cambios de esta adaptación:

- Las rutas privadas de la interfaz y del workspace se sustituyen en tiempo de compilación por los sustitutos mínimos de shims/; no se modifican las sentencias import ni los archivos fuente en upstream/.
- bin/collect.mjs asigna las sesiones JSONL de WorkBuddy / WorkBuddy Code al formato de datos Timeline del upstream; los nombres de sesión, la pertenencia a subagentes, el cwd real, los números de comandos y archivos y el consumo de créditos se adaptan en esta capa. Los directorios raíz de sesión los descubre de forma unificada bin/lib/transcript.mjs, sigue los directorios guardados por el producto y recuerda las ubicaciones históricas en el .bdy-roots.json local.
- app/main.jsx y app/shell.css proporcionan un contenedor host independiente, que monta ContextView, FleetView y OverviewPanel del upstream; la página de trayectoria se ha eliminado. La paginación, la vista fija, la alineación de tarjetas, la apertura de archivos del sistema y las diferencias de diseño de la página de ajustes se completan en la capa host.
- app/api-shim.js responde a las rutas HTTP del upstream dentro de la página; bin/cli.mjs ofrece además rutas locales como live, collect, ping, media, detail y open. Los resultados vacíos conservan el estado real; no se falsifican datos.
- app/host-vars.css incorpora las variables de diseño; para funcionar de forma independiente no necesita DeepSeek Harness.
- adapters/ proporciona las skills y los comandos nativos de WorkBuddy / WorkBuddy Code.
- bin/ proporciona el recolector, la CLI, el guardián y el mantenimiento activo mediante tarea programada de Windows; la tarea la registra bin/lib/autostart.mjs y un fallo de registro imprime el motivo, sin afectar a la apertura manual.
- vite.config.mjs lee el número de versión de `package.json` en tiempo de compilación, alinea el nombre de producto chino con «Panel de Contexto + versión actual» y usa las traducciones correspondientes en los demás idiomas de la interfaz; el nombre en clave bdy-context se conserva en inglés en todos los idiomas; también redirige la visualización de la hora, la zona horaria, los textos, el paginador y los enlaces al proyecto de las tarjetas de información del plugin a yushichadao/bdy-context, y reescribe según la semántica local el texto del pie de página de Token en los ocho idiomas. La atribución al autor original y el enlace al proyecto upstream se conservan en la página de ajustes del plugin, en este archivo y en upstream/LICENSE, cumpliendo los requisitos de atribución de Apache-2.0.

La imagen de la chica ballena del upstream se conserva junto con la obra upstream Apache-2.0 y no se declara como marca propia ni como imagen original de este proyecto. Este proyecto no usa la imagen buddy de Tencent.

El paquete portable incluye los siguientes runtimes de terceros, solo para ejecutar este panel en el equipo local:

- Runtime de Node.js 22: `bin/runtime/node.exe`, licencia en `bin/runtime/NODE-LICENSE` (MIT y varias licencias de terceros).
- Runtime reducido de Python 3.14: `bin/runtime/python/`, solo con la biblioteca estándar y las extensiones que usa `live-credits.py`; licencia en `bin/runtime/python/LICENSE.txt` (Python Software Foundation License).
- pywin32: `bin/runtime/python/site-packages/win32/`, para leer el estado de inicio de sesión en el proceso de la aplicación de escritorio; licencia en `bin/runtime/python/site-packages/win32/License.txt`.

Estos runtimes no se modifican, no incorporan datos de usuario y no incluyen en el paquete ninguna sesión, instantánea de créditos ni credenciales de nadie.

Esta adaptación también se publica bajo Apache License 2.0; el texto íntegro está en:
http://www.apache.org/licenses/LICENSE-2.0
