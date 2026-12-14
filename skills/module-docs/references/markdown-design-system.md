# Sistema de Diseño Markdown para Documentación Técnica

Estándar visual inspirado en repositorios open-source de primer nivel (NestJS, Prisma, FastAPI). Combina jerarquía limpia, adaptabilidad Dark/Light mode y lectura progresiva sin saturar al lector.

---

## 1. Reglas de oro visuales

1. **Sin emojis ni adornos vacíos**: la jerarquía visual se logra con tipografía, tablas comparativas, diagramas con bordes claros, callouts nativos de GitHub y badges `flat-square`.
2. **Aire y escaneabilidad**: ningún bloque de texto debe pasar de 4-5 líneas seguidas sin un subtítulo, lista, tabla o diagrama.
3. **Contraste en Dark y Light Mode**:
   - En imágenes/banners SVG: usar `<picture>` con `prefers-color-scheme: dark` y `light`.
   - En Mermaid: usar `%%{init: {"theme": "base", ...}}%%` junto con `classDef` que definan explícitamente `fill`, `stroke` y `color` de alto contraste, para que el texto nunca se pierda al cambiar el tema del visor.
4. **Regla estricta de `<details>` en GitHub Markdown**:
   - Dejar **siempre una línea completamente en blanco** después de `</summary>` y antes de `</details>`; de lo contrario, tablas, listas y bloques de código internos no se renderizan.

---

## 2. Bloques reutilizables

### A. Cabecera Hero de Módulo (Centrada con navegación)
```markdown
<div align="center">

# Módulo: Nombre del Módulo

Descripción directa de 1-2 líneas sobre el problema que resuelve.

![Estado](https://img.shields.io/badge/Estado-Estable-15803d?style=flat-square)
![Clientes](https://img.shields.io/badge/Clientes-Web%20%7C%20Mobile-1d4ed8?style=flat-square)
![Persistencia](https://img.shields.io/badge/Borrado-Tombstone-4c1d95?style=flat-square)

[Arquitectura](#1-qué-hace-y-cómo-encaja-en-el-sistema) ·
[Reglas](#2-reglas-de-negocio-e-invariantes) ·
[Flujos](#3-flujos-principales-y-escenarios-de-fallo) ·
[Endpoints](#5-endpoints-contratos-http) ·
[Casos Borde](#6-casos-borde-y-notas-de-mantenimiento)

</div>
```

### B. Grilla Bento de 2 Columnas (HTML Table)
Útil para contrastar de un vistazo *"Qué garantiza"* vs *"Dependencias"* o *"Antes"* vs *"Después"*:

```html
<table>
<tr>
<td width="50%" valign="top">

**Qué garantiza este módulo**
- Invariante 1
- Invariante 2

</td>
<td width="50%" valign="top">

**Dependencias y consumidores**
- Consume: `PrismaService`, `RedisService`
- Consumido por: `RentalsModule`, `OperationsModule`

</td>
</tr>
</table>
```

### C. Plantilla Mermaid con `theme: base` y `classDef`
Usar siempre la directiva `init` en la primera línea del bloque `mermaid` y clases reutilizables (`:::clase`) en lugar de estilos repetidos por nodo:

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "lineColor": "#64748b",
    "clusterBkg": "#f8fafc",
    "clusterBorder": "#cbd5e1",
    "titleColor": "#0f172a",
    "fontFamily": "ui-sans-serif, system-ui, sans-serif",
    "fontSize": "13px"
  }
}}%%
flowchart LR
    A["Entrada HTTP"]:::client --> B{"Validación / Guard"}:::guard
    B -- "OK" --> C["Regla de Dominio"]:::domain
    B -- "Inválido" --> E["400 / 403 Error"]:::error
    C --> D[("PostgreSQL")]:::db

    classDef client fill:#eff6ff,stroke:#3b82f6,stroke-width:2px,color:#1e3a8a;
    classDef guard fill:#f0fdf4,stroke:#22c55e,stroke-width:2px,color:#14532d;
    classDef domain fill:#fefce8,stroke:#eab308,stroke-width:2px,color:#713f12;
    classDef async fill:#fffbeb,stroke:#f59e0b,stroke-width:2px,color:#78350f;
    classDef error fill:#fef2f2,stroke:#ef4444,stroke-width:2px,color:#7f1d1d;
    classDef db fill:#f5f3ff,stroke:#8b5cf6,stroke-width:2px,color:#4c1d95;
```

### D. Acordeón `<details>` para Contratos HTTP extensos
Mostrar siempre una tabla resumen arriba y encapsular payloads largos de cada endpoint dentro de `<details>` cuando el módulo tenga 4 o más endpoints:

```markdown
<details>
<summary><b><code>POST /v1/recurso</code> — Crear registro (ver payload, DTO y errores)</b></summary>

**Permiso:** `PERMISSIONS.RECURSO_CREATE` · **Clientes:** `web`

```json
{
  "name": "Ejemplo"
}
```

| Código | Motivo |
| :--- | :--- |
| `201` | Creado correctamente (`{ id }`) |
| `409` | Ya existe un registro activo con ese valor |

</details>
```

### E. Callouts GFM con Criterio
- `> [!NOTE]` contexto breve útil para entender el módulo.
- `> [!TIP]` atajo o comando frecuente para probar rápido.
- `> [!IMPORTANT]` regla crítica de negocio o invariante que nunca debe romperse.
- `> [!WARNING]` trampa conocida (concurrencia, locks, timeouts).
- Máximo 1 callout por sección; nunca colocar dos seguidos.

### F. Preparado para impresión (PDF Carta con `md-to-pdf`)
- Usar `<picture>` con variante `light`: el exportador la elige para papel blanco.
- Mantener los diagramas Mermaid de tamaño moderado (máximo ~12 nodos por diagrama); si crece, dividirlo en dos.
- Evitar comentarios largos dentro de bloques `text`: en hoja Carta se cortan en dos líneas.
- Salto de hoja explícito: `<div class="page-break"></div>` (invisible en GitHub, efectivo en PDF).
- Los `<details>` se imprimen abiertos; el `<summary>` debe funcionar como subtítulo.
