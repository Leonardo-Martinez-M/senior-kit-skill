---
name: module-docs
description: >-
  Genera o actualiza la documentación de un módulo en un único README.md limpio, humano,
  con diseño visual tipo open-source top (Hero centrado, grillas Bento, acordeones details
  y Mermaid theme base con classDef) sin relleno ni emojis.
---

# Module Docs (Documentación Humana, Clara y Visual)

Documenta cualquier módulo en un **único archivo `src/modules/<modulo>/README.md`** (nunca crear `DOCS.md` ni carpetas paralelas).

## Principios de redacción y diseño
- **Aplicar el sistema visual oficial**: seguir siempre los componentes, grillas HTML, Mermaid `theme: base` + `classDef` y acordeones `<details>` definidos en [markdown-design-system.md](references/markdown-design-system.md).
- **Un solo flujo natural**: no partir el documento en "sección ejecutiva" vs "sección técnica". Escribir claro para que alguien nuevo entienda **qué problema resuelve y cómo funciona** en dos minutos, y alguien con experiencia encuentre rápido **reglas exactas, contratos y trampas del código**.
- **Cero relleno y cero muletillas de IA**: prohibido frases vacías (*"solución robusta de nivel enterprise"*, *"en este apartado exploraremos"*), prohibidos los emojis y prohibido inventar datos que no estén en el código.
- **Fidelidad 1:1 con el código**: cada endpoint, DTO, permiso, enum, tabla de Prisma y regla debe coincidir con los archivos reales leídos.
- **Rutas relativas limpias**: nunca escribir rutas absolutas de usuario local ni enlaces `file:///`.
- **Proporcional a la complejidad**:
  - Un catálogo CRUD simple usa 1 diagrama claro + grilla de reglas + contratos colapsables si son varios endpoints.
  - Un módulo complejo (`rentals`, `subscription`, `tasks`, `devices-provisioning`) incluye diagrama de estados/arquitectura + secuencias por flujo crítico (camino feliz + fallo/compensación).

## Estructura del `README.md`

1. **Cabecera Hero (`<div align="center">`)**: título, resumen en 2 líneas, badges `flat-square` (Estado, Clientes, Estrategia de borrado) y barra de navegación con anclas.
2. **Qué hace y cómo encaja en el sistema**: 1-2 párrafos directos + grilla Bento de 2 columnas (`<table>`) contrastando *"Qué garantiza"* vs *"Dependencias y consumidores"*.
3. **Reglas de negocio e invariantes**: tabla o lista directa de lo permitido, lo rechazado y un callout `> [!IMPORTANT]` si hay una regla crítica.
4. **Flujos principales y escenarios de fallo**: diagramas Mermaid con `%%{init: {"theme": "base", ...}}%%` y `classDef` mostrando camino feliz y fallos/compensaciones, con 3-4 líneas explicativas cada uno.
5. **Modelo de datos y decisiones técnicas**: tablas de `prisma/schema.prisma`, estrategia de borrado (`isActive` vs `deletedAt` Tombstone vs Hard Delete) e índices clave.
6. **Endpoints (Contratos HTTP)**: tabla resumen siempre visible + detalle individual de cada endpoint (en acordeones `<details>` limpios cuando haya 4 o más endpoints) con payload real, validaciones y códigos de error.
7. **Casos borde y notas de mantenimiento**: escenarios tramposos de concurrencia/idempotencia y comando exacto para correr pruebas (`pnpm test -- <modulo>`).

## Visualizar y compartir
- Escribir pensando en que el mismo `.md` se verá en GitHub, en el preview del IDE y en PDF Carta: nada de HTML que dependa de JavaScript ni de rutas absolutas.
- Si el documento es largo y se va a imprimir, insertar `<div class="page-break"></div>` antes de secciones grandes (por ejemplo, antes de los contratos HTTP).
- Si el usuario pide compartirlo, ofrecer exportarlo con la skill `md-to-pdf` (PDF Carta y, opcional, HTML autocontenido).
