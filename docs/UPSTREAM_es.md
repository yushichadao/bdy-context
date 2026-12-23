# Proyecto upstream: dsh-context

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Este documento trata solo del upstream: quién es, en qué forma se incluye en este repositorio, qué obligaciones de atribución asumimos al distribuirlo y qué hay que revisar al actualizarlo. Las diferencias respecto a la implementación actual están en [DIFFERENCES_es.md](./DIFFERENCES_es.md), las comprobaciones de publicación y el valor autorizado del hash del árbol en [PUBLISHING_es.md](./PUBLISHING_es.md), y la lista de atribución y cambios en [NOTICE_es.md](../NOTICE_es.md).


## Identidad

| Elemento | Contenido |
| --- | --- |
| Nombre | dsh-context, plugin de insights de contexto para DeepSeek Harness |
| Criterio de versión | Este proyecto porta el proyecto dsh-context; el número de versión se sincroniza con los lanzamientos del upstream y su valor actual se rige por `package.json` |
| Autor | bowenliang123 |
| Repositorio upstream | https://github.com/bowenliang123/dsh-context |
| Licencia | Apache License 2.0 |
| Declaración de copyright | Copyright 2025 bowenliang123 |
| Texto de la licencia | `upstream/LICENSE`, conservado tal cual |

## Qué hace el proyecto de origen

dsh-context se ejecuta dentro del cliente DeepSeek Harness y se monta como plugin sobre la selección de sesiones, el tema, el idioma y los diálogos de ajustes que ofrece el host. La interfaz incluye tarjetas de estadísticas de contexto, gráfico anular de Token, barra apilada del contexto actual, tendencias del contexto, explorador de contexto, eventos, actividad de archivos, ejecución de comandos, flota e insights; los datos proceden de la proyección de sesiones expuesta por el host DSH y pueden inyectarse en el systemPrompt del host mediante `promptPrefix` / `promptSuffix`.

Esta es precisamente la capa de interfaz que reutiliza bdy-context: se conservan las tarjetas, los nombres de clase y la mayoría de los textos en chino del upstream; lo que se cambia es el host, la fuente de datos y la semántica de costes.

El README del upstream presenta la propaganda mediante tres preguntas como hilo conductor, usa una tabla de tarjetas para explicar qué respuesta ofrece cada entrada y termina con una invitación a dar una estrella. Este proyecto solo toma prestada esa estructura y esa forma de plantear preguntas; no copia recomendaciones oficiales, clasificaciones, cifras de descargas ni respaldos de terceros.

## Forma en que está en este repositorio

- `upstream/` se compone de una instantánea del código fuente del proyecto dsh-context, en la que los archivos de interacción de la línea de tiempo proceden de actualizaciones controladas posteriores; aparte de ese conjunto de archivos controlados, se conserva tal cual en disco y no se edita directamente. Incluye `client/`, `locale/`, `shared/`, `icon.svg` y `LICENSE`.
- El número de archivos fuente es 217 y no coincide byte a byte con ningún tag único del upstream. El valor autorizado del hash del árbol y el comando de verificación están en [PUBLISHING_es.md](./PUBLISHING_es.md).
- El límite de los paquetes privados del upstream se redirige, mediante los alias de `vite.config.mjs`, a los sustitutos mínimos de `shims/`; el resto de las diferencias de interfaz y de textos se inyectan en `dist/web` mediante transformaciones en tiempo de compilación, sin escribir de vuelta en `upstream/`.
- La tarjeta de información del plugin, la cabecera de la página de ajustes y [NOTICE_es.md](../NOTICE_es.md) conservan la atribución al autor original, el enlace al repositorio upstream y la explicación de la licencia; los campos de presentación del frontmatter no se modifican en cambios ordinarios.

La identidad del upstream, la atribución Apache-2.0 y el principio de conservar `upstream/` byte a byte no cambian. En 12.5 no se sincronizó ningún archivo nuevo del upstream de forma controlada; todos los cambios están en capas locales: `bin/lib/transcript.mjs` créditos y último mensaje, `bin/lib/update-check.mjs` doble fuente, `bin/lib/autostart.mjs` codificación VBS, `bin/lib/browser-cookie.mjs` ocultar ventana, `bin/lib/live-credits.py` nombres de proceso, `upstream/client/styles/stats.css` interrogación 1px y `bin/cli.mjs` reconstrucción forzada. Solo `stats.css` dentro de `upstream/` recibió un microajuste de interfaz; no se introdujo ninguna versión nueva del upstream. Hash del árbol y verificación en [PUBLISHING.md](./PUBLISHING_es.md). El 23.12 el número de versión se sincronizó con v0.99.0 del upstream, pero no se incorporaron archivos nuevos del upstream a `upstream/` de forma controlada; todos los cambios están en capas locales: WorkBuddy Code pasa a ser el nombre público (las claves técnicas fijas como carpetas, procesos, variables de entorno y rutas de registro siguen siendo compatibles), y `bin/collect.mjs` añade un número secuencial a los nombres temporales de `writeAtomic` y deduplica los destinos de detalle, eliminando la interrupción concurrente de la instantánea.


## Licencia y obligaciones de atribución

Apache License 2.0 permite modificar y redistribuir, pero impone varios requisitos estrictos a las obras derivadas:

| Cláusula | Requisito | Cumplimiento en este repositorio |
| --- | --- | --- |
| 4(a) | Distribuir una copia de la licencia con la obra | `LICENSE` en la raíz y `upstream/LICENSE` |
| 4(b) | Los archivos modificados deben llevar una nota de cambio visible | [NOTICE_es.md](../NOTICE_es.md) enumera uno a uno los cambios de la capa de adaptación |
| 4(c) | Conservar en el código fuente las declaraciones de copyright, patentes, marcas y atribución | `upstream/` se conserva tal cual |
| 4(d) | Si el upstream incluye un NOTICE, la obra derivada debe conservar la notificación de atribución | [NOTICE_es.md](../NOTICE_es.md) la reproduce y conserva la atribución y la dirección del proyecto upstream |
| 6 | No usar la licencia para insinuar respaldo del upstream | Se usa de forma uniforme la expresión «portación del proyecto dsh-context» |
| 7 / 8 | Se entrega «tal cual», sin garantías y con responsabilidad limitada | Los textos íntegros de ambas licencias están incluidos |

Elemento adicional conservado: la imagen de la chica ballena del upstream se mantiene junto con la obra upstream Apache-2.0 y no se declara como marca propia ni como imagen original de este proyecto. La decisión correspondiente está registrada en [COMPLIANCE_es.md](../COMPLIANCE_es.md).

## Actualización del upstream

Las transformaciones en tiempo de compilación dependen de coincidencias de cadenas o expresiones regulares en el código fuente del upstream. Tras una actualización, los cambios estructurales pueden hacer que una reescritura deje de coincidir; por ejemplo, que un texto no se cambie, que un criterio de estadísticas retroceda o que desaparezca un paginador. `vite.config.mjs` ahora contabiliza el número de coincidencias de cada transformación y, al terminar la compilación, lo compara con la lista obligatoria: si alguna coincide 0 veces se produce un error directamente. Al final de la salida de la compilación se imprime el recuento completo; en una actualización, empieza por revisar esa tabla.

Se recomienda antes de actualizar:

1. Hacer primero una copia de seguridad del hash actual del árbol de `upstream/`.
2. Ejecutar una vez `npm run build` y confirmar que no hay ceros en el recuento de coincidencias y que la compilación no produce errores `[transform-audit]`; las reescrituras nuevas deben añadirse también a la lista obligatoria.
3. Tras compilar, comparar página por página Context, Fleet, insights, la página de ajustes y los cinco paginadores, confirmando que el paginador queda pegado al pie y que la lista scrollea internamente.
4. Confirmar que las cinco fuentes de directorios raíz de sesión y la memoria de directorios raíz históricos no han retrocedido con la actualización.
5. Actualizar [NOTICE_es.md](../NOTICE_es.md), [DIFFERENCES_es.md](./DIFFERENCES_es.md) y el registro de hashes antes de publicar el paquete portable.

No edites directamente el código fuente de `upstream/` para adaptarlo al host; todos los cambios deben estar en la capa host, en los shims o en las transformaciones en tiempo de compilación.
