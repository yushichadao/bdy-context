# Límites de cumplimiento y líneas rojas de adaptación

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Este documento es la restricción de máxima prioridad del proyecto. Ningún desarrollo de funciones, acceso a datos ni portación de plugins de terceros puede cruzar las líneas rojas que aquí se establecen. No infringir la ley es un requisito tanto del resultado como del proceso. La explicación de seguridad y privacidad para usuarios está en [SECURITY_es.md](./SECURITY_es.md); los acuerdos de contribución están en [CONTRIBUTING_es.md](./CONTRIBUTING_es.md).

## Líneas rojas funcionales

El plugin nunca debe:

- Acceder, robar ni transferir las cuentas, contraseñas, Cookies, Tokens o credenciales de otras personas.
- Crackear, activar ni eludir la autorización, el pago, el cifrado ni el control de riesgos de ningún software o plataforma.
- Acceder sin autorización a dispositivos, sistemas, redes o datos de otras personas.
- Rastrear o extraer masivamente datos privados de terceros, realizar inflación de tráfico a gran escala, aprovechar promociones de forma abusiva ni registrar cuentas en masa.
- Subir a servidores externos las sesiones, archivos, credenciales o datos privados locales.
- Insertar puertas traseras, troyanos, mineros, telemetría o residencia encubierta, hacerse pasar por componentes del sistema ni inducir a conceder permisos innecesarios.
- Modificar, dañar ni eliminar los archivos del sistema del usuario ni los datos de otros software.
- Leer sin informar al usuario datos de sitios web del navegador ajenos a este proyecto.

## Límites actuales de datos

bdy-context solo lee tres tipos de datos, todos en modo de solo lectura y ninguno sale del equipo:

1. Registros de sesión locales: archivos JSONL generados por WorkBuddy / WorkBuddy Code. Los directorios raíz se resuelven a partir de la configuración del producto, de la base de datos de sesiones y de los registros históricos locales; no se realiza una búsqueda en todo el disco.
2. Base de datos local de consumo histórico: la tabla `session_usage` de `~/.workbuddy/workbuddy.db`, de la que solo se toma el consumo de créditos.
3. Saldo de créditos: la interfaz oficial de workbuddy.cn; solo se consulta el saldo de la propia cuenta que ha iniciado sesión y no se realizan operaciones de escritura.

Las credenciales de créditos tienen dos rutas automáticas, que son implementaciones sensibles que el usuario debe conocer:

- Ruta de la aplicación de escritorio: el `bin/runtime/python/python.exe` incluido en el paquete ejecuta `bin/lib/live-credits.py`, que lee el access token de la cuenta actual de la memoria del proceso de WorkBuddy en ejecución en el equipo, solo para esta consulta. El token no se guarda en disco, no se escribe en registros, no se envía a ningún sitio ni se usa para otro fin. Solo si falta el runtime incluido se recurre a `bin/lib/live-credits.exe`, una ruta de respaldo que no proporciona identificación de cuenta.
- Ruta de la sesión del navegador: `bin/lib/browser-cookie.mjs` solo lee del navegador local la Cookie de inicio de sesión del dominio workbuddy.cn; acceso de solo lectura, sin reescritura y sin coincidencias con otros sitios.

Estas dos rutas leen los datos propios del usuario, en su equipo y de su cuenta ya iniciada. Omiten la interfaz habitual de credenciales y, por ser implementaciones sensibles, se ofrecen interruptores conservadores:

- `WORKBUDDY_NO_AUTO_CREDENTIALS=1` desactiva por completo el escaneo de la memoria del proceso y la lectura de Cookies del navegador.
- `WORKBUDDY_ACCESS_TOKEN` o `WORKBUDDY_COOKIE` permiten proporcionar credenciales manualmente.
- `WORKBUDDY_CREDITS_JSON` permite proporcionar directamente el detalle de créditos y omitir por completo la interfaz.
- Si no se pueden obtener datos, se muestra «saldo no disponible»; nunca se inventan cifras.

La prioridad de las credenciales, la verificación de identidad y las reglas de reutilización de instantáneas están en [OPERATIONS_es.md](./docs/OPERATIONS_es.md).

## Líneas rojas de adaptación

- Respetar la licencia Apache-2.0 del upstream dsh-context, conservar la atribución a bowenliang123 y el texto original de la licencia, y no modificar `upstream/` para eludir derechos de autor ni borrar atribuciones.
- No aplicar ingeniería inversa, crackear ni descompilar software comercial, ni eludir comprobaciones de licencia.
- No apropiarse de código ajeno. La portación de plugins de terceros debe revisar claramente su licencia; las licencias fuertemente contagiosas requieren evaluación y aislamiento por separado.
- No infringir los términos de servicio de las plataformas para hacer un uso abusivo a gran escala, ni explotar vulnerabilidades ni evadir el control de riesgos.
- No añadir comportamientos de red, carga, residencia o elevación de permisos sin que el usuario lo sepa. Todo nuevo acceso a datos debe pasar primero por las líneas rojas funcionales. El mantenimiento activo mediante tarea programada se registra explícitamente en `install` y `keepalive on`, y un fallo de registro debe imprimir el motivo.
- Redactar los textos según la identidad real de WorkBuddy / WorkBuddy Code; no usar términos superlativos como «el mejor», «el más fuerte», «el primero» ni «de primer nivel».

## Veto absoluto a la portación de plugins de terceros

Antes de portar plugins del ecosistema de DeepSeek Harness, revísalos. Si se cumple cualquiera de las siguientes condiciones, no se porta:

- Crackear, activar ni eludir pagos o licencias.
- Robar cuentas, robar credenciales ni recolectar y exportar Cookies.
- Rastreadores no autorizados ni extracción masiva de datos ajenos.
- Minería, puertas traseras, control remoto ni residencia encubierta.
- Evadir el control de riesgos de la plataforma, inflar tráfico ni aprovechar promociones de forma abusiva.
- Licencia desconocida, o licencia fuertemente contagiosa que no se pueda aislar.
- Necesitar que el usuario desactive el software de seguridad para funcionar.

Los plugins que superen la revisión deben cumplir además: los datos no salen del equipo, las credenciales solo se leen de la propia cuenta, funcionan listos para usar sin añadir cargas al usuario y conservan la atribución y la licencia del autor original.

## Imagen y textos

- Conservar la imagen de la chica ballena del upstream, sin sustituirla. Proviene del proyecto upstream Apache-2.0 y se mantiene junto con la atribución y la licencia originales del autor; no se declara como marca propia ni como imagen original de este proyecto. Es una decisión explícita del usuario para reducir adaptaciones sin sentido.
- Los derechos de autor y de marca de la imagen buddy de Tencent pertenecen a Tencent. Sin autorización por escrito no se puede copiar, calcar ni distribuir su material artístico. Este proyecto no usa la imagen buddy, solo la chica ballena original y las etiquetas de texto.
- Las tarjetas de información del plugin, la página de ajustes, el README y los textos del panel se redactan siempre según la identidad real de WorkBuddy / WorkBuddy Code, sin reproducir la publicidad distorsionada del upstream ni usar términos superlativos de la ley publicitaria. Los campos de presentación del frontmatter del plugin —`name`, `display_name`, `description`, `description_zh` y `description_en`— no se modifican en cambios ordinarios.

## Conclusión actual

El núcleo de bdy-context no cruza las líneas rojas funcionales: no accede a datos ajenos, no crackea, no elude pagos, no filtra información privada y no tiene puertas traseras ni telemetría. Los puntos sensibles se concentran en las dos rutas de lectura de credenciales, con los límites descritos y un interruptor conservador que permite desactivarlas con un solo paso. El proceso de adaptación respeta las líneas rojas anteriores, conserva la atribución al upstream y la licencia Apache-2.0.
