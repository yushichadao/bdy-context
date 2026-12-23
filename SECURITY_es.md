# Declaración de seguridad y privacidad

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Este documento va dirigido a los usuarios y explica el alcance de lectura, las implementaciones sensibles que debes conocer, los límites del servicio local y las formas de reforzar la seguridad. Las líneas rojas de cumplimiento y las restricciones de adaptación están en [COMPLIANCE_es.md](./COMPLIANCE_es.md); la prioridad de las credenciales y el mecanismo de funcionamiento están en [OPERATIONS_es.md](./docs/OPERATIONS_es.md).

## Alcance de soporte

La versión marcada como más reciente en GitHub Releases es la versión compatible; el número concreto está en `package.json` o en la página de Releases. Las versiones adaptadas anteriores dejan de recibir correcciones de seguridad. Este proyecto solo se adapta a WorkBuddy / WorkBuddy Code en el escritorio de Windows.

## Alcance de lectura

bdy-context es un panel local: el análisis y la visualización ocurren en tu equipo. Solo lee tres tipos de datos:

1. Los archivos de sesión JSONL que WorkBuddy / WorkBuddy Code generan en tu equipo; acceso de solo lectura, sin modificar el original. El programa resuelve los directorios raíz del escaneo a partir de la configuración del producto y de la base de datos de sesiones, sin adivinar directorios ni buscar en todo el disco. Los directorios raíz históricos locales se guardan en `.bdy-roots.json` y la configuración explícita local se escribe en `session-roots.txt`; ambos pueden contener rutas privadas y están excluidos por `.gitignore`.
2. El consumo de créditos de la tabla `session_usage` en `~/.workbuddy/workbuddy.db`, abierto en modo de solo lectura.
3. El saldo de la propia cuenta que inició sesión, consultado en la interfaz oficial de créditos de workbuddy.cn en modo de solo lectura.

El contenido de las sesiones, las rutas de archivos, los registros de comandos, las Cookies y los Tokens no se suben a servidores externos ni se escriben fuera del proyecto. La única petición saliente es la del punto 3. La dirección de la interfaz se puede sustituir con `WORKBUDDY_ENDPOINT`.

## Implementaciones sensibles que debes conocer

La consulta del saldo requiere una sesión iniciada. Este proyecto ofrece dos rutas automáticas: leen datos del propio usuario, en el equipo local y de una cuenta ya iniciada, pero omiten la interfaz habitual de entrada de credenciales:

- Ruta de la aplicación de escritorio: en Windows, el `bin/runtime/python/python.exe` incluido en el paquete ejecuta `bin/lib/live-credits.py`, que lee el access token de la cuenta actual de la memoria del proceso de WorkBuddy en ejecución. Se usa solo para esta consulta, no se guarda en disco, no se escribe en registros, no se envía a ningún sitio y se actualiza junto con la aplicación de escritorio. Solo si falta el runtime incluido se recurre a `bin/lib/live-credits.exe`, una ruta de respaldo que no proporciona identificación de cuenta.
- Ruta de la sesión del navegador: `bin/lib/browser-cookie.mjs` solo lee del navegador local la Cookie de inicio de sesión del dominio workbuddy.cn; acceso de solo lectura, sin reescritura y sin coincidencias con otros sitios.

Si no deseas activar las rutas automáticas, configura `WORKBUDDY_NO_AUTO_CREDENTIALS=1` y usa en su lugar los valores proporcionados manualmente `WORKBUDDY_ACCESS_TOKEN` / `WORKBUDDY_COOKIE`, o entrega directamente `WORKBUDDY_CREDITS_JSON` para omitir la interfaz. Cuando no se puedan obtener datos por cualquier ruta, se muestra «saldo no disponible»; nunca se inventan cifras.

## Servicio local y mantenimiento activo

El servicio local solo escucha en la dirección de loopback y no está abierto a la red externa. El punto de apertura de archivos del sistema solo gestiona rutas locales que el usuario pulsa, no envía el contenido de la ruta a ningún servidor y falla explícitamente si la ruta no existe.

El mantenimiento activo usa la tarea programada de Windows `bdy-context-keepalive`, mantenida por el servicio Task Scheduler y disparada al iniciar sesión; inicia el proceso de guardián de forma oculta mediante `wscript`. Solo arranca el guardián y el servicio de esta skill; no instala servicios del sistema, no se hace pasar por un componente del sistema y no realiza residencia encubierta. `keepalive off` elimina la tarea y detiene el servicio. El registro de la tarea programada depende de los permisos del usuario actual: si falla, la CLI imprime el motivo. Las políticas de empresa que desactivan `schtasks.exe` o `wscript.exe`, el servicio del Programador de tareas desactivado o el usuario sin sesión iniciada invalidan el mantenimiento activo; este proyecto no garantiza residencia absoluta en cualquier equipo.

## Medidas de refuerzo

- Configura `WORKBUDDY_NO_AUTO_CREDENTIALS=1` para desactivar la lectura automática de credenciales.
- Cuando no uses el panel, ejecuta `node bin/cli.mjs stop`; para cerrar por completo el guardián residente, ejecuta `node bin/cli.mjs keepalive off`.
- Antes de compartir el directorio, confirma que no hay datos de sesiones reales bajo `app/data/`; el repositorio ya los excluye mediante `.gitignore`.
- Al compilar desde el código fuente, comprueba que el hash del árbol de `upstream/` no ha sido alterado, para evitar introducir código inesperado; el valor autorizado y el comando de verificación están en [PUBLISHING_es.md](./docs/PUBLISHING_es.md).

## Criterios de triaje de las alertas de CodeQL

El ámbito de análisis por defecto de CodeQL incluye `bin/runtime/python/`, incluido en el paquete portable: es el runtime CPython y la biblioteca estándar distribuidos con el paquete; no es código adaptador de este proyecto ni forma parte de la instantánea de `upstream/`. Para estas alertas se aplica una regla uniforme: no modificar la biblioteca estándar incluida. Parchearla localmente supondría bifurcarse de CPython y los cambios se sobrescribirían en la siguiente actualización del runtime. Las actualizaciones siguen las publicaciones oficiales de CPython.

Las alertas del runtime incluido archivadas como falsos positivos contextuales se documentan una a una en la nota de cierre de la alerta correspondiente; se resumen aquí:

- Alertas TLS en `http/server.py`: `ssl.create_default_context()` ya es un valor seguro por defecto; la regla no logra reconocer, a través de `wrap_socket()`, el contexto que se le pasa.
- Alertas MD5 / SHA-1 / SHA-256 en `urllib/request.py`: implementan los valores de `algorithm` del HTTP Digest conforme a RFC 7616; son requisitos del protocolo, no hashes de almacenamiento de contraseñas. La rama SHA-256 también es detectada por la regla.
- Alerta MD5 en `poplib.py`: APOP (RFC 1939) especifica MD5.
- Alerta de registro en texto plano en `imaplib.py`: traza del protocolo bajo `__debug__`; este proyecto no la activa y no toca credenciales de cuenta.
- Alerta de salida en texto plano en `antigravity.py`: módulo huevo de Pascua de CPython, imprime coordenadas del geohash de xkcd.
- Alertas de archivos temporales en `asyncio/windows_utils.py` y `multiprocessing/connection.py`: `tempfile.mktemp()` solo se usa para generar nombres de canalización y direcciones de socket locales, no crea archivos temporales, y es código original de CPython.

Dos alertas del código propio del proyecto también se archivan como falsos positivos contextuales:

- `bin/collect.mjs` usa SHA-1 para calcular el valor de caché de verificación de los archivos de detalle locales; solo sirve para decidir si hay que reescribirlos, no implica datos sensibles ni depende de la resistencia a colisiones.
- `bin/lib/transcript.mjs` usa `JSON.parse` para decodificar rutas de medios locales con escape en una sesión; está protegido por try/catch, el resultado se limita a rutas absolutas y extensiones de medios conocidas, y se valida con `fs.statSync`; no hay punto de inyección.

Las alertas futuras seguirán el mismo criterio: primero determinar si el archivo pertenece al runtime incluido o a la instantánea de `upstream/`; solo se cambia el código cuando hay un riesgo real en el código adaptador de este proyecto, y el cambio se registra en la lista de adaptaciones de [NOTICE_es.md](./NOTICE_es.md), sin reescribir el código fuente de upstream.

## Informar de problemas de seguridad

Da prioridad al envío de un informe privado de vulnerabilidad en GitHub: https://github.com/yushichadao/bdy-context/security/advisories/new . El informe solo es visible para los mantenedores por defecto y es adecuado para incluir detalles aún no divulgados; los Issues públicos se reservan para problemas no sensibles. Incluye si es posible los pasos para reproducirlo, los archivos implicados, el alcance del impacto y la forma sugerida de corregirlo; no pegues en un Issue público Tokens, Cookies, contenido de sesiones ni rutas locales reales.

Los mantenedores dan prioridad a los informes sobre acceso no autorizado a datos de otras personas, filtración de datos, retención o fuga de credenciales, residencia encubierta y evasión de la autorización de la plataforma.
