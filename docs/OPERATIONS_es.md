# Manual de operación

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Este documento describe, según el código real, los mecanismos de inicio, mantenimiento activo, detención, resolución de problemas, recolección, credenciales de créditos y apertura desde el sistema; es la única fuente autorizada sobre estos contenidos. Las capacidades del producto están en [README_es.md](../README_es.md), las diferencias respecto a la versión original en [DIFFERENCES_es.md](./DIFFERENCES_es.md) y las causas de los límites en [EDGE-CASES_es.md](./EDGE-CASES_es.md).


## 2026-12-05 Cambios

- Comprobación de actualizaciones: `bin/lib/update-check.mjs` lee primero la versión de la página de descarga propia `cub3d-editor.cn/bdy-context/` y recurre a GitHub releases/latest si no está disponible; los timeouts de API se reintentan antes de degradar a la página de releases. Un fallo aún ofrece una ruta de actualización manual.
- Keepalive y permisos: los cinco `.bat` usan CRLF y `chcp 65001`, comprueban permisos de administrador al iniciar y solicitan elevación, informando claramente de acceso denegado; `bin/lib/autostart.mjs` escribe `keepalive.vbs` como UTF-16LE con BOM y decodifica `schtasks` como GBK, así que las rutas chinas ya no dan 80070002; el proceso hijo de descifrado de Cookie añade `windowsHide` y deja de abrir PowerShell repetidamente.
- Créditos y sesiones: las sesiones de CodeBuddy suman el gasto real de `rawUsage.credit` y registran `original_credit` de la cuota gratuita como 0; los mensajes de usuario reconocen el texto tras la etiqueta de cierre `system-reminder` y restauran la vista previa del último mensaje; `bin/lib/live-credits.py` examina `WorkBuddy-app.exe`, `WorkBuddy.exe` y `CodeBuddy CN`. Los datos corregidos se reproducen de inmediato con `collect --full`.

## Permisos

En Windows, los cinco scripts `.bat` requieren permisos de administrador porque la tarea programada de mantenimiento activo los necesita. Al hacer doble clic se comprueba el privilegio y se solicita la elevación; confirme el aviso de UAC. Si se rechaza, `install` y `keepalive on` devuelven acceso denegado, pero el panel sigue abriéndose con `open`. La salida GBK de `schtasks.exe` en Windows en chino se decodifica y normaliza para evitar caracteres ilegibles.

## Inicio

### Apertura con un clic

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
```

En Windows puedes hacer doble clic directamente en `打开看板.bat`. `open` realiza los siguientes pasos en orden:

1. Eliminar `.bdy-stopped` para borrar la intención de parada dejada por el último `stop`.
2. Solo si faltan `app/data/live-index.json` o `dist/web/index.html`, ejecutar de forma síncrona una recolección y una compilación; si ya existen productos precompilados, no recompilar.
3. Criterio de reutilización: que el puerto del archivo de estado coincida, que el pid registrado siga vivo y que `/ping` en ese puerto devuelva `service==='bdy-context'`. Si se cumplen las tres condiciones, abrir el navegador y terminar.
4. De lo contrario, el sistema asigna un puerto libre, lanza `_serve-daemon` en modo detached, con `stdio:'ignore'` y `unref()`.
5. Sondar cada 200 ms durante 8 segundos; si se agota el tiempo, sugerir usar `serve --port` para ver el error.
6. Escribir `.bdy-server.json`, abrir el navegador predeterminado del sistema y asegurarse de que el guardián esté presente.

El paquete de lanzamiento solo incluye datos ficticios vacíos. La primera apertura recoge las sesiones y los créditos locales; si ya hay una instantánea local, se reutiliza directamente, y mientras el servicio está en marcha se actualiza de forma incremental según cambia el transcript.

### Lista de comandos

| Comando | Comportamiento |
| --- | --- |
| `open` | Recolección, inicio del servicio en segundo plano y apertura del navegador con un solo comando; es el comando predeterminado. |
| `serve --port 4178` | Servicio en primer plano, bloqueante; adecuado para la vista previa del IDE y la resolución de problemas. |
| `status` | Comprobación de solo lectura del servicio, el puerto, el mantenimiento activo, la hora de la instantánea y el estado de verificación de créditos; no recoge, no compila, no inicia ni escribe archivos. |
| `collect` | Solo recoge datos, sin iniciar el servicio ni compilar. |
| `build` | Solo recompila el frontend en `dist/web`. |
| `all` | Recolección más compilación; muestra la ruta de la entrada estática. |
| `stop` | Detiene el servicio en segundo plano y conserva la tarea programada. |
| `install --target both\|workbuddy\|codebuddy\|project` | Instala como skill nativa. |
| `uninstall --target both` | Elimina las copias instaladas, los comandos, la tarea programada y los archivos de estado de ejecución. |
| `keepalive on\|off\|status` | Gestiona el mantenimiento activo mediante tarea programada de Windows. |

Parámetros comunes: `--days 365`, `--limit 600`, `--max-steps 400`, `--session ID`, `--project PATH` y `--port 4178`. Los comandos del paquete portable se ejecutan con `bin/runtime/node.exe` y no dependen del PATH del sistema; el asistente de créditos lo ejecuta `bin/runtime/python/python.exe`.

Los comandos desconocidos ya no caen en la rama `all`, sino que imprimen la lista de comandos válidos y terminan con el código de salida 2. Solo al ejecutar explícitamente `all` o `collect` se recogen datos; para resolver problemas usa `status` en primer lugar.

## Mantenimiento activo

El mantenimiento activo en Windows usa la tarea programada `bdy-context-keepalive`. La tarea la mantiene el servicio Task Scheduler, se dispara al iniciar sesión e inicia el proceso de guardián oculto mediante `wscript`, sin colgarse del árbol de procesos del terminal ni de la sesión de IA. `install` registra la tarea; `keepalive on` la vuelve a registrar, la ejecuta una vez de inmediato y retira la antigua entrada de inicio de la carpeta «Inicio»; `keepalive off` elimina la tarea y detiene el servicio.

El proceso guardián realiza una comprobación cada 60 segundos: detección de procesos huérfanos, intención de parada, comprobación de salud mediante ping, determinación de ocupación externa del puerto y, si es necesario, reconstrucción del servicio con una espera de 8 segundos para confirmar. Cuenta con un bloqueo de instancia única y usa la huella `codeVersion` para detectar cambios de código en disco; el servicio antiguo se reconstruye automáticamente en la siguiente ronda, sin necesidad de reiniciar manualmente.

Si falla el registro de la tarea programada, la CLI imprime el motivo. Las causas habituales son permisos insuficientes del usuario actual o políticas de la organización que prohíben `schtasks.exe` / `wscript.exe`. En ese caso el panel se puede abrir manualmente con `open`, pero sin inicio automático al iniciar sesión. El servicio del Programador de tareas desactivado, el usuario sin sesión iniciada o el bloqueo por software de seguridad también invalidan el mantenimiento activo; este proyecto no garantiza residencia absoluta en cualquier equipo.

`keepalive status` genera JSON con los campos `scheduledTask`, `scheduledTaskName`, `autostart`, `autostartPath`, `guard`, `guardPid`, `service` y `port`. `bin/keepalive.vbs` es un contenedor de inicio generado durante la instalación y no forma parte del código fuente. `stop` solo detiene el servicio y conserva la tarea; solo `keepalive off` cierra por completo el guardián residente.

## Archivos de estado de ejecución

| Archivo | Significado y momento de escritura |
| --- | --- |
| `.bdy-server.json` | `{pid, port, lastOpen}`; se escribe con `open` o tras un reinicio del demonio y se elimina con `stop`. |
| `.bdy-stopped` | `stop` escribe una marca de tiempo y `open` la elimina; cuando el demonio la lee, permanece en silencio durante esa ronda. |
| `.bdy-guard.pid` | El guardián escribe su propio pid y lo limpia al salir. |
| `.bdy-guard.log` | Registro incremental de reinicios correctos, fallos y ocupaciones del puerto. |
| `.bdy-roots.json` | Directorios raíz históricos escritos durante la recolección, con un límite de 400 entradas; un `--roots` puntual no se guarda en disco. |
| `session-roots.txt` | Directorios de sesión adicionales añadidos explícitamente por el usuario, uno por línea; las líneas que empiezan por `#` son comentarios. Formato en `session-roots.example.txt`. |

Todos estos archivos están excluidos por `.gitignore` y no entran en el repositorio público. `uninstall` limpia los archivos de estado del servicio, pero conserva la caché de análisis fuera de la skill `~/.workbuddy/cache/bdy-context-analysis-v2`, para evitar un nuevo análisis completo tras reinstalar.

## Recolección de datos

El recolector procesa secuencialmente en el mismo proceso las sesiones JSONL de WorkBuddy y de CodeBuddy; el resultado se escribe de forma atómica en un archivo temporal y después se renombra. Si falla el análisis de un transcript individual, solo se omite ese archivo, sin interrumpir la recolección completa.

El descubrimiento de los directorios raíz está concentrado en `bin/lib/transcript.mjs`: cinco tipos de fuentes comparten un único conjunto de normalización y deduplicación —el directorio de configuración del producto, el workspace indicado en la configuración, el cwd de la base de datos de sesiones, la memoria histórica local y la configuración explícita del usuario—. Las variables de entorno tienen prioridad sobre los directorios predeterminados; la base de datos de sesiones se abre en modo de solo lectura y se limita el número de cwd, añadiendo solo `.workbuddy/sessions`, `.codebuddy/sessions` y `.codebuddy/logs`, sin buscar en todo el disco. En cada recolección se escriben en `.bdy-roots.json` los directorios raíz resueltos automáticamente, de modo que las ubicaciones antiguas siguen escaneándose aunque se haya cambiado la configuración. El producto no registra los directorios de caché antiguos: si el usuario cambió la configuración antes de instalar la skill y el producto no dejó rastro, la ubicación anterior no se puede recuperar automáticamente. La configuración explícita se escribe en `session-roots.txt`, un directorio por línea, con compatibilidad con `~`; `BDY_CONTEXT_ROOTS` y `--roots` se separan con `path.delimiter`. `open`, `serve`, `collect` y el guardián en segundo plano leen el mismo conjunto de directorios raíz. Los archivos de salida se localizan mediante la ruta absoluta del transcript; no existe opción de configurar un directorio de salida.

La caché de análisis se incrementa con el resultado de la cola según el desplazamiento de bytes del archivo de sesión; las sesiones sin cambios se sirven directamente desde la caché. El servicio realiza una recolección incremental según la marca dirty con un estrangulamiento de 15 segundos, y la vigilancia de archivos tiene un anti-rebote de 1,5 segundos. El proceso hijo de recolección tiene un tiempo de espera de 180 segundos y detección de estancamiento por etapa. El botón de actualización manual ejecuta un reescaneo completo con `--full` y no es adecuado como método de refresco habitual.

En la primera pantalla, la página obtiene primero el índice ligero con `tier=base` de `/live` para montarse y después completa los detalles en segundo plano. El sondeo habitual se realiza cada 10 segundos. Sin servicio local, la página se mantiene como carcasa vacía y no muestra datos falsos. Los detalles se cargan de forma diferida por sesión desde `app/data/details/`; al cambiar a una sesión con muchos subagentes, se muestra un aviso de carga explícito hasta que llegan los detalles.

## Detención

`stop` ejecuta los siguientes pasos en orden:

1. Enviar SIGTERM al guardián según el pid de `.bdy-guard.pid` y eliminar después el archivo pid.
2. Enviar SIGTERM al servicio según el pid de `.bdy-server.json` y eliminar después el archivo de estado.
3. Escribir `.bdy-stopped` para que cualquier guardián residual permanezca en silencio hasta la siguiente `open` lo borre.
4. Mostrar el puerto que se ha detenido.

`stop` no elimina la tarea programada, los registros, la caché ni los archivos estáticos. Para cerrar por completo el guardián residente usa `keepalive off`; para eliminar las copias instaladas usa `uninstall`. `stop` solo mata procesos por pid, sin recorrer el árbol de procesos.

## Apertura desde el sistema

Al pulsar un archivo o directorio del panel se solicita la ruta local `/api/dsh-context/open`:

- Los directorios se entregan a `explorer.exe`, sin parámetros de ventana oculta; de lo contrario, la ventana del Explorador no sería visible.
- Los archivos detectados como texto en los primeros 8 KB se entregan a `notepad.exe`, incluidos `.md`, `.ts`, `.jsx`, `.json` y `.css`, que pueden no tener un programa asociado.
- Los archivos binarios o multimedia se entregan al programa predeterminado del sistema.
- Si la ruta no existe, se devuelve un fallo explícito, se avisa al usuario en la interfaz y no se realiza una redirección silenciosa.

La dirección del archivo adjunto solo se decodifica una vez con `searchParams`, de modo que las rutas que contienen `&`, `%` y `+` se restauran correctamente. Esta función solo funciona en el equipo local; el despliegue web no la incluye.

## Credenciales de créditos

Los créditos no son dinero. El consumo histórico procede siempre de `session_usage.credit_json` de `workbuddy.db` local y se atribuye a cada solicitud mediante `conversationRequestId`, sin depender del inicio de sesión. El saldo procede de `POST /billing/meter/get-user-resource-summary`; la prioridad real de `loadCredits()` es:

1. `WORKBUDDY_CREDITS_JSON`: proporciona directamente el detalle de créditos; máxima prioridad.
2. Token en tiempo real de la aplicación de escritorio: en Windows, el runtime de Python incluido `bin/runtime/python/python.exe` ejecuta `bin/lib/live-credits.py`, que lee el token de la cuenta actual de la memoria del proceso de WorkBuddy en ejecución, solo para esta consulta y sin guardarlo en disco. El script obtiene el uid real de `/console/accounts` para la verificación de identidad, prioriza los tokens según `/realms/copilot` + `aud=account` y divide el escaneo y la solicitud en dos presupuestos. Solo si falta el runtime incluido se recurre a la versión anterior `live-credits.exe`, que no incluye identificación de cuenta y se trata en la interfaz como «sin verificar».
3. Credenciales explícitas: `WORKBUDDY_ACCESS_TOKEN` / `CODEBUDDY_ACCESS_TOKEN`, o `WORKBUDDY_COOKIE` / `WORKBUDDY_COOKIE_FILE`; las cuentas de empresa pueden añadir `WORKBUDDY_ENTERPRISE_ID`.
4. Instantánea real de API guardada; solo se adopta si la fuente es `api:` y `balanceKnown:true`, y se marca como no en tiempo real.
5. Consumo real de la base de datos local, con el saldo marcado como no disponible.
6. Si no hay datos en absoluto, se muestra como no disponible.

La verificación de identidad se hace por cuenta y no por máquina: los identificadores de ambos lados se convierten a una clave SHA-256 de la que solo se conservan los últimos cuatro dígitos; si las claves difieren, el saldo y el consumo local no se presentan juntos. La misma cuenta en otra máquina puede reutilizar la instantánea real; una cuenta distinta en la misma máquina se rechaza, y las instantáneas antiguas sin clave se rechazan siempre. Una actualización fallida no sobrescribe una instantánea real ya existente; solo las respuestas reales de la API se escriben como fuente en tiempo real.

`WORKBUDDY_NO_AUTO_CREDENTIALS=1` desactiva a la vez la lectura automática del token en memoria del proceso y de la Cookie del navegador. La dirección de la interfaz se puede sustituir con `WORKBUDDY_ENDPOINT`. Estas dos rutas automáticas de credenciales son implementaciones sensibles que el usuario debe conocer; sus restricciones y formas de desactivarlas están en [SECURITY_es.md](../SECURITY_es.md) y [COMPLIANCE_es.md](../COMPLIANCE_es.md).

## Resolución de problemas

| Síntoma | Tratamiento |
| --- | --- |
| Puerto ocupado | `open` cambia de puerto automáticamente; usa `status` para consultar el puerto real y revisa si `.bdy-guard.log` registra una ocupación externa. |
| El servicio no arranca | Ejecuta `serve --port 4178` en el terminal para ver el error directamente. |
| Página vacía o sin sesiones | Confirma que se ha abierto con `open` o `serve`, no con un servidor de archivos estático; la primera vez hay que esperar a que termine la recolección. |
| Falta un directorio antiguo de sesiones | Comprueba si `.bdy-roots.json` incluye ese directorio; las configuraciones del producto cambiadas antes de instalar la skill no se registran, así que hay que escribir `session-roots.txt` o pasar `--roots`. |
| Saldo no disponible | Degradación prevista si no hay sesión iniciada o si se han desactivado las credenciales automáticas; se pueden proporcionar variables de entorno manualmente. El consumo histórico no se ve afectado. |
| Tarea programada no registrada | Consulta el motivo impreso por la CLI; si faltan permisos o una política lo prohíbe, solo queda la apertura manual. |
| Al pulsar un archivo no pasa nada | Confirma que la ruta existe; el texto plano debe abrirse con el Bloc de notas y los binarios con el programa predeterminado del sistema. |
| No quieres residencia permanente | `stop` detiene el servicio y `keepalive off` elimina la tarea programada. |

Más antecedentes históricos, causas y ubicaciones en [EDGE-CASES_es.md](./EDGE-CASES_es.md).
