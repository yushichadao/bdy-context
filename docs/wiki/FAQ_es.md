# Preguntas frecuentes
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## ¿Es esta una versión oficial de dsh-context?

No. Es una adaptación del proyecto dsh-context, mantenida por yushichadao. El número de versión se sincroniza con los lanzamientos de upstream, pero eso no implica respaldo de su parte. El copyright de upstream pertenece a bowenliang123 y se rige por Apache-2.0.

## ¿Qué sistemas son compatibles?

Solo se admite WorkBuddy / WorkBuddy Code en el escritorio de Windows. No se admiten macOS, Linux ni despliegues puramente en navegador.

## ¿Se suben los datos?

No. Las sesiones, los archivos, los comandos y las credenciales se procesan únicamente en el equipo. La única solicitud saliente es la consulta del saldo; el contenido de las sesiones, los tokens, las cookies y las rutas locales no se suben a servidores externos.

## ¿Por qué no se detectan algunos directorios de sesión?

Los directorios que se escanean se resuelven a partir de la configuración del producto y la base de sesiones, sin adivinar rutas ni buscar en todo el disco. Los directorios antiguos que ya se habían cambiado de ubicación antes de instalar la skill y de los que el producto no deja rastro no se pueden recuperar automáticamente: hay que añadirlos explícitamente en `session-roots.txt`. Ese archivo contiene rutas locales y está excluido mediante .gitignore.

## ¿Por qué los créditos aparecen como no disponibles?

Puede deberse a credenciales ilegibles, rechazo por parte de la interfaz, rechazo de una instantánea de otra cuenta o falta de conexión. El panel no inventa cifras. El motivo real está en el motivo de fallo y no se escribe genéricamente como «sesión no iniciada».

## ¿Cómo se actualiza?

Descarga el nuevo paquete portable desde https://github.com/yushichadao/bdy-context/releases/latest, descomprímelo y sustituye el anterior. El archivo `bin/lib/update-check.mjs` del repositorio comprueba releases/latest de este repositorio y la tarjeta de información del plugin muestra la insignia de actualización.

## ¿Por qué falta alguna función de upstream?

No se han adaptado capacidades que dependen de DeepSeek Harness, como los prefijos y sufijos del prompt del sistema, la incrementalidad del servidor o el panel de Contexto de la barra lateral derecha. Los límites completos están en `docs/EDGE-CASES.md` del repositorio.

Volver al [inicio de la Wiki](Home).
