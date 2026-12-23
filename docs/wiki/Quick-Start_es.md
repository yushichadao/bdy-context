# Inicio rápido
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Descarga

El paquete portable no requiere instalación: la máquina de destino no necesita instalar Node, Python, npm ni node_modules por separado. Incluye Node 22 y Python 3.14 reducido, no lee el PATH del sistema ni escribe en el registro.

Descarga `bdy-context-v0.99.0.zip` desde https://github.com/yushichadao/bdy-context/releases/latest y descomprímelo en cualquier directorio. Dentro del paquete, `app/data/` solo contiene datos ficticios vacíos y no incluye el contenido de sesión de nadie.

## Abrir el panel

Dos formas:

1. Coloca el directorio en el directorio de skills de WorkBuddy / WorkBuddy Code y di «abrir el panel de contexto». La IA sigue `SKILL.md`.
2. En Windows, haz doble clic en `打开看板.bat`.

Comando equivalente; `SKILL_DIR` es el directorio raíz de la skill:

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
# 上下文看板已就绪：http://127.0.0.1:4178/
```

`open` recopila primero si no hay una instantánea local, luego inicia el servicio en segundo plano y abre el navegador; si ya hay una instantánea, la reutiliza y, mientras el servicio está en marcha, hace una actualización incremental según los cambios del transcript. Si el puerto está ocupado, elige automáticamente uno libre.

## Detener y mantener activo

- `stop`: detiene solo el servicio actual y conserva la tarea programada.
- `keepalive off`: elimina la tarea programada de Windows y detiene el servicio.
- El mantenimiento activo depende de los permisos del usuario actual; deja de funcionar si la política corporativa deshabilita `schtasks.exe` o `wscript.exe`, si el servicio del Programador de tareas está desactivado o si el usuario no ha iniciado sesión.

Para todos los comandos y la resolución de problemas, consulta `docs/OPERATIONS.md` en el repositorio.

Volver al [inicio de la Wiki](Home).
