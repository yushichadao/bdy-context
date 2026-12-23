# Seguridad y privacidad
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Ámbito de lectura

El Panel de Contexto es un panel local: el análisis y la visualización ocurren en el equipo. Solo lee tres tipos de datos:

1. Los archivos de sesión JSONL que WorkBuddy / WorkBuddy Code generan en el equipo; solo lectura, sin modificar el contenido original.
2. El consumo de créditos en `~/.workbuddy/workbuddy.db`, de la tabla `session_usage`; apertura de solo lectura.
3. El saldo de la cuenta actual del usuario en la interfaz oficial de créditos de workbuddy.cn; consulta de solo lectura.

El contenido de las sesiones, las rutas de archivos, los registros de comandos, las cookies y los tokens no se suben a servidores externos ni se escriben fuera del proyecto. La única solicitud saliente es el tercer elemento.

## Implementaciones sensibles

La ruta automática de consulta del saldo lee el token de la cuenta ya iniciada en el equipo o la cookie del dominio workbuddy.cn, únicamente para esa consulta; no se guarda en disco, se escribe en registros ni se envía al exterior. Configura `WORKBUDDY_NO_AUTO_CREDENTIALS=1` para desactivar la ruta automática.

El servicio local solo escucha en la dirección de bucle invertido y no está abierto a la red externa. La entrada de apertura de archivos del sistema solo gestiona rutas locales en las que el usuario hace clic y no envía el contenido de esas rutas a ningún servidor.

## Medidas de refuerzo

- Cuando no uses el panel, ejecuta `node bin/cli.mjs stop`.
- Para desactivar por completo la supervisión residente, ejecuta `node bin/cli.mjs keepalive off`.
- Antes de compartir el directorio, comprueba que no haya datos de sesión reales en `app/data/`.
- Al compilar desde el código fuente, verifica que el hash del árbol de `upstream/` no se haya modificado; el valor autoritativo está en `docs/PUBLISHING.md` del repositorio.

## Informar de problemas de seguridad

Da prioridad al informe privado a través de https://github.com/yushichadao/bdy-context/security/advisories/new. Los Issues públicos solo son para cuestiones no sensibles; no pegues tokens, cookies, contenido de sesiones ni rutas locales reales.

Volver al [inicio de la Wiki](Home).
