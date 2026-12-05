# Comparación entre el dsh-context original y la versión adaptada bdy-context

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Este documento responde a una sola pregunta: respecto al dsh-context original, qué se ha cambiado exactamente en esta portación, por qué y dónde hay que volver a comprobarlo. El posicionamiento del proyecto está en [PROJECT_es.md](./PROJECT_es.md), el mecanismo de funcionamiento en [OPERATIONS_es.md](./OPERATIONS_es.md), la identidad y la licencia del upstream en [UPSTREAM_es.md](./UPSTREAM_es.md), las causas de los límites en [EDGE-CASES_es.md](./EDGE-CASES_es.md) y los límites del repositorio y del paquete portable en [PUBLISHING_es.md](./PUBLISHING_es.md).

Fecha de revisión: 2026-12-05. Los objetos de comparación son la instantánea del código fuente de dsh-context en `upstream/` (incluidos los archivos de interacción de la línea de tiempo con actualizaciones controladas), el código fuente actual de bdy-context y los productos de `dist/web`.

## 2026-12-05 Cambios sustanciales

Esta sección registra los cambios del 12.5 tal como están implementados en el paquete portable actual `bdy-context-v0.90.1.zip`, para que cada punto se pueda verificar contra el código al comparar con el upstream. La versión del proyecto sigue siendo 0.90.1 y el paquete de skill es 0.90.5.

| Cambio | Implementación en el paquete | Efecto para el usuario |
| --- | --- | --- |
| Base de créditos de CodeBuddy | `bin/lib/transcript.mjs` suma `providerData.rawUsage.credit` de todas las llamadas al modelo en cada turno; `original_credit` de la cuota gratuita se registra como 0 según el detalle oficial de consumo | Una sesión de 21,9 M de tokens pasa de 36,20 a 578,15 créditos, coincidiendo con plans-usage; WorkBuddy sigue leyendo `session_usage.credit_json` directamente, así que ambos productos usan la misma base |
| Último mensaje de CodeBuddy | El mismo archivo reconoce el texto del usuario tras la etiqueta de cierre `system-reminder` y emite `lastUser` | Las tarjetas de sesión vuelven a mostrar la última pregunta real |
| Comprobación de actualizaciones | `bin/lib/update-check.mjs` lee primero la fuente propia `cub3d-editor.cn/bdy-context/`, recurre a GitHub releases/latest, reintenta ante timeouts de API y degrada a la página de releases | Cualquiera de las dos fuentes permite detectar versiones nuevas; el acceso nacional ya no depende de GitHub |
| Codificación del script de keepalive | `bin/lib/autostart.mjs` escribe `keepalive.vbs` como UTF-16LE con BOM y decodifica la salida de `schtasks` como GBK para reconocer acceso denegado | Las rutas chinas ya no producen 80070002 por la decodificación ANSI de WSH; los fallos de permiso son legibles |
| Consola y permisos | Los cinco `.bat` usan CRLF y `chcp 65001`, comprueban permisos de administrador al iniciar y solicitan elevación; `bin/lib/browser-cookie.mjs` añade `windowsHide` a los procesos hijos | No más texto chino ilegible, razones claras cuando falla el registro de tareas y ventanas emergentes de PowerShell |
| Adaptación de nombres de proceso | `bin/lib/live-credits.py` examina `WorkBuddy-app.exe`, `WorkBuddy.exe` y `CodeBuddy CN` | Tras el cambio de nombre del proceso de escritorio, los créditos siguen viniendo de la API real |
| Alineación del signo de interrogación | `.lc-stat-q` en `upstream/client/styles/stats.css` se baja 1px | El círculo del signo de interrogación queda centrado verticalmente con el texto (ajuste de interfaz, no listado en TIMELINE) |
| Caché de detalles | `collect --full` en `bin/cli.mjs` fuerza la reconstrucción de la caché de detalles | Los datos corregidos se pueden reproducir de inmediato sin que los oculte una caché antigua |
| Entradas de descarga | Paquete portable y paquete de skill `bdy-context-skill-bootstrap-v0.90.5.zip` como dos adjuntos con dos entradas de descarga | Ambos paquetes se pueden descargar desde el inicio del repositorio, GitHub Pages y el sitio oficial |

En una frase: bdy-context conserva la estructura de la interfaz y los nombres de clase de dsh-context, pero sustituye por completo el host, la fuente de datos, la semántica de costes, la interacción con el sistema y la cadena de mantenimiento activo por implementaciones locales para Windows + WorkBuddy / CodeBuddy. Los archivos fuente del upstream se mantienen tal cual en disco; los cambios realmente efectivos en ejecución provienen de `app/`, `bin/`, `shims/` y las transformaciones en tiempo de compilación.

## Tabla general de comparación

| Módulo | Versión original de dsh-context | Versión adaptada de bdy-context | Impacto para el usuario |
| --- | --- | --- | --- |
| Forma de ejecución | Plugin dentro del cliente DSH, cargado con el host | Servicio Node local más una carcasa web independiente | Hay que iniciar primero `open` o `serve`; un servidor estático solo muestra la carcasa vacía |
| Entorno de destino | Cliente DeepSeek Harness | WorkBuddy / CodeBuddy en el escritorio de Windows | No se admite macOS, Linux ni despliegue solo en navegador |
| Fuente de datos | Proyección de sesiones, eventos, usage y archivos adjuntos expuestos por el host DSH | JSONL locales de WorkBuddy / CodeBuddy más la base de datos local de WorkBuddy | La primera ejecución recoge datos locales; después se actualiza de forma incremental mientras el servicio está activo |
| Directorios raíz de sesión | El host proporciona la ubicación de las sesiones | El programa sigue el directorio de configuración del producto, el workspace de configuración, el cwd de la base de datos de sesiones, la memoria histórica local y la configuración explícita | No depende de que la IA adivine directorios ni de búsquedas en todo el disco; las ubicaciones antiguas siguen escaneándose tras cambiar la configuración |
| Pertenencia de la sesión | El host proporciona la lista y los títulos de sesiones | Los títulos y el cwd reales se leen del transcript; los subagentes se integran en la sesión padre | Los subagentes no se listan por separado, pero se conservan íntegramente en la línea de tiempo, las estadísticas y la flota |
| Carcasa de la página | El host proporciona la selección de sesión, tema, idioma y diálogo de ajustes | `native-shell`, SessionMenu, avance y retroceso, y página de ajustes completa creados por nosotros | La interfaz se parece a la original, pero los puntos de acceso los ofrece la carcasa de este proyecto |
| Entradas de la página | El host proporciona las entradas de contexto, flota, trayectoria, etc. | Contexto, flota e insights; la página de trayectoria se ha eliminado | Ya no se mantiene una entrada de trayectoria que había quedado sin efecto |
| Actualización de datos | Basada en eventos del host | `/api/dsh-context/live` ofrece primero un índice ligero con `tier=base`, completa los detalles en segundo plano y la página sondea cada 10 segundos | La primera pantalla es más rápida y los detalles se completan progresivamente |
| Semántica de costes | Saldo de DeepSeek, estimación de precios de modelos y símbolo monetario | Créditos de WorkBuddy; saldo mediante interfaz de solo lectura y consumo histórico desde la base de datos local | La salida son créditos, no dinero; si no se puede obtener el saldo se muestra como no disponible |
| Apertura de recursos | Depende de la vista previa o del comportamiento de enlaces del host | Directorios al Explorador, texto y código al Bloc de notas, binarios al programa predeterminado del sistema | Se puede abrir cualquier extensión sin que aparezca el diálogo bloqueante «Elegir programa» |
| Paginación | Predomina la ventana virtual del upstream y el desplazamiento del host; no hay paginador numérico como el de este proyecto | Paginadores numéricos en eventos, actividad de archivos, categorías del explorador y ejecución de comandos, a ambos lados, con 50 elementos por página | Las listas largas se pueden recorrer página a página y la altura de la ventana de desplazamiento es fija |
| Geometría de tarjetas | Altura y estrategia de desplazamiento de los componentes upstream | Viewport fijo en `vh`, desplazamiento interno, estirado en la misma fila, paginador pegado al pie de la tarjeta y 6 px entre lista y paginador | No se generan grandes espacios en blanco por el paginador ni se comprime la lista a unas pocas filas |
| Visualización de la hora | Formato y textos predeterminados del upstream | Marca de tiempo localizada según el idioma del navegador; duración activa con `H:MM:SS` sin límite y sin contar inactividad superior a 30 minutos | Las sesiones largas o de varios días ya no muestran valores difíciles de leer como `94d` o `2271:29:15` |
| Criterio de Token | Fragmentación toolCalls del upstream | Dividido en dos filas: toolResults y toolCalls | En sesiones pesadas del agente se ve más claramente cuánto ocupan los resultados y las llamadas |
| Apilado de contexto | Criterio de categorías del upstream | Cinco categorías —prompt del sistema; herramientas y subagentes; mensajes de conversación; conectores y MCP; skills— escaladas por el método del mayor resto | El total de la barra apilada coincide con el total de la ventana y las categorías se ajustan mejor al host actual |
| Inyección de prompts | `promptPrefix` / `promptSuffix` se inyectan en el harness DSH | WorkBuddy / CodeBuddy no tienen una interfaz de host equivalente; la opción se elimina | La configuración relacionada no aparece ni se finge que surte efecto |
| Mantenimiento activo | Vive con el proceso del host DSH | Tarea programada de Windows `bdy-context-keepalive` más un proceso guardián oculto | El servicio no cuelga del árbol de procesos de un terminal o una sesión de IA; si falla el registro solo se imprime el motivo |
| Forma de compilación | El código fuente del plugin es básicamente el código de ejecución | Se reescribe con alias y transformaciones de Vite y se escribe en `dist/web` | Cambiar el código fuente del upstream no cambia la página: hay que recompilar y sincronizar los productos |
| Forma de distribución | Paquete de distribución del plugin upstream | Repositorio público más paquete portable de Release; el repositorio incluye los runtimes de Node 22 y Python 3.14 reducido, y el paquete portable añade el bundle precompilado | Para el uso diario no hace falta instalar Node, npm, Python ni `node_modules` |
| Atribución de licencia | Apache-2.0, Copyright 2025 bowenliang123 | Apache-2.0, Copyright 2026 yushichadao; la atribución y la licencia del upstream se conservan tal cual | Es una versión derivada de la portación y no implica respaldo del upstream |

## Diferencias en la capa host

dsh-context depende de que el host DSH proporcione la selección de sesión, el tema, el idioma, el diálogo de ajustes y la navegación. bdy-context no dispone de esas capacidades del host, así que las implementa en la capa de carcasa:

| Capacidad | Ubicación en bdy | Descripción |
| --- | --- | --- |
| Barra de marca superior | `app/main.jsx` y `app/shell.css` | Icono de WorkBuddy, nombre del producto y subtítulo WorkBuddy / CodeBuddy |
| Tres entradas principales | `app/main.jsx` | Alternancia entre contexto, flota e insights |
| Menú de sesiones | `app/main.jsx` | Mantiene por sí mismo la altura de fila y el posicionamiento |
| Avance y retroceso | `app/main.jsx` | Recupera el historial de navegación que antes ofrecía el host |
| Página de ajustes | `app/main.jsx` | Página de ajustes completa e independiente, no el diálogo de dsh |
| Carga de la primera pantalla | `app/main.jsx` | Primero pide el índice ligero y después completa los detalles, para no esperar a la instantánea completa |

Esta capa es la clave para «poder funcionar de forma independiente». Sin servicio local, la página solo puede mostrar la carcasa vacía; todas las peticiones de datos dependen de `/api/dsh-context/*`.

## Diferencias en la capa de datos

El recolector lee los JSONL locales de ambas herramientas, analiza eventos, solicitudes, llamadas a herramientas, operaciones con archivos e intervalos de tiempo, y los asigna al formato de datos Timeline del upstream. Las sesiones padre y los subagentes usan espacios seq continuos y disjuntos para evitar anchors duplicados en la línea de tiempo.

Los detalles se cargan de forma diferida por sesión. `shims/contentFace.js` asigna los nodos locales a la forma de eventos históricos que espera el upstream, de modo que el explorador de contexto pueda expandir el texto completo, los parámetros de herramientas, los resultados de herramientas y las cabeceras de solicitud.

La caché de análisis se guarda en `~/.workbuddy/cache/bdy-context-analysis-v2`, incrementando la cola según el desplazamiento de bytes. Las sesiones sin cambios se sirven directamente desde la caché; solo la actualización manual forzada ejecuta un reescaneo completo, mientras que la ruta automática es incremental.

| Elemento de datos | Versión original de dsh | Versión adaptada de bdy |
| --- | --- | --- |
| Contenido de la sesión | Proyección del host DSH | Transcript de WorkBuddy / CodeBuddy |
| Ubicación de la sesión | La proporciona el host | Descubrimiento unificado de cinco fuentes locales; los directorios raíz históricos se guardan en `.bdy-roots.json` |
| Valores de solicitud | usage del host | Valores reconstruidos del transcript y valores informados por el proveedor, mostrados por separado |
| Línea de tiempo | Eventos del host | Asignación tras analizar los JSONL locales |
| Actualización incremental | Flujo de eventos del host | Los cambios del transcript disparan una actualización incremental |
| Carga de detalles | El host los entrega directamente | Carga diferida por sesión |
| delta | Fuente incremental del host | Devuelve null fijo para que el upstream retroceda a la diferencia de la instantánea local |

La entrada síncrona del descubrimiento de directorios raíz la usa el watcher y la entradas asíncrona la recolección; ambas comparten la normalización y la deduplicación de `bin/lib/transcript.mjs`. No escribas una implementación duplicada en dos lugares. En el uso normal no hace falta llamar a `collect` manualmente dentro de una sesión de IA: la primera recolección la dispara `open` y después la mantienen el servicio y la cadena de mantenimiento activo.

## Diferencias en la capa de interfaz

Se conserva la estructura de la interfaz upstream: cabecera de estadísticas, estadísticas de Token y de duración en la misma fila, `lc-cols-main` con la línea de tiempo a la izquierda y el explorador a la derecha, eventos y actividad de archivos en belowFold, y ejecución de comandos en una fila independiente. Los cambios se concentran en los siguientes puntos:

| Ubicación | Diferencia |
| --- | --- |
| Página de trayectoria | Eliminada por completo; no queda ningún resto de entrada en el bundle |
| Página de ajustes | Convertida en una página completa e independiente, con el logo de WorkBuddy, el PluginConfigCard del upstream y nuestros propios grupos de preferencias |
| Actividad de archivos | Vuelve a la misma fila de belowFold del upstream, en lugar de moverse a la columna del explorador |
| Capa desplegable del calendario | De un portal en body a un panel inline anclado junto al disparador, para evitar desplazamientos al hacer scroll |
| Estado intermedio de los detalles | Una transformación en tiempo de compilación lo cambia por un aviso de carga explícito |
| Textos y tooltips | Tooltip de hora, zona horaria, textos de vista previa de la barra lateral y descripción de otros gastos reescritos según la semántica local |

La geometría de las tarjetas es una capa aparte. Eventos, archivos, comandos, programas y explorador tienen cada uno una altura de viewport fija y la lista scrollea internamente; las tarjetas de la misma fila usan flex stretch para igualar su altura, y el exceso lo absorbe el viewport de la lista. El paginador queda fijo en el pie de la tarjeta, con solo 6 px entre el final de la lista y el paginador. La alineación de la parte inferior de la columna del explorador con la de la línea de tiempo sigue dependiendo de que el frontend lea la diferencia de `bottom` entre ambos y la escriba en una variable CSS; hay que volver a comprobarla cuando cambie mucho la estructura de las tarjetas.

## Diferencias en la interacción con el sistema

bdy-context trata «abrir un archivo o un directorio» como una capacidad local del equipo, no como una capacidad de vista previa del frontend:

| Destino | Tratamiento |
| --- | --- |
| Directorios | `explorer.exe` abre una ventana del Explorador, sin pasar parámetros de ventana oculta |
| Archivos de texto y código | `notepad.exe` los abre, incluidos archivos como `.md` que pueden no tener programa asociado |
| Extensiones sin asociación | Se leen los primeros 8 KB para detectar el contenido; si es texto plano se usa el Bloc de notas y, si es binario, el programa predeterminado del sistema |
| Imágenes, audio y otros multimedia | Se entregan al programa predeterminado del sistema |
| Ruta inexistente | Se devuelve un fallo explícito, sin redirección silenciosa |
| Dirección del archivo adjunto | Una sola decodificación con `searchParams`, para evitar que se truncen rutas con `&`, `%` y `+` |

Esta capa es una capacidad de host local de la que carece dsh-context. La implementación está en `/api/dsh-context/open` de `bin/cli.mjs` y en `hostBridge.openResource` de `app/main.jsx`.

## Diferencias de mantenimiento activo y procesos

dsh-context sigue al proceso del host. bdy-context utiliza la tarea programada de Windows `bdy-context-keepalive` para el mantenimiento activo: se dispara al iniciar sesión, inicia el guardián oculto mediante `wscript`, comprueba el servicio cada minuto, lo reinicia automáticamente si se mata o se bloquea y cuenta con autorreparación por versión de código y bloqueo de instancia única. La antigua entrada de inicio de la carpeta «Inicio» se retira automáticamente para evitar guardiones duplicados.

`stop` solo detiene el servicio actual y conserva la tarea programada; solo `keepalive off` lo cierra todo. El registro de la tarea depende de los permisos del usuario actual; si falla, la CLI imprime el motivo y el panel se puede abrir manualmente. Las políticas de empresa que desactivan `schtasks.exe` o `wscript.exe`, el servicio del Programador de tareas desactivado, el usuario sin sesión iniciada o el bloqueo por software de seguridad invalidan el mantenimiento activo; este proyecto no garantiza residencia absoluta en cualquier equipo.

## Diferencias de compilación y publicación

La instantánea del código fuente upstream está en `upstream/` y no se edita directamente. Los cambios de adaptación están en la capa host, los shims, la CLI y las transformaciones en tiempo de compilación:

| Ruta | ¿Se modifica directamente? | Función |
| --- | --- | --- |
| `upstream/` | Solo excepciones de actualización controlada | Instantánea del código fuente de dsh-context; los 7 archivos de interacción de la línea de tiempo son para futuras actualizaciones controladas; el resto se conserva tal cual en disco para verificación y comparación en actualizaciones |
| `app/` | Sí | Carcasa, inyección de datos, respuestas de rutas dentro de la página y variables de tema |
| `shims/` | Sí | Sustitutos mínimos de paquetes privados y asignación de formas de datos |
| `bin/` | Sí | Recolector, CLI, guardián, apertura del sistema y tarea programada |
| `vite.config.mjs` | Sí | Alias y transformaciones en tiempo de compilación |
| `dist/web/` | Generado por la compilación | Producto que realmente carga la página; `index.html` se versiona y los assets se incluyen en el paquete portable |
| `adapters/` y `SKILL.md` | Con cautela | La información del plugin y la descripción de la skill no se ajustan en cambios de interfaz ordinarios |
| `app/data/` | No se versiona | Solo contiene instantáneas locales; ni el repositorio ni el paquete portable de Release pueden incluir sesiones reales |

La instantánea actual tiene 217 archivos fuente del upstream (incluidos los archivos de interacción de la línea de tiempo con actualizaciones controladas). Antes de actualizar el upstream, registra el hash del árbol según [PUBLISHING_es.md](./PUBLISHING_es.md); después de la actualización, vuelve a calcularlo y actualiza el valor autorizado allí.

## Elementos conocidos no equivalentes

1. Los prefijos y sufijos del prompt del sistema no surten efecto. La opción se eliminó de los ocho idiomas y la transformación en tiempo de compilación limpia las claves correspondientes; los archivos fuente del upstream no se han modificado.
2. `delta` es null fijo, para retroceder a la diferencia de la instantánea local; no es una incrementación del servidor.
3. La actualización manual forzada ejecuta un escaneo completo y no es adecuada para pulsarla con frecuencia; la ruta automática es la incremental.
4. Las transformaciones en tiempo de compilación dependen de coincidencias de cadenas o expresiones regulares; al actualizar el upstream, revisa las estadísticas de coincidencias de la compilación. Si algún elemento obligatorio no coincide, se produce un error y se aborta.
5. La alineación de la parte inferior de la columna del explorador con la línea de tiempo depende de que JS escriba una variable CSS; hay que revisarla cuando cambie la estructura de las tarjetas.
6. La carga diferida de detalles tiene un estado intermedio, que ahora se cambia por un aviso explícito mediante una transformación en tiempo de compilación.
7. El registro de la tarea programada depende de los permisos de Windows; un fallo no impide la apertura manual, pero no garantiza residencia permanente.
8. El repositorio incluye los runtimes de Node y Python reducido, pero no `dist/web/assets/` ni instantáneas de `app/data/`; solo el paquete portable incluye el bundle precompilado.
9. Los directorios de sesiones antiguos que se cambiaron de ubicación antes de instalar la skill y de los que el producto no dejó rastro no se pueden recuperar automáticamente: el usuario debe añadir la configuración explícitamente.
10. Los créditos no son dinero: no se pueden explicar las cifras de coste de bdy con los precios de los modelos de DeepSeek.
11. La apertura desde el sistema solo funciona en el equipo local; no se afirma que el despliegue web pueda abrir rutas locales.

## Lista de comprobación al actualizar el upstream

1. Haz una copia de seguridad y registra el hash del árbol de `upstream/`.
2. Tras compilar, confirma que las tres entradas principales, la página de ajustes y la página de trayectoria eliminada están como corresponde.
3. Confirma que existen los cinco paginadores de eventos, archivos, comandos, programas y explorador, con 50 elementos por página, pegados al pie de la tarjeta y con desplazamiento interno en la lista.
4. Confirma que la localización de la marca de tiempo, el formato de la duración activa, los tooltips y los textos de vista previa de la barra lateral no han sido sobrescritos por el upstream.
5. Confirma la apertura de directorios, Markdown, extensiones sin asociación, archivos multimedia y rutas inexistentes.
6. Confirma que las cinco fuentes de directorios raíz de sesión siguen funcionando y que los directorios raíz históricos siguen participando en el escaneo.
7. Confirma que el estado de la tarea programada y la autorreparación por versión de código siguen funcionando.
8. Actualiza [NOTICE_es.md](../NOTICE_es.md), [UPSTREAM_es.md](./UPSTREAM_es.md), este documento y el registro de hashes antes de publicar el paquete portable.

Conclusión: esta rama no es «un dsh-context con otra fuente de datos», sino «un panel local de Windows que toma prestados los recursos de interfaz del upstream». Para decidir si un cambio está en el lugar equivocado basta con mirar tres cosas: si se ha escrito de vuelta en `upstream/`, si se ha tocado la descripción del plugin y si se han introducido datos locales en el repositorio. Solo si las tres respuestas son negativas, el cambio está en la capa correcta.
