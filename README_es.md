# Panel de Contexto · bdy-context

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

[![Última versión](https://img.shields.io/github/v/release/yushichadao/bdy-context?label=version)](https://github.com/yushichadao/bdy-context/releases/latest)
[![GitHub stars](https://img.shields.io/github/stars/yushichadao/bdy-context?style=social)](https://github.com/yushichadao/bdy-context)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

[Ver la demostración de operación real](https://cub3d-editor.cn/bdy-context/#demo)

Panel de contexto local para WorkBuddy / CodeBuddy en el escritorio de Windows. Convierte las sesiones JSONL que ambas herramientas generan en tu equipo en un panel legible, respondiendo a tres preguntas: qué está llevando actualmente el Agent, de dónde provienen esos contenidos y cómo se están utilizando.

La interfaz está disponible en ocho idiomas: chino simplificado, inglés, japonés, español, francés, alemán, ruso y portugués. El análisis de las sesiones se realiza íntegramente en tu equipo, no se necesita una cuenta y el contenido de las sesiones nunca se sube a un servidor externo.


## 2026-12-05 Actualización

- Dos descargas: paquete portable `bdy-context-v0.90.1.zip` y paquete de skill `bdy-context-skill-bootstrap-v0.90.5.zip`, ambos en el inicio del repositorio, GitHub Pages y el sitio oficial. La versión del proyecto sigue siendo 0.90.1 y el paquete de skill es 0.90.5.
- Base de créditos: CodeBuddy ahora suma `rawUsage.credit` de todas las llamadas al modelo en cada turno y registra `original_credit` de la cuota gratuita como 0 según el detalle oficial; una sesión de 21,9 M de tokens pasa de 36,20 a 578,15, simétrica con WorkBuddy, que lee `session_usage.credit_json` directamente.
- La comprobación de actualizaciones añade una fuente propia y recurre a GitHub si no está disponible; los cinco `.bat` deben ejecutarse como administrador; el script de keepalive usa ahora UTF-16LE, así que las rutas chinas ya no fallan. Ver [TIMELINE](./docs/TIMELINE_es.md).

## Qué muestra el panel

| Tarjeta | Pregunta que responde |
| --- | --- |
| Estadísticas de contexto / Estadísticas de Token | Cuánto contexto consumió una sesión y cuánto ocupan el prompt del sistema, las definiciones de herramientas, los mensajes del usuario, el contenido inyectado, las respuestas del asistente y los resultados de herramientas. |
| Contexto actual | Qué hay ahora mismo en la ventana del modelo; la barra apilada muestra la ocupación de cada elemento respecto a la ventana completa. |
| Línea de tiempo del contexto | Cuánto creció la ventana en cada solicitud y en qué paso ocurrieron la compactación, el podado, la inyección de skills y los cambios de modelo. |
| Explorador de contexto | Cuál es el texto original de cualquier paso, y si los parámetros de herramientas, los resultados de herramientas y las respuestas del asistente se pueden expandir y verificar. |
| Eventos / Actividad de archivos / Ejecución de comandos | Qué archivos leyó o escribió el Agent, qué comandos ejecutó y cuáles fueron los resultados. |
| Flota e insights | Cuál es la relación entre el Agent actual, su padre y los subagentes; cómo cambia el contexto cuando se ven varias sesiones juntas. |

En el panel puedes alternar entre WorkBuddy, CodeBuddy o ver ambos combinados. Los títulos y las rutas de las sesiones provienen de los registros locales, y los subagentes se conservan íntegramente en la línea de tiempo, las estadísticas y la vista de flota.

El contexto actual prefiere el uso real registrado por WorkBuddy / CodeBuddy; en las sesiones nuevas de CodeBuddy, los tokens de skills se contabilizan en su propia categoría.

## Inicio rápido

El paquete portable funciona nada más descomprimirlo, sin necesidad de instalar Node, Python ni npm por separado. El paquete de lanzamiento contiene únicamente datos ficticios vacíos y no incluye el contenido de sesión de nadie.

[Descargar el paquete portable más reciente](https://github.com/yushichadao/bdy-context/releases/latest) (siempre apunta a la versión más reciente), o consulta la [página de Releases](https://github.com/yushichadao/bdy-context/releases) para ver el historial de versiones.

[Descargar el paquete de skill (v0.90.5)](https://github.com/yushichadao/bdy-context/releases/download/v0.90.1/bdy-context-skill-bootstrap-v0.90.5.zip) (para el mercado de skills o un directorio local de skills; el paquete portable se descarga y verifica en el primer uso).

1. Ábrelo con la IA: coloca el directorio en el directorio de skills de WorkBuddy / CodeBuddy y di «abrir el panel de contexto».
2. Ábrelo manualmente: en Windows, haz doble clic en `打开看板.bat`.
   > Permisos: los cinco archivos `.bat` deben ejecutarse como administrador. Los scripts detectan el privilegio y solicitan la elevación; confirme el aviso de UAC. Si se rechaza, fallan la instalación y la tarea programada, pero el panel puede abrirse manualmente desde la CLI.

Una vez iniciado el servicio, el navegador abre automáticamente la página local. La primera ejecución genera una instantánea de sesión en tu equipo; las ejecuciones posteriores la reutilizan. Si el puerto está ocupado, se elige automáticamente otro libre.

## Sesiones y créditos

Por defecto se leen los últimos 365 días y un máximo de 600 sesiones; el rango se puede ajustar al iniciar. El panel solo lee los transcripts locales y no modifica los archivos de sesión originales.

Los valores de prompt / output registrados en una sesión se muestran tal como están registrados; los componentes se reconstruyen con estimaciones locales. Ambas mediciones se indican por separado y nunca se mezclan.

Los créditos constan de dos partes: el consumo histórico, que proviene de la base de datos local y se atribuye por solicitud, y el saldo de la cuenta, que proviene de la interfaz oficial de solo lectura. Cuando no se puede obtener el saldo, la interfaz lo muestra como no disponible. Consulta [SECURITY_es.md](./SECURITY_es.md) para saber cómo desactivar la lectura automática de credenciales.

Los archivos y directorios de una sesión se pueden abrir con programas locales: los directorios con el Explorador de archivos, el texto y el código con el Bloc de notas, y los demás archivos con el programa predeterminado del sistema.

## Documentación

| Documento | Contenido |
| --- | --- |
| [PROJECT_es.md](./docs/PROJECT_es.md) | Posicionamiento, capacidades, límites y visión general de la licencia del proyecto |
| [OPERATIONS_es.md](./docs/OPERATIONS_es.md) | Inicio, mantenimiento activo, detención y resolución de problemas |
| [DIFFERENCES_es.md](./docs/DIFFERENCES_es.md) | Origen de la interfaz y notas de diseño |
| [EDGE-CASES_es.md](./docs/EDGE-CASES_es.md) | Casos límite |
| [UPSTREAM_es.md](./docs/UPSTREAM_es.md) | Proyecto upstream y atribución de licencia |
| [PUBLISHING_es.md](./docs/PUBLISHING_es.md) | Comprobaciones antes de publicar e información de versión |
| [SECURITY_es.md](./SECURITY_es.md) / [COMPLIANCE_es.md](./COMPLIANCE_es.md) / [CONTRIBUTING_es.md](./CONTRIBUTING_es.md) | Seguridad y privacidad, notas de cumplimiento y guía de contribución |
| [NOTICE_es.md](./NOTICE_es.md) | Atribución a upstream, notas de adaptación y licencias de terceros |
| [TIMELINE_es.md](./docs/TIMELINE_es.md) | Registro de actualizaciones: hitos importantes de más reciente a más antiguo |
| [DEVELOPMENT_es.md](./docs/DEVELOPMENT_es.md) | Notas de desarrollo: motivos de la adaptación, enfoque técnico y dificultades encontradas |

El nombre en clave del proyecto es bdy-context y su nombre de producto es Panel de Contexto (la interfaz muestra la traducción correspondiente en cada idioma). La interfaz proviene del proyecto de código abierto dsh-context, con copyright de bowenliang123; esta adaptación es mantenida por yushichadao y también está bajo la licencia Apache-2.0. El texto de la licencia se rige por el original en inglés [LICENSE](./LICENSE); la traducción al chino está en [LICENSE_zh.md](./LICENSE_zh.md) y, en caso de discrepancia, prevalece la versión en inglés. Las atribuciones y los componentes de terceros se enumeran en [NOTICE_es.md](./NOTICE_es.md).

Se agradecen los issues y pull requests: https://github.com/yushichadao/bdy-context
