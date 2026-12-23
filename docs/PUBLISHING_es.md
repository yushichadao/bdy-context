# Preparación para la publicación en GitHub

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Este documento es la única lista de comprobación antes de publicar y la fuente autorizada del hash del árbol de `upstream/`: los demás documentos remiten aquí cuando mencionan ese valor, para evitar discrepancias entre cifras. Dirección del repositorio: https://github.com/yushichadao/bdy-context ; licencia Apache-2.0. La identidad del upstream y las obligaciones de atribución están en [UPSTREAM_es.md](./UPSTREAM_es.md); las líneas rojas de cumplimiento están en [COMPLIANCE_es.md](../COMPLIANCE_es.md).


## Estado actual

| Elemento | Estado |
| --- | --- |
| Git | Repositorio local inicializado, con un historial continuo de commits; el remoto es origin / https://github.com/yushichadao/bdy-context.git |
| Rama | Localmente se usa main; para publicar, `git push -u origin main` |
| Versión | La única fuente es el campo `version` de `package.json`; la insignia de la interfaz y los documentos derivan de él y no se fija ninguna cifra en el texto |
| Alcance de soporte | Windows + WorkBuddy / WorkBuddy Code; no se afirma compatibilidad multiplataforma |
| Datos de sesión | `app/data/` solo sigue el archivo `sessions.js`, carcasa vacía de ejecución; no hay live-index, credits ni details |
| Productos de compilación | `dist/web/assets/` no se versiona y se genera con `npm run build`; el Release portable debe incluir el bundle actual |
| Runtimes incluidos | `bin/runtime/node.exe` y `NODE-LICENSE`, además del runtime reducido de Python en `bin/runtime/python/`, están versionados en el repositorio y también se incluyen en el Release |
| Instantánea del upstream | 217 archivos fuente (incluidos los archivos de interacción de la línea de tiempo con actualizaciones controladas) y además `LICENSE`; hash del árbol más abajo |
| Mantenimiento activo | Implementado con tarea programada de Windows; el código está terminado; el registro real depende de los permisos del usuario y no se garantiza residencia absoluta en cualquier equipo |

El hash del árbol de `upstream/` en este repositorio se calcula como «ruta relativa + contenido del archivo»: `b4c651d49ba4843256549ebb8faba615c19c9eba5c8c44f5e04dee850643b1e2`. Esta instantánea se compone del código fuente del proyecto dsh-context y los archivos de interacción de la línea de tiempo proceden de actualizaciones controladas posteriores (véase EDGE-CASES.md), por lo que no es byte a byte idéntica a ningún tag único del upstream; los tres directorios de instalación y el paquete portable deben coincidir entre sí. Comando de verificación:

```bash
python - <<'PY'
from pathlib import Path
import hashlib
root = Path('upstream')
files = sorted(
    [p for p in root.rglob('*') if p.is_file() and p.name != 'LICENSE'],
    key=lambda p: p.relative_to(root).as_posix(),
)
h = hashlib.sha256()
for p in files:
    h.update(p.relative_to(root).as_posix().encode('utf-8'))
    h.update(p.read_bytes())
print(len(files), h.hexdigest())
PY
```

La salida esperada es `217 b4c651d49ba4843256549ebb8faba615c19c9eba5c8c44f5e04dee850643b1e2`.

La versión del proyecto sigue siendo v0.99.0 y el paquete de skill es 0.99.0. Release v0.99.0 incluye ahora dos adjuntos: el paquete portable `bdy-context-v0.99.0.zip` (SHA-256 `0bb68d74635df3ca1182f640711b74fa2539f3e1c2ec5aeba931b745630292f4`) y el paquete de skill `bdy-context-skill-bootstrap-v0.99.0.zip` (SHA-256 `8bc74fe389de09bdd03df76af38a71999c188b2c3bc35c07ffcda925984abce2`). Ambas descargas aparecen en las dos páginas de destino, en los ocho README y en el cuerpo del Release; el hash esperado del instalador está sincronizado con el nuevo paquete portable. Los cambios sustanciales de 12.5 dentro del paquete están en `bin/lib/transcript.mjs` (base de créditos, último mensaje), `bin/lib/update-check.mjs` (doble fuente), `bin/lib/autostart.mjs` (codificación VBS), `bin/lib/browser-cookie.mjs` (ventana oculta), `bin/lib/live-credits.py` (nombres de proceso), `upstream/client/styles/stats.css` (interrogación 1px) y `bin/cli.mjs` (`--full` reconstrucción forzada). El mismo día también se corrigieron la asignación padre-hijo, responsables y estados de las tareas de equipo, la falsa carga con filtros vacíos, los títulos de sesión hija, la marca residual y los botones duplicados, y las tarjetas se ajustaron al contenido. El 23.12 se sincronizó con v0.99.0 del upstream, se adoptó WorkBuddy Code como nombre público y se añadió un número secuencial a los nombres temporales de writeAtomic para eliminar la carrera de rename; el paquete portable y el de skill son 0.99.0, con hashes sincronizados en páginas e instalador.


## Límites entre el repositorio y el Release

El repositorio público debe ser pequeño, limpio y reconstruible, pero incluir los runtimes necesarios para funcionar sin instalación:

- Se versionan el código fuente, la instantánea de `upstream/`, `shims/`, `app/`, `bin/`, `adapters/`, `docs/`, `dist/web/index.html` y el logo estático.
- Se versionan `bin/runtime/node.exe` y `bin/runtime/NODE-LICENSE`, además del runtime reducido de Python bajo `bin/runtime/python/` (`python.exe`, las DLL del núcleo, el cierre de la biblioteca estándar, la extensión pywin32, `python314._pth` y las licencias), de modo que el código descargado se pueda ejecutar directamente sin instalar Node ni Python.
- Se versionan cinco scripts por lotes de Windows: `打开看板.bat`, `停止看板.bat`, `开启保活.bat`, `关闭保活.bat` y `安装技能.bat`.
- No se versiona `node_modules/`.
- No se versionan `app/data/live-index.json`, `base-index.json`, `sessions.json`, `credits.json`, `details/` ni `*.tmp-*`.
- No se versionan `.bdy-server.json`, `.bdy-guard.pid`, `.bdy-guard.log`, `.bdy-stopped`, `.bdy-roots.json`, `session-roots.txt` ni `bin/keepalive.vbs`.
- No se versiona `dist/web/assets/`, pero se conservan `dist/web/index.html` y el logo estático.

El paquete portable de Release incluye, además del contenido del repositorio:

- `dist/web/assets/` precompilado, conservando solo el JS/CSS principal que referencia `index.html` y los paquetes de idioma de Shiki; no se dejan bundles antiguos de compilaciones previas.
- `app/data/` con datos ficticios vacíos; no debe incluir ninguna sesión ni instantánea de créditos reales de nadie.

Para reconstruir el frontend desde el código fuente:

```bash
npm install
npm run build
```

La compilación solo escribe en `dist/web/` y no modifica `upstream/`. Los cambios en el código fuente del frontend requieren una nueva compilación para que surtan efecto en el paquete portable.

## Comprobaciones antes de publicar

### Licencia y atribución

- [ ] El `LICENSE` de la raíz contiene el texto íntegro de Apache-2.0 y las líneas de copyright son `Copyright 2025 bowenliang123 (dsh-context)` y `Copyright 2026 yushichadao (bdy-context)`.
- [ ] `upstream/LICENSE` se conserva tal cual e incluye `Copyright 2025 bowenliang123`.
- [ ] [NOTICE_es.md](../NOTICE_es.md) enumera la procedencia del upstream y los cambios de la capa de adaptación.
- [ ] La tarjeta de información del plugin y la página de ajustes siguen mostrando la atribución al autor original y el enlace al repositorio upstream; los campos de presentación del frontmatter no se han modificado.
- [ ] Los textos usan de forma uniforme «portación del proyecto dsh-context», sin afirmar autorización ni respaldo oficial.
- [ ] No se usan términos superlativos de la ley publicitaria ni materiales artísticos de buddy de Tencent sin autorización.

### Versión y productos

- [ ] El número de versión solo se actualiza en `version` de `package.json`; el frontmatter de `SKILL.md` y la insignia de la interfaz coinciden con él; el texto de los documentos no fija una versión concreta y se sincroniza con la versión publicada del upstream.
- [ ] El JS/CSS referenciado por `dist/web/index.html` existe en el paquete portable, y los paquetes de idioma de Shiki importados dinámicamente por el bundle principal también están completos.
- [ ] `dist/web/assets/` del paquete portable solo conserva los productos actuales: se han eliminado los antiguos `index-*.js` / `index-*.css` fuera de la lista.
- [ ] El recuento de coincidencias de las transformaciones de `npm run build` es distinto de cero en todos los casos; no faltan elementos de la lista obligatoria y la compilación no produce errores.
- [ ] `bin/cli.mjs status` devuelve solo lectura, sin cambiar el mtime del archivo de índice; los comandos desconocidos producen un error y salen sin disparar la recolección.
- [ ] `bin/runtime/node.exe` y `bin/runtime/python/python.exe` están en el paquete, y este último puede importar `win32api` y `ssl` y ejecutar `live-credits.py` con salida UTF-8 en un entorno con PATH, PYTHONHOME y PYTHONPATH vacíos.
- [ ] El hash del árbol del upstream coincide con el de este documento.
- [ ] `git status --short` no muestra datos de sesiones, Tokens, Cookies, archivos tmp, `node_modules` ni configuración de directorios locales.

### Privacidad y límites

- [ ] No se incluye ningún contenido real de sesiones, detalle de créditos, Cookie, Token ni base de datos del navegador.
- [ ] [SECURITY_es.md](../SECURITY_es.md) y [COMPLIANCE_es.md](../COMPLIANCE_es.md) describen con honestidad las dos rutas automáticas de credenciales y sus interruptores de desactivación.
- [ ] El README indica claramente que los datos se procesan solo en el equipo y que la única petición saliente es la consulta de solo lectura del saldo.
- [ ] Si falla el registro de la tarea programada se imprime el motivo; no se afirma falsamente que esté activada ni se garantiza residencia absoluta en cualquier equipo.

### Coherencia de los documentos

- [ ] Se han eliminado las afirmaciones sobre entradas antiguas, la antigua altura de listas, los antiguos límites de publicación y «la interfaz upstream no se ha modificado en absoluto».
- [ ] Los documentos indican claramente que solo se admite Windows + WorkBuddy / WorkBuddy Code.
- [ ] Los documentos indican claramente que la primera ejecución debe recoger datos locales.
- [ ] Los diez documentos tienen todos sus enlaces relativos resueltos.

## Pasos para subir a remoto

```bash
git status --short
git add -A
git commit -m "docs: prepare repository for GitHub release"
git remote -v                 # 应看到 origin / yushichadao/bdy-context.git
git push -u origin main
```

Al crear el Release, comprime el directorio portable en un zip y súbelo; las notas de lanzamiento deben indicar claramente:

- Este proyecto es Apache-2.0; el upstream dsh-context es Apache-2.0 y su autor es bowenliang123.
- Los datos se procesan solo en el equipo; la única petición saliente es la consulta del saldo de créditos.
- La lectura automática de credenciales se puede desactivar con `WORKBUDDY_NO_AUTO_CREDENTIALS=1`.
- La primera apertura recoge las sesiones locales; el paquete publicado no incluye la instantánea de nadie.
- El mantenimiento activo depende del permiso de registro de la tarea programada de Windows; si falla, el panel se puede abrir manualmente.

## Mantenimiento posterior

Al actualizar el upstream, verifica primero la coincidencia de las transformaciones en tiempo de compilación según [UPSTREAM_es.md](./UPSTREAM_es.md) y después compara los productos página por página. Al recibir informes de seguridad o privacidad, sigue el procedimiento de [SECURITY_es.md](../SECURITY_es.md) y comprueba antes las líneas rojas funcionales de [COMPLIANCE_es.md](../COMPLIANCE_es.md).
