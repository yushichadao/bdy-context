# Desarrollo y publicación
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Reconstruir desde el código fuente

El repositorio sigue el código fuente, los runtimes de Node y Python integrados y los datos ficticios vacíos; no sigue los artefactos de compilación de `dist/web/assets/`, las instantáneas reales de `app/data/` ni los archivos de estado local.

```bash
npm install
npm run build
node bin/cli.mjs serve --port 4178
```

Tras modificar el código del frontend hay que recompilar para que los artefactos del paquete de Release surtan efecto. La compilación solo escribe en `dist/web/` y no modifica `upstream/`.

## Reescrituras en tiempo de compilación

El transform de Vite en tiempo de compilación conecta la interfaz de upstream con la implementación local, incluyendo los shims de API, los textos de créditos, el criterio del pie de página de Token, los avisos de actualización y la insignia de versión. El transform depende de coincidencias de cadenas o expresiones regulares en el código de upstream; tras una actualización de upstream hay que verificar una por una las coincidencias y no sobrescribir el paquete completo.

## Límites de upstream

`upstream/` es una instantánea del código fuente de dsh-context, conservada tal cual y sin editarla directamente. El valor autoritativo del hash del árbol y el comando de verificación se mantienen únicamente en `docs/PUBLISHING.md` del repositorio. El objeto de la adaptación es el proyecto en sí, no una instantánea completa de una versión concreta de upstream.

## Proceso de publicación

1. Confirmar que la versión está sincronizada con upstream; actualmente es 0.89.0.
2. Recompilar y comprobar que el bundle principal coincide con los tres directorios de instalación.
3. Generar el paquete portable sin `.git`, `node_modules` ni datos de sesión reales.
4. Crear o sobrescribir el archivo adjunto del GitHub Release con el mismo nombre y actualizar el SHA256.
5. El sitio web se compila desde el directorio `/docs` de la rama main y se actualiza automáticamente al modificar `docs/index.html`.

Los límites de publicación y la lista de comprobación están en `docs/PUBLISHING.md` del repositorio.

Volver al [inicio de la Wiki](Home).
