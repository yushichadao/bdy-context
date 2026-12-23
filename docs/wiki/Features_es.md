# Capacidades del panel
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

| Tarjeta | Pregunta que responde |
| --- | --- |
| Estadísticas de contexto / Estadísticas de Token | Cuánto contexto consumió una sesión y cuánto ocupan el prompt del sistema, las definiciones de herramientas, los mensajes del usuario, el contenido inyectado, las respuestas del asistente y los resultados de herramientas. |
| Contexto actual | Qué hay ahora mismo en la ventana del modelo; la barra apilada muestra la ocupación de cada elemento respecto a la ventana completa. |
| Línea de tiempo del contexto | Cuánto creció la ventana en cada solicitud y en qué paso ocurrieron la compactación, el podado, la inyección de skills y los cambios de modelo. |
| Explorador de contexto | Cuál es el texto original de cualquier paso, y si los parámetros de herramientas, los resultados de herramientas y las respuestas del asistente se pueden expandir y verificar. |
| Eventos / Actividad de archivos / Ejecución de comandos | Qué archivos leyó o escribió el Agent, qué comandos ejecutó y cuáles fueron los resultados. |
| Flota e insights | Cuál es la relación entre el Agent actual, su padre y los subagentes; cómo cambia el contexto cuando se ven varias sesiones juntas. |

## Detalles de lectura

- En el panel puedes alternar entre WorkBuddy, WorkBuddy Code o ver ambos combinados.
- Los títulos y las rutas de las sesiones provienen de los valores reales del transcript y las barras invertidas de Windows se conservan íntegramente.
- Los subagentes no se enumeran como sesiones independientes, pero se conservan por completo en la línea de tiempo, las estadísticas y la vista de flota.
- Las listas largas tienen 50 elementos por página; el área de la lista se fija según la altura de la ventana y se desplaza internamente, con el paginador pegado a la parte inferior de la tarjeta.
- Las marcas de tiempo se localizan según el idioma del navegador; la duración activa usa `H:MM:SS` sin límite y la inactividad superior a 30 minutos no se cuenta.
- La línea de tiempo admite zoom con la rueda del ratón y ajuste al ancho.

El origen de los detalles de la interfaz está en `docs/DIFFERENCES.md` del repositorio.

Volver al [inicio de la Wiki](Home).
