---
name: md-to-pdf
description: >-
  Convierte cualquier Markdown (.md) en un PDF editorial limpio tamaño Carta (Letter) con
  márgenes normales (25 mm), renderizando diagramas Mermaid en SVG offline, callouts GFM,
  grillas Bento, acordeones desplegados y opcionalmente una vista HTML interactiva para compartir.
---

# md-to-pdf (Exportación Carta y Vista Limpia)

Flujo: `.md` (única fuente de verdad) -> render HTML en memoria con Mermaid local -> PDF Carta con paginación limpia -> limpieza automática de temporales. El `.md` nunca se modifica.

## Cuándo usar
- Cuando el usuario pida *"pasar a PDF"*, *"exportar documentación"*, *"compartir en PDF"* o *"ver el markdown limpio"*.

## Ejecución
1. Si el usuario no indicó carpeta de salida, guardar en `Downloads` (o confirmar ruta).
2. Ubicar `build.mjs` desde el enlace activo (`~/.gemini/config/skills/md-to-pdf/build.mjs` o `~/.claude/skills/md-to-pdf/build.mjs`) y ejecutar:

```bash
node "$HOME/.gemini/config/skills/md-to-pdf/build.mjs" <ruta.md> --out "<carpeta>"
```

### Opciones útiles
- `--format Letter` (por defecto: hoja Carta con márgenes normales de `25mm`). Acepta `A4`.
- `--html`: genera además un archivo `.html` autocontenido estilo `markdownviewer.org` (con barra de tema Claro/Oscuro y botón Imprimir/PDF) útil para compartir por navegador.
- `--brand "Nombre Proyecto"`: agrega etiqueta de marca discreta en portada y cabecera.
- `--title "Título"`: sobrescribe el título extraído del primer `# H1`.

## Notas técnicas
- Para forzar un salto de hoja limpio en documentos extensos, el `.md` puede incluir `<div class="page-break"></div>` donde convenga.
- Requiere Chrome o Edge instalado; `mermaid` y `marked` corren 100% offline desde `node_modules/` propios de esta skill.
- Reportar la ruta exacta del PDF generado y verificar que existe.

## Visores recomendados (para revisar antes de exportar)
- **VS Code / Antigravity**: `bierner.markdown-preview-github-styles` + `yahyabatulu.vscode-markdown-alert` (`Ctrl+Shift+V`).
- **Chrome / Edge**: extensión *Markdown Viewer* (`simov`) con *Permitir acceso a URLs de archivo* activado.
