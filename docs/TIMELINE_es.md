# Registro de actualizaciones
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Ordenado por fecha, del más reciente al más antiguo. Cada fecha tiene una tabla, con la celda de tipo combinada, seguida de una fila por acción. Los tipos se agrupan en seis categorías: Nuevo (incluye nuevas capacidades y entregables), Eliminado, Optimizado (incluye mejoras, refactorizaciones y localización), Corregido, Seguridad (incluye límites de cumplimiento) y Documentación. No se incluyen migraciones de repositorio, cambios de nombre, forks, copias de seguridad ni reconstrucciones de la configuración del repositorio; tampoco se incluyen reempaquetados repetidos, ajustes menores de la interfaz, cambios de entorno ni scripts temporales. Para las capacidades actuales, consulta [README](../README_es.md); para las diferencias de diseño con upstream, consulta [DIFFERENCES](./DIFFERENCES_es.md); para los límites y las limitaciones conocidas, consulta [EDGE-CASES](./EDGE-CASES_es.md).


## 2026-12-23

<table>
<tr><th>Tipo</th><th>Acción</th><th>Resultado</th></tr>
<tr><td rowspan="2">Optimizado</td><td>Sincronizar la versión del proyecto con v0.99.0 del upstream y el paquete de skill a 0.99.0; usar WorkBuddy Code como nombre público manteniendo compatibles las claves técnicas fijas (carpetas, procesos, variables de entorno y rutas de registro)</td><td>Coincide con la marca del cliente 5.1.0 sin afectar sesiones ni rutas de recolección existentes</td></tr>
<tr><td>Actualizar la interfaz en ocho idiomas, documentación, páginas de descarga, Wiki y notas de versión, y regenerar los hashes de ambos paquetes</td><td>Ambas entradas de descarga y las sumas del instalador coinciden</td></tr>
<tr><td>Corregido</td><td>Añadir un número secuencial a los nombres temporales de writeAtomic para que las escrituras concurrentes no compartan un mismo archivo temporal</td><td>Elimina la carrera rename ENOENT en elementos de detalle duplicados y evita que se interrumpa la instantánea principal</td></tr>
</table>

## 2026-12-05

<table>
<tr><th>Tipo</th><th>Acción</th><th>Resultado</th></tr>
<tr><td rowspan="2">Optimizado</td><td>Adaptar el límite de contexto de WorkBuddy Code al modelo real de cada sesión: leer los tamaños de ventana de los registros del IDE y agregar el uso nativo más reciente por sesión</td><td>Paridad de capacidad con WorkBuddy; el límite sigue al modelo de la sesión</td></tr>
<tr><td>Reconstruir los paquetes corregidos 0.90.1 con hashes sincronizados y subir el código del skill a 0.90.6</td><td>La versión del proyecto sigue en 0.90.1 como upstream, mientras la versión interna del skill coincide con el entregable</td></tr>
<tr><td rowspan="14">Corregido</td><td>Restaurar la inicialización del estado de settings del upstream y eliminar el error <code>state is not defined</code> al abrir 0.90.0/0.90.1</td><td>La página de ajustes y la interfaz vuelven a funcionar</td></tr>
<tr><td>Ocultar la ventana del proceso hijo de descifrado de Cookie para que PowerShell no aparezca repetidamente</td><td>La actualización en segundo plano y los reinicios del guardia no interrumpen el escritorio</td></tr>
<tr><td>Leer solo el registro de uso nativo más reciente de cada sesión para no confundir texto de uso antiguo incrustado con el valor actual</td><td>El uso de contexto mostrado coincide con el texto original de WorkBuddy Code</td></tr>
<tr><td>Cubrir también el proceso de escritorio WorkBuddy renombrado (<code>WorkBuddy-app.exe</code>) y los nombres antiguos de WorkBuddy y CodeBuddy CN en el escaneo de credenciales</td><td>Los créditos vuelven a venir de la API real en lugar de mostrar solo el consumo local</td></tr>
<tr><td>Reintentar una vez la API de GitHub y caer a la página releases/latest antes de informar de desconexión por un timeout pasajero</td><td>Los fallos breves de red ya no se muestran como error de conexión; los estados reales de desconexión y «sin publicar» siguen siendo honestos</td></tr>
<tr><td>Añadir la fuente de actualización del servidor propio: leer primero la versión de la página oficial de descargas y caer a GitHub si el servidor no responde</td><td>Cualquiera de las dos fuentes detecta versiones nuevas y las conexiones nacionales ya no dependen de GitHub</td></tr>
<tr><td>Unificar la página de códigos UTF-8 y los saltos CRLF en los cinco .bat para evitar texto ilegible, detectar derechos de administrador al iniciar y solicitar la elevación, documentando el requisito</td><td>Los errores de la tarea programada se muestran de forma legible y hay instrucciones claras si faltan permisos</td></tr>
<tr><td>Grabar el lanzador de mantenimiento activo en UTF-16LE con BOM para que WSH no descodifique las rutas chinas como ANSI y evite el error 80070002 (no se encuentra node.exe)</td><td>La tarea programada inicia el proceso incluso en directorios con nombres chinos</td></tr>
<tr><td>Contar todas las llamadas al modelo de cada turno desde rawUsage.credit de WorkBuddy Code, en lugar de solo la llamada mayor por paso; el original_credit de la cuota gratuita se registra como 0, como en el detalle oficial</td><td>Una sesión de 21,9 M tokens pasa de 36,20 a 578,15 créditos, acorde con el detalle oficial de WorkBuddy Code</td></tr>
<tr><td>Reconocer también los mensajes de usuario de WorkBuddy Code escritos después de la etiqueta de cierre de system-reminder, en lugar de solo las etiquetas user_query, para restaurar la vista previa del último mensaje y la atribución de mensajes de usuario</td><td>Las tarjetas de sesión de WorkBuddy Code vuelven a mostrar la última pregunta real</td></tr>
<tr><td>Emparejar cada spawn con una sesión hija por la hora de la primera petición y usar el mismo mapa para responsables, líneas padre-hijo y estados</td><td>Desaparecen «Sin asignar», las conexiones falsas y el 11/11 en «En curso»</td></tr>
<tr><td>Contar y mostrar solo los elementos visibles en paneles vacíos tras filtrar, con una espera de 8 segundos para datos pendientes</td><td>Ya no aparece «Cargando detalles de la flota...» con un contador 0/11 contradictorio</td></tr>
<tr><td>Mostrar los títulos de la sesión padre y la hija en el botón superior y añadir el acceso «Volver a la sesión padre...»</td><td>Se ve dónde está y se vuelve con un clic</td></tr>
<tr><td>Eliminar las cadenas de marca del proyecto original en ocho idiomas, unificar «Abrir en el sistema» en «Abrir sesión» y ajustar las tarjetas al contenido</td><td>Terminología bdy coherente y sin espacio vacío</td></tr>
<tr><td>Documentación</td><td>Añadir las correcciones y la información de lanzamiento del 2026-12-05 y sincronizar las notas de Release y ambas páginas de destino</td><td>El registro de actualizaciones coincide con lo realmente publicado</td></tr>
</table>

## 2026-12-04

<table>
<tr><th>Tipo</th><th>Acción</th><th>Resultado</th></tr>
<tr><td>Añadido</td><td>Sincronización controlada con upstream 0.90.1: la tarjeta Context del panel Session puede mostrarse u ocultarse, el plegado tiene animación y las filas de comando plegadas muestran su descripción</td><td>El panel de sesión coincide con upstream 0.90.1 y se conserva la nueva ajuste original</td></tr>
<tr><td>Optimizado</td><td>Unificar la versión 0.90.1 en macros de compilación, documentación en ocho idiomas y paquetes de lanzamiento</td><td>La versión local sigue sincronizada con upstream</td></tr>
<tr><td rowspan="2">Corregido</td><td>Anclar el gráfico de los últimos 7 días al día del host para no perder un día cuando el navegador va desfasado</td><td>El eje de fechas y las cifras coinciden en entornos remotos o contenedores</td></tr>
<tr><td>Evitar que las listas de actividad de archivos y eventos de contexto de la barra lateral salten al desplazarse hacia arriba</td><td>La posición de desplazamiento se mantiene estable en paneles estrechos</td></tr>
<tr><td>Documentación</td><td>Sincronizar README, Wiki, registro de cambios y ambas páginas de destino a 0.90.1 en ocho idiomas</td><td>Todas las entradas muestran la misma versión y los mismos enlaces de descarga</td></tr>
</table>

## 2026-12-01

<table>
<tr><th>Tipo</th><th>Acción</th><th>Resultado</th></tr>
<tr><td rowspan="2">Añadido</td><td>Sincronización controlada con la versión 0.90.0 de upstream: sección de contexto plegable, recuento de subagentes, marcadores de hitos en los pasos y botón Delta que responde en toda la fila</td><td>El panel de sesión coincide con upstream 0.90.0 y la adaptación del anfitrión sigue siendo mínima</td></tr>
<tr><td>Leer las filas nativas context-usage de WorkBuddy Code, incluida la parte de tokens de skills, para obtener el uso real y el desglose por categorías</td><td>Las sesiones de WorkBuddy Code muestran su uso registrado y su proporción de skills, en lugar de una estimación por longitud de texto</td></tr>
<tr><td>Optimizado</td><td>Unificar la versión 0.90.0 en transformaciones de compilación, documentación y paquetes de lanzamiento</td><td>La versión local sigue sincronizada con upstream</td></tr>
<tr><td>Corregido</td><td>Reemplazar en las notificaciones de actualización y los documentos de límites las formulaciones obsoletas sobre la compatibilidad con skills de WorkBuddy Code por la de que ambos productos pueden actualizar la skill</td><td>El texto público coincide con lo que ambos productos realmente admiten</td></tr>
</table>

## 2026-11-30

<table>
<tr><th>Tipo</th><th>Acción</th><th>Resultado</th></tr>
<tr><td rowspan="2">Añadido</td><td>Sincronización controlada con upstream 0.89.0: incorporar el componente de contexto de sesión, las series de pasos y las métricas de rendimiento y aciertos de caché de la línea de tiempo</td><td>Funciones alineadas con upstream, conservando las adaptaciones locales de créditos y textos</td></tr>
<tr><td>Unificar la versión 0.89.0 en macros de compilación, documentación y paquete de lanzamiento</td><td>Sin desajuste entre la versión local y la de upstream</td></tr>
<tr><td rowspan="2">Optimizado</td><td>Ajustar la interfaz al original: eliminar la tarjeta de resumen de contexto exclusiva de este fork y conservar solo las adaptaciones de host necesarias</td><td>Interfaz igual a upstream 0.89.0, sin cambios adicionales</td></tr>
<tr><td>Reemplazar la antigua página de inicio de GitHub Pages por el nuevo sitio de descarga y unificar los enlaces del sitio web del repositorio, los README, la Wiki, la plantilla de issues y las notas de Release a cub3d-editor.cn/bdy-context/</td><td>GitHub y el sitio oficial muestran la misma versión y todas las entradas llevan al mismo sitio nuevo</td></tr>
</table>

## 2026-11-29

<table>
<tr><th>Tipo</th><th>Acción</th><th>Resultado</th></tr>
<tr><td rowspan="4">Nuevo</td><td>Crear la página de inicio de la Wiki e inicializar <code>.wiki.git</code>, y enviar 8 páginas</td><td>Home, Quick Start, Features, Credits and Tokens, FAQ, Security and Privacy, Development y Links están completas</td></tr>
<tr><td>Añadir el flujo de trabajo de CodeQL y la configuración de análisis</td><td>Code scanning pasó de Needs setup a configurado, y se ejecuta con push, PR y cada lunes</td></tr>
<tr><td>Rehacer el vídeo de demostración a 1920×1080, con recorrido automático de 11 capítulos, subtítulos en chino y codificación VP9</td><td>552 fotogramas y 46 segundos, cubre por completo la visión general, Token, el contexto actual, la línea de tiempo, el explorador, los eventos, archivos y comandos, la flota, los insights, la configuración y el regreso a la visión general</td></tr>
<tr><td>Añadir <code>LICENSE_zh.md</code>, traducción completa al chino simplificado de Apache 2.0 con una declaración de que prevalece el texto en inglés</td><td>Los lectores chinos pueden leer la licencia, mientras la versión inglesa sigue siendo la autorizada</td></tr>
<tr><td rowspan="3">Optimizado</td><td>Unificar los enlaces de demostración para apuntar al sitio web <code>#demo</code>, sin codificar el número de versión en el texto</td><td>Entrada coherente; la versión se actualiza con cada lanzamiento</td></tr>
<tr><td>Completar 11 documentos × 8 idiomas, 88 en total; el archivo principal en chino no lleva sufijo y los idiomas extranjeros añaden el sufijo de idioma</td><td>Todos los documentos permiten cambiar de idioma; no se traducen el código, las rutas, los comandos ni los nombres en clave</td></tr>
<tr><td>Traducir las notas de desarrollo, el registro de cambios y 8 páginas Wiki a siete idiomas (70 archivos)</td><td>Toda la documentación del repositorio admite ocho idiomas</td></tr>
<tr><td>Corregido</td><td>Archivar 12 alertas de CodeQL según el contexto: 10 proceden de la biblioteca estándar integrada y 2 del código del proyecto (verificación de caché SHA-1 y decodificación de rutas de medios locales con <code>JSON.parse</code>)</td><td>Alertas abiertas reducidas a cero; los motivos se escriben en SECURITY.md y el código fuente no se modifica para conservar la equivalencia con upstream</td></tr>
<tr><td rowspan="2">Seguridad</td><td>Excluir <code>bin/runtime/python/</code>, <code>upstream/</code>, <code>dist/</code> y <code>node_modules/</code> del ámbito del análisis</td><td>El CPython integrado y la instantánea de upstream ya no generan falsos positivos</td></tr>
<tr><td>Añadir la línea de copyright del autor original al apéndice de <code>LICENSE</code> y <code>LICENSE_zh.md</code> en la raíz, y actualizar la lista de comprobación de publicación en los ocho idiomas</td><td>La atribución está completa y los archivos de licencia coinciden con las comprobaciones de publicación</td></tr>
<tr><td rowspan="2">Documentación</td><td>Añadir este registro de actualizaciones e incluirlo en la navegación de README</td><td>Los visitantes de GitHub pueden acceder desde la página de inicio</td></tr>
<tr><td>Añadir a todos los README traducidos la navegación a los nuevos documentos y la nota de que la licencia en inglés prevalece</td><td>La portada de cada idioma enlaza con los nuevos documentos y la traducción de la licencia</td></tr>
</table>

## 2026-11-28

<table>
<tr><th>Tipo</th><th>Acción</th><th>Resultado</th></tr>
<tr><td rowspan="2">Nuevo</td><td>Añadir la cadena de aviso de actualización: el servidor comprueba releases/latest, caché de 1 hora y, si falla, indica la ruta de actualización manual</td><td>La tarjeta de información del plugin muestra el estado de actualización; la insignia y el enlace coinciden y ya no se muestra una versión falsa</td></tr>
<tr><td>Añadir el reconocimiento de sesiones archivadas: lectura de solo lectura de las sesiones archivadas, con recuento de todas las archivadas</td><td>Las 6 sesiones archivadas se enumeran por completo en «Mostrar solo archivadas» y la ventana de tiempo predeterminada ya no las omite</td></tr>
<tr><td>Eliminado</td><td>Eliminar los párrafos duplicados de los diez documentos, unificando el contenido repetido en una única fuente</td><td>Se reduce el número total de líneas de los documentos y todos los enlaces se pueden resolver</td></tr>
<tr><td rowspan="5">Optimizado</td><td>Adaptar solo 7 archivos de zoom de la línea de tiempo desde upstream 0.88.0, fusionando únicamente dos líneas de texto</td><td>Se obtiene la capacidad de zoom sin romper las modificaciones locales de créditos y texto</td></tr>
<tr><td>Unificar el criterio de versión: <code>package.json</code> como única fuente, de la que derivan las macros de compilación y la alternativa del servidor</td><td>Los documentos usan insignias dinámicas y ya no copian el número de versión a mano</td></tr>
<tr><td>Ampliar el presupuesto de escaneo de saldo para que el parámetro de tiempo de espera surta efecto y ordenar los tokens por prioridad de cuenta</td><td>La ruta de fallo entre máquinas ya no es un simple tiempo de espera agotado</td></tr>
<tr><td>Cambiar la identidad de la instantánea del id de máquina a la clave de cuenta, reutilizándola solo para la misma cuenta</td><td>La misma cuenta funciona en máquinas distintas y cuentas distintas no se mezclan en la misma máquina</td></tr>
<tr><td>Establecer el nombre del producto como «Panel de Contexto» y dejar el nombre en clave <code>bdy-context</code> sin traducir en los ocho idiomas</td><td>La interfaz muestra la traducción correspondiente según el idioma y la tarjeta de información del plugin muestra «Panel de Contexto (bdy-context v…) »</td></tr>
<tr><td rowspan="4">Corregido</td><td>Corregir el error 401 al obtener el saldo entre máquinas: el <code>X-User-Id</code> del cliente real procede de <code>/console/accounts</code>, concretamente de <code>account.uid</code>, no del <code>sub</code> del JWT</td><td>Resolver primero el uid de la cuenta y después solicitar; solo se recurre al JWT si falla; la misma cuenta funciona entre máquinas</td></tr>
<tr><td>Corregir el problema por el que un fallo de actualización ponía el saldo a cero: una instantánea no válida ya no sobrescribe los datos válidos y se conserva <code>failureReason</code></td><td>Si falla la obtención de datos, se sigue mostrando la última instantánea correcta del equipo, indicando que no es en tiempo real</td></tr>
<tr><td>Corregir el texto que describía todo fallo de obtención de datos como «sesión no iniciada»</td><td>Cambiado a «Saldo de la cuenta no disponible temporalmente», con el motivo real procedente de <code>failureReason</code></td></tr>
<tr><td>Corregir el criterio del pie de página de Token: «estimado» es una heurística local y «real» es el uso ya guardado de las sesiones locales</td><td>Reescritura unificada en los ocho idiomas, con una aserción en tiempo de compilación</td></tr>
<tr><td>Seguridad</td><td>Actualizar Vite y esbuild para corregir 11 avisos de dependencias y reconstruir el paquete portable</td><td>Avisos de dependencias abiertos reducidos a cero</td></tr>
<tr><td>Documentación</td><td>Reescribir y desduplicar los diez documentos, unificando la estructura</td><td>Todos los enlaces se pueden resolver</td></tr>
</table>

## 2026-11-27

<table>
<tr><th>Tipo</th><th>Acción</th><th>Resultado</th></tr>
<tr><td rowspan="3">Nuevo</td><td>Añadir el comando de solo lectura <code>status</code>, que sale con error ante parámetros desconocidos</td><td>Permite ver el estado del servicio, el puerto, el pid, el mantenimiento activo y la instantánea sin iniciar la recopilación</td></tr>
<tr><td>Añadir estadísticas de coincidencias y una lista obligatoria para las transformaciones en tiempo de compilación</td><td>Si alguna reescritura no coincide, se detiene la compilación</td></tr>
<tr><td>Añadir la autorreparación mediante huella de versión para el guard</td><td>Tras una actualización del código, el proceso guardián reconstruye el servicio por sí mismo, sin necesidad de reiniciarlo manualmente en la sesión</td></tr>
<tr><td>Eliminado</td><td>Eliminar la dependencia de la barra lateral derecha del host original</td><td>Los archivos y directorios los abren ahora programas del sistema y el texto se cambia a «Abrir en el sistema», sin dejar botones inactivos</td></tr>
<tr><td rowspan="5">Optimizado</td><td>Hacer que el directorio de sesiones siga la configuración del propio producto y los registros de la base de sesiones, recordando las ubicaciones anteriores antes del cambio de configuración</td><td>Ya no se depende de adivinar el directorio de escaneo</td></tr>
<tr><td>Cambiar el mantenimiento activo a un guardián residente y una entrada de inicio propios del proyecto</td><td>Al eliminar la skill, se limpia automáticamente el iniciador</td></tr>
<tr><td>Unificar la geometría del área de visualización de listas y del paginador</td><td>50 elementos por página, paginador fijo en la parte inferior de la tarjeta y desplazamiento interno en un área amplia</td></tr>
<tr><td>Ordenar la lista por tiempo descendente, mostrar la hora real al pasar el cursor y usar el criterio de duración activa para el tiempo relativo</td><td>Los periodos largos de inactividad ya no se cuentan como tiempo de ejecución</td></tr>
<tr><td>Aplicar el formato regional BCP47 a las marcas de tiempo según el idioma de la interfaz</td><td>El chino, el inglés, el japonés, el alemán, etc. siguen sus convenciones locales; el cronómetro relativo no se ve afectado</td></tr>
<tr><td rowspan="6">Corregido</td><td>Corregir que la capa desplegable de la página de configuración quedara tapada por los botones de la fila siguiente</td><td>Elevar el contexto de apilamiento del elemento ancestral, no solo la capa desplegable</td></tr>
<tr><td>Corregir que los comandos en segundo plano fueran siempre 0</td><td>Analizar <code>run_in_background</code> y propagarlo por las capas de recopilación y proyección; ya se pueden mostrar 283 comandos en segundo plano reales</td></tr>
<tr><td>Corregir que al hacer clic en un archivo no sucediera nada</td><td>Las respuestas que no son JSON ya no se descartan silenciosamente y muestran un aviso claro</td></tr>
<tr><td>Corregir que no se pudiera abrir la ventana de la carpeta</td><td>Quitar <code>windowsHide</code> de explorer para que el Explorador de archivos muestre la carpeta correctamente</td></tr>
<tr><td>Corregir que no se pudieran abrir rutas que contienen <code>&amp;</code>, <code>%</code> o <code>+</code></td><td>Los parámetros de consulta se decodifican una sola vez y ya no se truncan los nombres de archivo</td></tr>
<tr><td>Corregir que no se pudieran abrir archivos con extensiones sin asociar, como <code>.md</code></td><td>Detección por contenido: el texto plano se abre con el Bloc de notas y los directorios y binarios con programas del sistema</td></tr>
<tr><td>Documentación</td><td>Reescribir los diez documentos de lanzamiento según el código actual y unificar la explicación del acceso de IA en un único comando fijo</td><td>Evitar que la IA escriba mal el comando o malinterprete el mecanismo de mantenimiento activo</td></tr>
</table>

## 2026-11-26

<table>
<tr><th>Tipo</th><th>Acción</th><th>Resultado</th></tr>
<tr><td rowspan="5">Nuevo</td><td>Incluir Node 22 y Python 3.14 reducido en el paquete portable, con biblioteca estándar, DLL de dependencias y archivos de licencia</td><td>La máquina de destino no necesita instalar un entorno de ejecución adicional</td></tr>
<tr><td>Dividir la actualización en una capa autoritativa en tiempo real, una capa de análisis histórico y una capa de línea base de saldo</td><td>La actualización automática es rápida y precisa; la manual se encarga de la calibración</td></tr>
<tr><td>Añadir análisis incremental a nivel de bytes: caché por huella de archivo y desplazamiento de bytes, procesando solo las líneas completas nuevas</td><td>Lectura y escritura cero para sesiones sin cambios; el tiempo de actualización ya no crece linealmente con la sesión</td></tr>
<tr><td>Añadir la verificación de identidad para créditos: clave de cuenta y últimos dígitos, fusionando la visualización solo cuando la cuenta coincide</td><td>Varias cuentas en una máquina o una cuenta en varias máquinas no mezclan saldos</td></tr>
<tr><td>Añadir <code>docs/EDGE-CASES.md</code> para recopilar siete tipos de casos límite y diez equivalencias conocidas que faltan</td><td>Los límites tienen un único documento de referencia</td></tr>
<tr><td>Eliminado</td><td>Eliminar del paquete público los datos reales locales, los restos de desarrollo y los metadatos de rutas absolutas</td><td>La copia pública no contiene sesiones personales ni rutas locales</td></tr>
<tr><td rowspan="3">Optimizado</td><td>Limpiar artefactos de compilación antiguos, conservando solo el cierre alcanzable desde el punto de entrada</td><td>El directorio de recursos pasa de 275 archivos a 31</td></tr>
<tr><td>Sustituir el presupuesto total en máquinas lentas por dos presupuestos independientes: escaneo y solicitudes</td><td>Ya no se sale silenciosamente por agotar el presupuesto de solicitudes durante el escaneo</td></tr>
<tr><td>Cambiar el mantenimiento activo a un guardián residente en Node, junto con una entrada de inicio de sesión</td><td>El servicio se reinicia automáticamente tras un error y se desinstala solo al eliminar la skill</td></tr>
<tr><td rowspan="4">Corregido</td><td>Corregir que al desplazarse hacia arriba se volviera siempre al fondo</td><td>Desactivar el anclaje de desplazamiento del navegador y limitar la compensación de la lista al momento de actualizar datos</td></tr>
<tr><td>Corregir que un 401 se informara erróneamente como «tiempo de espera de la interfaz agotado»</td><td>El motivo del fallo se devuelve de forma estructurada entre procesos, con el código de estado y declaraciones no sensibles</td></tr>
<tr><td>Corregir la causa real del 401: la pasarela identifica al cliente de escritorio por el User-Agent</td><td>Ya no se preseleccionan credenciales por aud/app_type; con la cabecera correcta se obtiene el saldo real</td></tr>
<tr><td>Corregir que, tras un acierto de caché, desaparecieran los últimos dígitos de la cuenta y el estado se informara como incoherente</td><td>La rama de instantánea ahora transmite también los últimos dígitos</td></tr>
<tr><td rowspan="2">Seguridad</td><td>Añadir un interruptor para la lectura automática de credenciales y documentar los límites de datos en COMPLIANCE.md</td><td>Permite desactivar con un clic la lectura automática de la memoria del proceso y de las cookies del navegador</td></tr>
<tr><td>Limpiar las rutas locales, las sesiones personales y los metadatos de ubicación absoluta de la copia pública</td><td>La entrega no incluye información de la máquina del desarrollador</td></tr>
</table>

## 2026-11-25

<table>
<tr><th>Tipo</th><th>Acción</th><th>Resultado</th></tr>
<tr><td rowspan="6">Nuevo</td><td>Añadir un paginador unificado en comandos, eventos y archivos, con 50 elementos por página</td><td>Las listas largas se pueden paginar y las páginas cortas no generan espacios vacíos</td></tr>
<tr><td>Añadir recopilación incremental en segundo plano y reanudación desde el último punto</td><td>Al abrir el panel, primero se escucha el puerto y después se recopila en segundo plano; la página ya no espera tanto tiempo</td></tr>
<tr><td>Añadir lectura de avatares y archivos adjuntos multimedia: miniaturas de imágenes, tarjetas de vídeo adjunto y ruta de medios local</td><td>El contenido generado en las sesiones se puede previsualizar directamente</td></tr>
<tr><td>Añadir filtro de producto: ambos, solo WorkBuddy o solo WorkBuddy Code</td><td>El producto se determina por la ubicación real de almacenamiento de la sesión, no por el directorio de trabajo</td></tr>
<tr><td>Mostrar el progreso de recopilación arriba y recuperar el botón de actualización cuando esté inactivo</td><td>El usuario puede distinguir si se está actualizando o ya está sincronizado</td></tr>
<tr><td>Añadir resaltado de sintaxis para comandos y corregir los valores devueltos y los nombres de modelos</td><td>Al expandir un comando se ven la salida real, el código de salida y la duración, en lugar de unknown</td></tr>
<tr><td rowspan="2">Optimizado</td><td>Generar una página de carga local para eliminar el parpadeo en blanco de la primera pantalla</td><td>Muestra el progreso durante la carga y se retira automáticamente una vez montado</td></tr>
<tr><td>Dividir los datos de sesión en capas: los detalles se cargan bajo demanda y un índice ligero sondea la primera pantalla</td><td>El tamaño de la primera pantalla disminuye notablemente; si faltan detalles, se reintenta o se usa la fuente de verdad como respaldo</td></tr>
<tr><td rowspan="4">Corregido</td><td>Corregir que el primer fotograma activara el límite global de errores por falta de campos en la proyección, convirtiendo toda la página en una tarjeta de «Reintentar»</td><td>Completar los valores nulos seguros antes de la inyección, sin modificar upstream ni la estructura del índice</td></tr>
<tr><td>Corregir el aviso «No se encontró el contenido completo en los registros» al expandir definiciones de herramientas</td><td>La cabecera de la herramienta y el texto del sistema usan seq distintos y ya no se sobrescriben</td></tr>
<tr><td>Corregir que el desplegable de sesiones mostrara «Sin hora»</td><td>Eliminar el centinela de marca de tiempo fuera de rango y rechazar fechas Date no válidas en el frontend</td></tr>
<tr><td>Corregir el bloqueo de la recopilación que detenía la actualización del panel de forma permanente</td><td>Añadir tiempo de espera a las solicitudes de red, progreso por fase y un watchdog a la recopilación</td></tr>
</table>

## 2026-11-24

<table>
<tr><th>Tipo</th><th>Acción</th><th>Resultado</th></tr>
<tr><td rowspan="3">Nuevo</td><td>Añadir el índice de dos niveles <code>base-index.json</code> y la capa ligera <code>/live</code></td><td>La primera pantalla lee datos básicos y profundiza después; el repositorio de código no incluye datos locales</td></tr>
<tr><td>Incorporar metadatos de sesiones en la nube (las versiones posteriores ya no los escriben por defecto)</td><td>Cuando hay registros en la nube, ya no se muestran como vacíos</td></tr>
<tr><td>Corregir la segmentación real y el criterio estadístico de la barra de tiempo</td><td>El eje horizontal y las indicaciones usan la misma línea de tiempo acumulada</td></tr>
<tr><td>Eliminado</td><td>Dejar de modificar el saldo de la cuenta con incrementos locales</td><td>El saldo proviene solo de la instantánea de la interfaz, evitando distorsiones por estimación</td></tr>
<tr><td rowspan="4">Optimizado</td><td>Seguir el upstream hasta la rama principal actual y verificar uno por uno los anclajes en tiempo de compilación</td><td>Los 42 anclajes siguen vigentes y las modificaciones del producto no se han interrumpido</td></tr>
<tr><td>Unificar la disposición en pantallas anchas y estrechas: filas horizontales en pantallas estrechas, ventana de desplazamiento fija y espaciado uniforme entre tarjetas</td><td>Ya no hay desbordamiento horizontal ni grandes espacios vacíos dentro de las tarjetas</td></tr>
<tr><td>Trasladar una por una las correcciones puramente estéticas de upstream, sin tocar las refactorizaciones de lógica</td><td>Mantiene la cercanía visual con upstream sin romper las modificaciones existentes</td></tr>
<tr><td>Dividir una actualización en tres tipos de datos con costes distintos y cambiar el análisis histórico a incremental a nivel de bytes</td><td>Las funciones de la actualización automática y la manual ya no se solapan</td></tr>
<tr><td rowspan="2">Corregido</td><td>Corregir que el árbol contara el contexto acumulado como un único nodo y lo sumara repetidamente</td><td>Un nodo por solicitud; las estadísticas coinciden con la interfaz</td></tr>
<tr><td>Corregir que la tarjeta de duración mostrara un porcentaje demasiado alto de «Otros gastos»</td><td>Se mide el tiempo con el emparejamiento real de herramientas y la proporción baja</td></tr>
</table>

## 2026-11-23

<table>
<tr><th>Tipo</th><th>Acción</th><th>Resultado</th></tr>
<tr><td rowspan="2">Nuevo</td><td>Definir el formato del paquete portable: Node integrado, datos ficticios vacíos y tres puntos de entrada por lotes</td><td>Funciona al descomprimirlo, sin que el usuario instale un entorno</td></tr>
<tr><td>Completar los metadatos de publicación de la skill, el icono y la descripción de la versión</td><td>Se puede instalar como skill de WorkBuddy / WorkBuddy Code</td></tr>
<tr><td rowspan="2">Eliminado</td><td>Eliminar la configuración de zona horaria añadida por la capa de adaptación</td><td>La versión original no tiene esa función; ahora se usa siempre la zona horaria local</td></tr>
<tr><td>Detener la investigación de plugins y eliminar los directorios y listas de candidatos relacionados</td><td>En adelante solo se pulirá este panel</td></tr>
<tr><td rowspan="2">Optimizado</td><td>Personalizar la barra de desplazamiento del tema</td><td>Con el tema oscuro ya no aparece una barra de desplazamiento del sistema gruesa y brillante</td></tr>
<tr><td>Completar el diccionario de la capa de adaptación en ocho idiomas</td><td>Las opciones de configuración, las etiquetas, las fases de recopilación y las atribuciones siguen el cambio de idioma</td></tr>
<tr><td rowspan="3">Corregido</td><td>Corregir el bloqueo de toda la página por valores de zona horaria no válidos, el cambio de zona horaria ineficaz y el recuento erróneo de sesiones vacías</td><td>Lista blanca, actualización por difusión y omisión de archivos con cero eventos</td></tr>
<tr><td>Corregir que los mensajes de los subagentes mostraran siempre un texto predefinido</td><td>Analizar los mensajes reales según la semántica original; 42 de 64 subsesiones muestran el texto completo</td></tr>
<tr><td>Corregir que los tres interruptores de entrada se guardaran pero no surtieran efecto</td><td>Sincronizar la visibilidad en la capa del host; al ocultarlos, se vuelve automáticamente a una página visible</td></tr>
<tr><td rowspan="3">Seguridad</td><td>Añadir un interruptor para la lectura automática de credenciales</td><td>Al desactivarlo, no se accede automáticamente a credenciales</td></tr>
<tr><td>Añadir COMPLIANCE.md para definir las líneas rojas funcionales, los límites de datos, las rutas de credenciales y la lista de veto absoluto</td><td>Cualquier modificación posterior debe pasar primero el filtro de cumplimiento</td></tr>
<tr><td>Eliminar de la tarjeta de información del plugin palabras extremas como «mejor» y «⭐», conservando la atribución a upstream y el icono original</td><td>Como es una skill de WorkBuddy / WorkBuddy Code, ya no muestra el eslogan promocional de DSH</td></tr>
</table>

## 2026-11-22

<table>
<tr><th>Tipo</th><th>Acción</th><th>Resultado</th></tr>
<tr><td rowspan="5">Nuevo</td><td>Conectar la interfaz real de créditos para obtener el saldo de la cuenta actual desde la sesión iniciada en el escritorio local</td><td>El saldo proviene de la interfaz oficial de solo lectura, ya no es una instantánea predefinida</td></tr>
<tr><td>Reconstruir el explorador de contexto según el contrato de upstream</td><td>El prompt del sistema y las definiciones de herramientas muestran el texto real y se pueden expandir para verificarlo</td></tr>
<tr><td>Refacer la página de configuración siguiendo la estructura original</td><td>Se usa la tarjeta de información del plugin de upstream y el contenido de depuración se saca de la primera pantalla</td></tr>
<tr><td>Unificar la cadena de credenciales y una degradación transparente</td><td>Si no hay credenciales disponibles, se muestra el saldo como no disponible y el consumo acumulado local</td></tr>
<tr><td>Añadir paginación unificada y un menú de sesiones para comandos, eventos y archivos</td><td>Todas las listas largas tienen controles de paginación</td></tr>
<tr><td>Eliminado</td><td>Eliminar la instantánea de saldo predefinida y las opciones de configuración de depuración</td><td>Si falla la obtención de datos, se degrada con transparencia y no se falsifica el saldo</td></tr>
<tr><td>Optimizado</td><td>Cambiar globalmente la semántica de coste por la de créditos</td><td>La interfaz, las estadísticas y los eventos se expresan en créditos y ya no muestran precios en moneda legal</td></tr>
<tr><td rowspan="3">Corregido</td><td>Corregir el árbol con «más de mil elementos restantes», el porcentaje excesivo de «Otros gastos» en la tarjeta de duración y los signos de porcentaje duplicados tras un acierto de caché</td><td>Las estadísticas coinciden con el criterio de upstream</td></tr>
<tr><td>Corregir que el cambio de rango de fechas no surtiera efecto</td><td>Las cadenas predefinidas y las fechas personalizadas se procesan según la semántica de ventana de upstream</td></tr>
<tr><td>Corregir la deriva automática del desplegable de sesiones</td><td>El estado de selección pasa del índice de array al id de sesión</td></tr>
</table>

## 2026-11-21

<table>
<tr><th>Tipo</th><th>Acción</th><th>Resultado</th></tr>
<tr><td rowspan="3">Nuevo</td><td>Añadir un comando Node sin dependencias y una entrada de skill</td><td>Permite leer en el equipo los registros de sesión de ambos hosts</td></tr>
<tr><td>Conservar el texto original de la licencia de upstream y añadir una nota de atribución</td><td>Se cumplen las obligaciones de Apache-2.0 y la declaración de adaptación</td></tr>
<tr><td>Añadir apertura y detención con un clic, además de una comprobación de estado</td><td>El panel se puede abrir directamente en el navegador local</td></tr>
<tr><td>Eliminado</td><td>Descartar el enfoque de panel de un solo archivo dibujado a mano</td><td>Se conservan los archivos de la interfaz de upstream sin cambios y los datos se adaptan en la capa del host</td></tr>
<tr><td rowspan="2">Optimizado</td><td>Restaurar las animaciones y la barra de desplazamiento a los valores predeterminados de upstream</td><td>El comportamiento de interacción coincide con la versión original</td></tr>
<tr><td>Convertir el plugin de dsh-context en un panel de contexto local para WorkBuddy / WorkBuddy Code</td><td>Se conserva la estructura de la interfaz de upstream y se sustituyen el host, la fuente de datos, la semántica de coste y las interacciones del sistema</td></tr>
<tr><td rowspan="3">Corregido</td><td>Corregir títulos de sesión anómalos, la fusión de todos los subagentes, la pérdida de rutas con barras invertidas y el truncamiento del número de solicitudes</td><td>El rango predeterminado se amplía a 365 días y 600 sesiones; los títulos y las rutas funcionan correctamente</td></tr>
<tr><td>Corregir que el cambio de modelo mostrara solo signos de interrogación, el panel de eventos estuviera vacío y las tarjetas de estadísticas mostraran ceros</td><td>Recuperar de los registros originales la inyección, los cambios, la duración y las estadísticas de herramientas</td></tr>
<tr><td>Corregir los detalles de pasos en blanco y la imposibilidad de volver al modo del gráfico de tendencias</td><td>Corregir el contrato seq y el interruptor predeterminado de la visión general</td></tr>
</table>
