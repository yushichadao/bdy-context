# Descripción del proyecto

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Este documento explica el posicionamiento, la identidad, las capacidades principales, los límites y la visión general de la licencia de bdy-context. El mecanismo de funcionamiento está en [OPERATIONS_es.md](./OPERATIONS_es.md), las diferencias respecto a la versión original en [DIFFERENCES_es.md](./DIFFERENCES_es.md), la información del upstream en [UPSTREAM_es.md](./UPSTREAM_es.md) y los límites de cumplimiento en [COMPLIANCE_es.md](../COMPLIANCE_es.md).


## 2026-12-05 Actualización de estado

La posición, los límites de capacidad y la atribución de licencia descritos aquí no cambian. Los cambios del 12.5 solo corrigen implementaciones dentro de capacidades existentes: los créditos de CodeBuddy suman todo `rawUsage.credit` con `original_credit` de la cuota gratuita registrado como 0, simétrico con la lectura directa de `session_usage.credit_json` de WorkBuddy; la comprobación de actualizaciones añade una fuente propia; los cinco `.bat` requieren administrador y el script de keepalive usa UTF-16LE. La versión sigue siendo 0.90.1 y el paquete de skill es 0.90.5. Ver [DIFFERENCES.md](./DIFFERENCES_es.md) y [EDGE-CASES.md](./EDGE-CASES_es.md).

## Identidad

| Elemento | Contenido |
| --- | --- |
| Nombre de producto | Panel de Contexto; la interfaz muestra la traducción correspondiente en ocho idiomas |
| Nombre en clave | bdy-context, se conserva en inglés en cualquier idioma y se usa como nombre de la skill, del directorio y del comando |
| Versión | Según `package.json`, sincronizada con los lanzamientos del upstream dsh-context |
| Mantenedor | yushichadao |
| Repositorio | https://github.com/yushichadao/bdy-context |
| Licencia | Apache License 2.0, Copyright 2026 yushichadao |
| Upstream | Proyecto dsh-context de bowenliang123, Apache-2.0 |
| Alcance de soporte | WorkBuddy / CodeBuddy en el escritorio de Windows |

Este proyecto es un panel de contexto local que funciona de forma independiente y lee directamente los archivos de sesión que WorkBuddy / CodeBuddy generan en el equipo. El paquete portable incluye los componentes de ejecución necesarios: se puede abrir nada más descomprimirlo, sin instalar por separado un entorno de desarrollo.

La interfaz proviene del proyecto de código abierto dsh-context; el origen y la atribución están en [UPSTREAM_es.md](./UPSTREAM_es.md).

## Capacidades principales

Insights de contexto: estadísticas, gráfico anular de Token, barra apilada del contexto actual, tendencias, explorador, eventos, actividad de archivos, ejecución de comandos, flota e insights.

Adaptación de datos: por defecto se recogen los últimos 365 días y un máximo de 600 sesiones. Las solicitudes de los subagentes se integran en la sesión padre y la vista de flota conserva todos los mensajes. Los directorios raíz del escaneo siguen la configuración del producto y la base de datos de sesiones, sin depender de que la IA adivine directorios ni de buscar en todo el disco.

Criterio de créditos: el consumo histórico se atribuye por solicitud a los registros de la base de datos local; el saldo se consulta en la interfaz oficial de solo lectura y se verifica la identidad con el consumo local, vinculándolo a la cuenta y no al ID de la máquina; si no se puede obtener, se muestra como no disponible y no se inventan cifras.

Localidad: las sesiones, los archivos, los comandos y las credenciales se procesan solo en el equipo y no salen de él. La única petición saliente es la consulta del saldo.

Portable sin instalación: el paquete de Release incluye los runtimes de Node 22 y Python 3.14 reducido, el recolector, el asistente de créditos y el panel precompilado; el repositorio de código fuente permite reconstruir el frontend con npm.

Operaciones: `open` recoge los datos, inicia el servicio y abre el navegador con un solo comando; `stop` detiene el servicio; `keepalive` gestiona el mantenimiento activo mediante tarea programada de Windows. Los comandos y la resolución de problemas están en [OPERATIONS_es.md](./OPERATIONS_es.md).

## Límites de uso

El panel está pensado para WorkBuddy / CodeBuddy en el escritorio de Windows. La primera apertura requiere leer las sesiones locales; la consulta del saldo está desactivada por defecto y solo accede a la interfaz oficial de solo lectura una vez activada. El mantenimiento activo mediante tarea programada depende de los permisos del usuario actual; si el registro falla, la interfaz muestra un aviso.

Más casos límite y sus causas en [EDGE-CASES_es.md](./EDGE-CASES_es.md).

## Estructura de directorios

| Ruta | Función |
| --- | --- |
| `upstream/` | Instantánea del código fuente del proyecto dsh-context, conservada tal cual y sin editar directamente; hash del árbol en [PUBLISHING_es.md](./PUBLISHING_es.md) |
| `shims/` | Sustitutos mínimos de las dependencias privadas del upstream y asignación de formas de datos |
| `app/` | Contenedor host, inyección de datos, respuestas de API dentro de la página y variables de diseño |
| `adapters/` | Skills y comandos nativos de WorkBuddy / CodeBuddy; `install` copia desde aquí SKILL.md y los archivos de comandos |
| `commands/` | Plantillas de comandos de origen, con contenido distinto de `adapters/codebuddy/commands/`; la instalación real usa lo que hay en adapters |
| `bin/` | Recolector, CLI, guardián y apertura del sistema; `bin/runtime/` contiene los runtimes de Node y Python incluidos |
| `dist/web/` | Entrada estática; el bundle se genera en la compilación y se incluye en el Release |
| `public/` | Recursos gráficos del logo estático |
| `docs/` | Documentación del proyecto, diferencias, límites, operaciones, upstream y publicación |
| `landing.html` | Página de presentación independiente, autocontenida en un solo archivo |
| `*.bat` | Apertura, detención, mantenimiento activo e instalación con un clic en Windows |
| `session-roots.example.txt` | Ejemplo de configuración explícita de directorios de sesión |
| `LICENSE` / `NOTICE.md` | Licencia del proyecto, atribución al upstream y declaración de cambios |

## Licencia y componentes de terceros

- Este proyecto: Apache License 2.0; texto íntegro en `LICENSE` en la raíz.
- Upstream dsh-context: Apache License 2.0, Copyright 2025 bowenliang123; texto íntegro en `upstream/LICENSE`. La atribución y la declaración de cambios están en [NOTICE_es.md](../NOTICE_es.md).
- Runtime de Node.js 22: `bin/runtime/node.exe` se incluye en el repositorio y en el Release; licencia en `bin/runtime/NODE-LICENSE`.
- Runtime reducido de Python 3.14: `bin/runtime/python/` se incluye en el repositorio y en el Release; solo contiene la biblioteca estándar y la extensión pywin32 que usa el asistente de créditos; licencias en `LICENSE.txt` y `site-packages/win32/License.txt` dentro de ese directorio.
- Dependencias de compilación: React, Vite, Tailwind CSS, Shiki, etc., solo se necesitan al modificar el frontend y recompilar; `node_modules` no se distribuye con el paquete portable.
- Recursos de iconos: las marcas de WorkBuddy / CodeBuddy / Tencent Cloud son materiales para visualización local; la chica ballena del upstream se conserva con la obra upstream y no es una marca propia de este proyecto. Las restricciones de imagen y textos están en [COMPLIANCE_es.md](../COMPLIANCE_es.md).
