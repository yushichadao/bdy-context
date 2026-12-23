# Guía de contribución

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Se agradecen los informes de problemas, las correcciones de documentación y las mejoras de código. Al participar en este proyecto aceptas que tus contribuciones se ofrecen bajo Apache License 2.0. Antes de enviar, lee los límites de cumplimiento en [COMPLIANCE_es.md](./COMPLIANCE_es.md) y las comprobaciones de publicación en [PUBLISHING_es.md](./docs/PUBLISHING_es.md).

## Líneas rojas de desarrollo

- No edites directamente ningún archivo bajo `upstream/`. La instantánea de upstream se conserva tal cual según Apache-2.0 y forma parte de las obligaciones de atribución y licencia. Para cambiar el comportamiento o los textos de la interfaz, usa las transformaciones en tiempo de compilación de `vite.config.mjs`, los sustitutos mínimos en `shims/` o la capa de adaptación del host en `app/`, y actualiza también [DIFFERENCES_es.md](./docs/DIFFERENCES_es.md).
- No reescribas la licencia de upstream ni la atribución en [NOTICE_es.md](./NOTICE_es.md), ni presentes la obra original de bowenliang123 como creación de este proyecto.
- Antes de añadir acceso a datos, revisa las líneas rojas negativas de [COMPLIANCE_es.md](./COMPLIANCE_es.md): no acceder a datos de otras personas, no eludir licencias, no filtrar información privada, sin telemetría encubierta.
- Antes de portar un plugin de terceros, revisa la lista de veto absoluto del documento de cumplimiento y conserva su licencia y atribución. Las licencias fuertemente contagiosas requieren evaluación y aislamiento por separado.
- Redacta los textos según la identidad real de WorkBuddy / WorkBuddy Code; no uses términos superlativos propios de la ley publicitaria ni reproduzcas la publicidad distorsionada de upstream.
- No ejecutes la recolección dentro de las sesiones de IA. La recolección es responsabilidad de la CLI y del guardián; evita colgar el procesamiento de sesiones locales del árbol de procesos de la sesión.

## Desarrollo local

```bash
npm install                # solo cuando necesites reconstruir el frontend
npm run build              # compilación Vite; el resultado se escribe en dist/web/
node bin/cli.mjs collect --days 365 --limit 600
node bin/cli.mjs serve --port 4178
```

`bin/runtime/node.exe` es el runtime de Node 22 incluido en el paquete; para desarrollar también puedes usar el Node 22 del sistema o una versión superior. El funcionamiento diario del paquete portable no necesita `node_modules`; los resultados de compilación en `dist/web/assets/` no se incluyen en el control de versiones: se generan durante la compilación y se incluyen en el Release.

Los cambios relacionados con los directorios raíz de sesión se concentran en `bin/lib/transcript.mjs`: el directorio de configuración del producto, el workspace de configuración, el cwd de la base de datos de sesiones, la memoria histórica local y la configuración explícita del usuario comparten un único conjunto de normalización y deduplicación, con una salida síncrona para el watcher y una salida asíncrona para la recolección. No dividas la lógica de los directorios raíz en varios archivos con una implementación duplicada en cada uno.

## Comprobaciones antes de enviar

- [ ] No se ha modificado `upstream/`, salvo los archivos exceptuados de la portación controlada; el hash del árbol en [PUBLISHING_es.md](./docs/PUBLISHING_es.md) sigue coincidiendo (actualmente 217 archivos).
- [ ] Las transformaciones en tiempo de compilación añadidas o modificadas tienen comentarios que explican su propósito y se manifiestan explícitamente cuando cambia la estructura de upstream, en lugar de fallar silenciosamente.
- [ ] El número de versión solo se cambia en `version` de `package.json`; la insignia de la interfaz, los documentos y el Release derivan de ahí, sin escribir versiones concretas a mano en el texto.
- [ ] No se han añadido al control de versiones sesiones reales, detalles de créditos, Cookies, Tokens, archivos tmp ni `node_modules`.
- [ ] Los cambios que afectan al comportamiento visible para el usuario se reflejan también en README, en los textos de las tres entradas de SKILL y en docs; no se toca la información de presentación del frontmatter.
- [ ] Los cambios relacionados con seguridad o límites de datos se reflejan también en [SECURITY_es.md](./SECURITY_es.md) y [COMPLIANCE_es.md](./COMPLIANCE_es.md).
- [ ] Los cambios en el frontend se han recompilado y el bundle referenciado por `dist/web/index.html` existe en el paquete portable.
- [ ] Todos los enlaces relativos de los documentos se resuelven y se han eliminado las referencias a entradas antiguas, a la antigua altura de listas y a los antiguos límites de publicación.

## Reparto de la documentación

| Documento | Qué contiene |
| --- | --- |
| [README_es.md](./README_es.md) | Portada y navegación; no repite detalles de funcionamiento |
| [PROJECT_es.md](./docs/PROJECT_es.md) | Posicionamiento, identidad, capacidades, límites y visión general de la licencia |
| [OPERATIONS_es.md](./docs/OPERATIONS_es.md) | Única fuente autorizada para inicio, mantenimiento activo, detención, resolución de problemas, recolección, credenciales y apertura del sistema |
| [DIFFERENCES_es.md](./docs/DIFFERENCES_es.md) | Diferencias punto por punto respecto a la versión original |
| [EDGE-CASES_es.md](./docs/EDGE-CASES_es.md) | Tabla general de casos límite y elementos no prometidos |
| [UPSTREAM_es.md](./docs/UPSTREAM_es.md) | Identidad de upstream, obligaciones de licencia y proceso de actualización |
| [PUBLISHING_es.md](./docs/PUBLISHING_es.md) | Única fuente autorizada para la lista de publicación, el hash del árbol y los límites del repositorio |
| [SECURITY_es.md](./SECURITY_es.md) / [COMPLIANCE_es.md](./COMPLIANCE_es.md) | Seguridad, privacidad y líneas rojas de cumplimiento |
