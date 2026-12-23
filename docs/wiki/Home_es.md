# Wiki del Panel de Contexto
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

El Panel de Contexto es un panel de contexto local para WorkBuddy / WorkBuddy Code en el escritorio de Windows, adaptado del proyecto dsh-context de bowenliang123. El nombre comercial del producto es «Panel de Contexto» y la interfaz muestra las traducciones correspondientes en ocho idiomas: chino simplificado, English, 日本語, Español, Français, Deutsch, Русский y Português; el nombre en clave bdy-context es un identificador técnico que se mantiene en inglés en cualquier idioma y se usa como nombre de la skill, del directorio y de los comandos. La versión actual es v0.99.0 y el número de versión se sincroniza con los lanzamientos de dsh-context; este proyecto no es una versión oficial de dsh-context ni implica respaldo de upstream.

## Accesos rápidos

| Entrada | Dirección |
| --- | --- |
| Sitio web | https://cub3d-editor.cn/bdy-context/ |
| Repositorio | https://github.com/yushichadao/bdy-context |
| Descarga del paquete portable | https://github.com/yushichadao/bdy-context/releases/latest |
| Seguridad y privacidad | https://github.com/yushichadao/bdy-context/security |

## Navegación de la Wiki

- [Inicio rápido](https://github.com/yushichadao/bdy-context/wiki/Quick-Start): descarga, instalación, apertura del panel, detención y mantenimiento activo.
- [Capacidades del panel](https://github.com/yushichadao/bdy-context/wiki/Features): seis tipos de tarjetas, cambio de host y tratamiento de sesiones y subagentes.
- [Créditos y Token](https://github.com/yushichadao/bdy-context/wiki/Credits-and-Tokens): doble criterio de estimación local y uso real, origen del saldo e interruptor de desactivación.
- [Preguntas frecuentes](https://github.com/yushichadao/bdy-context/wiki/FAQ): compatibilidad, límites de datos, número de versión, actualizaciones y resolución de problemas.
- [Seguridad y privacidad](https://github.com/yushichadao/bdy-context/wiki/Security-and-Privacy): ámbito de lectura, implementaciones sensibles y canal de informes de vulnerabilidades.
- [Desarrollo y publicación](https://github.com/yushichadao/bdy-context/wiki/Development): compilación desde el código, restricciones de transform, Release y límites con upstream.
- [Enlaces relacionados](https://github.com/yushichadao/bdy-context/wiki/Links): sitio web, repositorio, Releases, proyecto upstream y licencias.

## Qué hace

Convierte las sesiones JSONL que ambas herramientas generan en el equipo en un panel legible y responde a tres preguntas: qué está llevando actualmente el Agent, de dónde provienen esos contenidos y cómo se están utilizando. El análisis, las estadísticas y la visualización ocurren íntegramente en el equipo; la única solicitud saliente es la lectura del saldo de la cuenta actual del usuario.
- El 23.12 la versión se sincronizó con v0.99.0 del upstream y WorkBuddy Code pasó a ser el nombre público; los números secuenciales en los nombres temporales de `writeAtomic` eliminaron la carrera rename ENOENT al escribir detalles en paralelo. Las claves técnicas fijas (carpetas, procesos, variables de entorno y rutas de registro) siguen siendo compatibles.

## Compatibilidad

Solo es compatible con WorkBuddy / WorkBuddy Code en el escritorio de Windows. No admite macOS, Linux ni despliegues puramente en navegador; un despliegue web tampoco puede abrir programas del sistema local.
