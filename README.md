<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/banner-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./assets/banner-light.svg">
  <img alt="Senior Skill Kit" src="./assets/banner-light.svg" width="100%">
</picture>

<br/>

![Agentes](https://img.shields.io/badge/Agentes-Antigravity%20%7C%20Claude%20Code-1d4ed8?style=flat-square)
![Skills](https://img.shields.io/badge/Skills-15%20modulares-15803d?style=flat-square)
![Comando](https://img.shields.io/badge/Entrada-%2Fsenior-b45309?style=flat-square)
![Plataformas](https://img.shields.io/badge/OS-Windows%20%7C%20macOS%20%7C%20Linux-4c1d95?style=flat-square)

<p>
  <a href="#1-arquitectura-multi-agente-y-multi-pc">Arquitectura</a> ·
  <a href="#2-flujo-maestro-con-senior-y-modo-duda-abierta">Flujo /senior</a> ·
  <a href="#3-criterio-técnico-escalera-y-patrones">Criterio y Patrones</a> ·
  <a href="#4-catálogo-de-las-15-skills-por-fase">15 Skills</a> ·
  <a href="#5-plugins-mcps-y-visor-markdown-pdf">Plugins y Visor PDF</a> ·
  <a href="#6-convivencia-con-repositorios-del-equipo">Precedencia</a> ·
  <a href="#7-instalación-sincronización-multi-pc-y-extensión">Setup Multi-PC</a> ·
  <a href="#8-referencias-open-source">Referencias</a>
</p>

</div>

---

<table>
<tr>
<td width="50%" valign="top">

**Qué resuelve este kit**
- Unifica el criterio de **Antigravity** y **Claude Code** desde una sola fuente portable.
- Vive fuera de los repositorios de trabajo para mantener intacto su `git status`.
- Enseña arquitectura, depuración de causa raíz y Git atómico sin relleno ni muletillas de IA.

</td>
<td width="50%" valign="top">

**Garantías automáticas en cada tarea**
- Lee el código real y pregunta antes de inventar requisitos (con pausa para resolver dudas).
- Recorre la *Escalera del Programador Flojo* antes de escribir código nuevo.
- Entrega nota de cambios para **Frontend** si altera contratos + guía de **commits/PR**.

</td>
</tr>
</table>

---

<a id="1-arquitectura-multi-agente-y-multi-pc"></a>
## 1. Arquitectura Multi-Agente y Multi-PC

En lugar de duplicar configuraciones dentro de cada proyecto, este kit se enlaza una sola vez a nivel global de tu usuario mediante **Directory Junctions** en Windows (sin requerir permisos de administrador) o **Symlinks** en macOS y Linux. Cualquier cambio editado localmente o bajado con `git pull` queda activo al instante en ambos agentes.

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "lineColor": "#64748b",
    "clusterBkg": "#f8fafc",
    "clusterBorder": "#cbd5e1",
    "titleColor": "#0f172a",
    "fontSize": "13px"
  }
}}%%
flowchart LR
    subgraph Cloud["1. Origen Portable"]
        GH["GitHub Privado\nsenior-skill-kit"]:::client
    end

    subgraph Local["2. Copia Local"]
        KIT["rules/CORE-SENIOR.md\nskills/* (15)\ncommands/senior.md"]:::domain
        SYNC["sync.ps1 / sync.sh\n(Backup + Enlace)"]:::async
    end

    subgraph Agentes["3. Destinos Globales del Usuario"]
        AGY["Antigravity\n~/.gemini/GEMINI.md\n~/.gemini/config/GEMINI.md\n~/.gemini/config/skills/*"]:::guard
        CC["Claude Code\n~/.claude/CLAUDE.md\n~/.claude/skills/*\n~/.claude/commands/senior.md"]:::db
    end

    GH -- "git clone / git pull" --> KIT
    KIT --> SYNC
    SYNC -- "Copia reglas + 15 Junctions" --> AGY
    SYNC -- "Copia reglas + 15 Junctions + /senior" --> CC

    classDef client fill:#eff6ff,stroke:#3b82f6,stroke-width:2px,color:#1e3a8a;
    classDef domain fill:#fefce8,stroke:#eab308,stroke-width:2px,color:#713f12;
    classDef async fill:#fffbeb,stroke:#f59e0b,stroke-width:2px,color:#78350f;
    classDef guard fill:#f0fdf4,stroke:#22c55e,stroke-width:2px,color:#14532d;
    classDef db fill:#f5f3ff,stroke:#8b5cf6,stroke-width:2px,color:#4c1d95;
```

### Qué ejecuta exactamente `sync.ps1` / `sync.sh`

| Paso | Qué hace | Comportamiento seguro |
| :---: | :--- | :--- |
| **1** | **Respaldo de reglas previas** | Si `CLAUDE.md` o `GEMINI.md` ya existen con contenido distinto, crea `.bak.<timestamp>` antes de sobrescribir. |
| **2** | **Sincroniza reglas globales** | Copia `rules/CORE-SENIOR.md` a `~/.claude/CLAUDE.md`, `~/.gemini/GEMINI.md` y `~/.gemini/config/GEMINI.md`. |
| **3** | **Limpia obsoletas globales** | Si detecta skills viejas redundantes (`documentation`, `reglas-y-estructura-de-modulos`) en `~/.gemini/config/skills/`, las mueve a `_backup_skills_<timestamp>`. |
| **4** | **Enlaza las 15 skills** | Crea Junction/Symlink para cada carpeta de `skills/` en Antigravity y Claude Code e instala `node_modules` si la skill trae `package.json` (`md-to-pdf`). |
| **5** | **Instala `/senior` en Claude Code** | Copia `commands/senior.md` hacia `~/.claude/commands/senior.md`. |

<details>
<summary><b>Ver estructura completa de carpetas y archivos del repositorio</b></summary>

```text
senior-skill-kit/
├── .gitignore
├── README.md
├── sync.ps1                                     # Instalador Windows (PowerShell 5.1+)
├── sync.sh                                      # Instalador macOS / Linux / WSL
├── assets/
│   ├── banner-dark.svg                          # Banner vectorial para tema oscuro
│   └── banner-light.svg                         # Banner vectorial para tema claro
├── commands/
│   └── senior.md                                # Slash command nativo /senior para Claude Code
├── rules/
│   └── CORE-SENIOR.md                           # Reglas globales compartidas
└── skills/
    ├── senior/                                  # Orquestador maestro (/senior)
    ├── senior-architect/                        # Diseño previo, dudas técnicas y patrones
    │   └── references/patterns-playbook.md
    ├── systematic-debug/                        # Depuración de causa raíz (Red -> Green)
    ├── module-create/                           # Creación limpia NestJS + Prisma
    │   └── references/nest-prisma-standards.md
    ├── module-refactor/                         # Refactorización gradual (Boy Scout Rule)
    ├── db-migration/                            # Migraciones Prisma/SQL con 2 altos de aprobación
    ├── audit-module/                            # Auditoría de solo lectura por severidad
    │   └── references/checklist.md
    ├── security-owasp-check/                    # Hardening API OWASP (BOLA, Throttle, SQL)
    ├── code-review/                             # Revisión estática de PRs con gh CLI
    ├── breaking-changes/                        # Detección de cambios incompatibles
    ├── module-docs/                             # Documentación visual y humana en README.md
    │   └── references/markdown-design-system.md
    ├── adr-writer/                              # Decisiones arquitectónicas en docs/adr/
    ├── md-to-pdf/                               # Exportador PDF Carta + Mermaid + vista HTML
    ├── frontend-handoff/                        # Nota Antes/Después para Frontend/Mobile
    └── git-flow-mentor/                         # Commits atómicos, mensajes y borrador de PR
```

</details>

---

<a id="2-flujo-maestro-con-senior-y-modo-duda-abierta"></a>
## 2. Flujo Maestro con `/senior` y Modo Duda Abierta

No necesitas recordar el nombre de las 15 skills. Escribir **`/senior`** (o `/Senior`) al inicio de cualquier mensaje en **Claude Code** (como slash command nativo) o en **Antigravity** (reconocido directo en el chat) activa el router maestro y asegura análisis, validación y cierre ordenado.

> [!TIP]
> **Ejemplos reales de uso diario:**
> - `/senior quiero agregar recargas automáticas si baja la billetera` -> diseña con `senior-architect`, recorre la escalera y resuelve dudas técnicas antes de tocar código.
> - `/senior me falla este webhook de Openpay con error 409` -> investiga causa raíz con `systematic-debug` y crea test de regresión.
> - `/senior refactoriza el cálculo de reembolsos en subscription` -> limpia sin romper contratos, corre tests, genera `frontend-handoff` y propone commits.
> - `/senior audita src/modules/rentals` -> diagnóstico de solo lectura priorizado por riesgo real.
> - `/senior revisa la seguridad de src/modules/user-cards` -> `security-owasp-check` (BOLA/IDOR, throttling, firmas de webhook).
> - `/senior exporta src/modules/rentals/README.md a pdf` -> `md-to-pdf` genera PDF Carta listo para compartir.

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "lineColor": "#64748b",
    "clusterBkg": "#f8fafc",
    "clusterBorder": "#cbd5e1",
    "fontSize": "13px"
  }
}}%%
flowchart TD
    In["Usuario escribe: /senior pedido"]:::client --> Router{"Clasificar intención\n(skill senior)"}:::domain

    Router -- "Feature nueva o diseño" --> Arch["1. Leer código real\n2. Escalera del Programador Flojo\n3. Preguntas de arquitectura"]:::guard
    Arch -- "Pregunta un término" --> Gloss["Explicar con ejemplo del repo\ny retomar preguntas pendientes"]:::async
    Gloss --> Arch
    Arch -- "Alineación cerrada" --> Exec["Ejecutar cambio:\nmodule-create / module-refactor / db-migration"]:::guard

    Router -- "Bug, error o test rojo" --> Dbg["systematic-debug:\nRastrear causa raíz -> Test Red -> Fix Green"]:::error
    Router -- "Auditoría, PR o Seguridad" --> Read["audit-module / security-owasp-check /\ncode-review / breaking-changes"]:::client
    Router -- "Docs, decisión o PDF" --> Docs["module-docs / adr-writer /\nmd-to-pdf"]:::client

    Exec --> Verify{"¿Typecheck y tests\nen verde?"}:::domain
    Dbg --> Verify
    Verify -- "Falla" --> Fix["Corregir sin abrir frentes ajenos"]:::error
    Fix --> Verify
    Verify -- "Pasa" --> Contract{"¿Cambió ruta, campo,\ntipo, error o permiso?"}:::domain

    Contract -- "Sí" --> FE["Generar frontend-handoff\n(Antes vs Después + JSON)"]:::async
    Contract -- "No" --> Git["Aplicar git-flow-mentor:\nCommits atómicos + borrador de PR"]:::db
    FE --> Git

    classDef client fill:#eff6ff,stroke:#3b82f6,stroke-width:2px,color:#1e3a8a;
    classDef guard fill:#f0fdf4,stroke:#22c55e,stroke-width:2px,color:#14532d;
    classDef domain fill:#fefce8,stroke:#eab308,stroke-width:2px,color:#713f12;
    classDef async fill:#fffbeb,stroke:#f59e0b,stroke-width:2px,color:#78350f;
    classDef error fill:#fef2f2,stroke:#ef4444,stroke-width:2px,color:#7f1d1d;
    classDef db fill:#f5f3ff,stroke:#8b5cf6,stroke-width:2px,color:#4c1d95;
```

<table>
<tr>
<td width="50%" valign="top">

**Lenguaje Técnico Evolutivo**
- Usa la terminología real de ingeniería (*idempotencia*, *bloqueo pesimista*, *condición de carrera*, *proyección*, *saga*).
- La primera vez que surge un término nuevo, incluye una explicación breve de 1 línea aterrizada al problema actual.
- En turnos posteriores usa el término con naturalidad para que lo incorpores sin fricción.

</td>
<td width="50%" valign="top">

**Modo Duda Abierta (sin perder el hilo)**
- Si durante la fase de preguntas de arquitectura respondes *"¿qué significa `pg_advisory_xact_lock`?"*:
- El agente explica el concepto con un ejemplo concreto del código del proyecto.
- Inmediatamente **retoma las preguntas pendientes exactamente donde quedaron**, sin adelantarse a escribir código.

</td>
</tr>
</table>

---

<a id="3-criterio-técnico-escalera-y-patrones"></a>
## 3. Criterio Técnico: Escalera y Patrones

Antes de escribir código propio, `CORE-SENIOR.md` evalúa estos **6 escalones en orden estricto** y se detiene en el primero que resuelva el problema con menor deuda:

| Nivel | Qué revisar primero | Ejemplos en el stack (TypeScript / NestJS / Prisma / PostgreSQL) |
| :---: | :--- | :--- |
| **1** | **Lenguaje y BD nativos** | `crypto.randomUUID()`, `Intl`, `structuredClone`, `@unique`, índices parciales, `pg_advisory_xact_lock` |
| **2** | **Framework y ORM** | `ValidationPipe`, `ParseUUIDPipe`, `EventEmitter2`, `BullMQ`, `Prisma.$transaction`, `Prisma.validator`, `PartialType` |
| **3** | **Código existente del repo** | Helpers, guards, interceptors o servicios ya probados en `src/common/`, `src/services/` y módulos hermanos |
| **4** | **Dependencia o librería madura** | Revisar `package.json`; si hace falta una librería externa, justificar mantenimiento, licencia y peso y pedir confirmación |
| **5** | **Servicio externo gratuito** | Capa gratuita real sin requerir tarjeta de crédito (siempre previa confirmación explícita) |
| **6** | **Código propio** | Último recurso aplicando KISS, YAGNI y Regla de Tres para DRY |

<details>
<summary><b>Ver matriz rápida de los 8 Patrones de Diseño (`patterns-playbook.md`)</b></summary>

| Patrón | Problema real que resuelve | Cuándo SÍ usarlo | Cuándo NO usarlo (YAGNI) |
| :--- | :--- | :--- | :--- |
| **State Machine Declarativa** | Evita `if/else` dispersos y transiciones ilegales | Entidades con 4+ estados y reglas estrictas (rentas, vehículos, tareas) | Un booleano simple `isActive` |
| **Saga con Compensación** | Deshacer pasos cuando cruzas BD + MQTT/Pasarela/Cola | Flujos distribuidos donde no existe rollback SQL único | Todo ocurre dentro de PostgreSQL (basta `$transaction`) |
| **Strategy + Policy** | Servicios gigantes llenos de ramas por tipo de regla | 3+ variantes o reglas financieras complejas testeables puras | 2 casos simples de dos líneas |
| **Adapter / ACL** | Aísla SDKs externos para que no contaminen tu dominio | Pasarelas, OCR, Maps, Firebase, Brokers externos | Código interno propio del dominio |
| **Idempotency + Lock** | Doble clic, reintentos de red o webhooks duplicados | Cobros, webhooks financieros, asignación exclusiva | Lecturas `GET` o catálogos sin concurrencia |
| **Static Mapper + `Prisma.validator`** | Evita exponer `deletedAt`/tokens y elimina `any` | Todo módulo con contrato DTO de salida y relaciones | N/A — estándar obligatorio del kit |
| **Value Objects Ligeros** | Evita *Primitive Obsession* en dinero, GPS o seriales | Valores con invariantes o unidades estrictas (centavos, lat/lng) | Textos simples ya validados en DTO |
| **CQS Pragmático** | Separa lecturas rápidas de escrituras transaccionales | Módulos pesados donde listar solo proyecta datos | CRUDs simples con poca lógica |

</details>

---

<a id="4-catálogo-de-las-15-skills-por-fase"></a>
## 4. Catálogo de las 15 Skills por Fase

<table>
<tr>
<td width="50%" valign="top">

**Fase 1 · Orquestación, Diseño y Depuración**
- **`senior`**: Orquestador único (`/senior <pedido>`) con cierre automático.
- **`senior-architect`**: Análisis previo, preguntas con *Modo Duda Abierta* y `patterns-playbook.md`.
- **`systematic-debug`**: Ley de hierro contra parches a ciegas; rastreo hacia atrás y test Red-Green.
- **`adr-writer`**: Registra decisiones clave de arquitectura en `docs/adr/ADR-XXX.md`.

</td>
<td width="50%" valign="top">

**Fase 2 · Construcción y Base de Datos**
- **`module-create`**: Módulos nuevos por capas (`dtos/`, `interfaces/`, `mappers/`, `types/` con `Prisma.validator`), `ShortResponse`, Tombstone/Hard Delete y Jest.
- **`module-refactor`**: Limpieza gradual acotada al módulo tocado y extracción de God Services sin romper consumidores.
- **`db-migration`**: Cambios en `schema.prisma` con 2 altos de aprobación (diff y auditoría SQL Zero-Data-Loss).

</td>
</tr>
<tr>
<td width="50%" valign="top">

**Fase 3 · Auditoría, Seguridad y Calidad**
- **`audit-module`**: Inspección de solo lectura por severidad real (concurrencia, N+1, RBAC, observabilidad Pino, timeouts).
- **`security-owasp-check`**: Auditoría de seguridad OWASP API (BOLA/IDOR, Throttle, firmas webhook, `$queryRaw`, uploads).
- **`code-review`**: Revisión estática de PRs con `gh pr diff` sin checkout local; prohibido aprobar o hacer merge.
- **`breaking-changes`**: Detecta roturas de contratos HTTP, DTOs, permisos, SQL y eventos entre ramas o PRs.

</td>
<td width="50%" valign="top">

**Fase 4 · Documentación, PDF y Entrega**
- **`module-docs`**: Documentación humana en un solo `README.md` aplicando `markdown-design-system.md`.
- **`md-to-pdf`**: Exporta cualquier `.md` a PDF hoja Carta (márgenes 25 mm, Mermaid SVG offline) o vista HTML limpia.
- **`frontend-handoff`**: Nota corta Antes/Después, JSON real y errores para enviar a Frontend/Mobile.
- **`git-flow-mentor`**: Enseña a partir cambios en commits atómicos, mensajes cortos y borrador de PR.

</td>
</tr>
</table>

<details>
<summary><b>Ver comandos de invocación directa y archivos de referencia de cada skill</b></summary>

| Skill | Invocación directa (alternativa a `/senior`) | Referencias incluidas |
| :--- | :--- | :--- |
| `senior` | `/senior <qué quieres hacer>` | — |
| `senior-architect` | *"Analiza con senior-architect cómo diseñar..."* | `references/patterns-playbook.md` |
| `systematic-debug` | *"Usa systematic-debug para investigar por qué falla..."* | — |
| `adr-writer` | *"Crea un ADR con adr-writer sobre..."* | — |
| `module-create` | *"Crea el módulo X siguiendo module-create"* | `references/nest-prisma-standards.md` |
| `module-refactor` | *"Refactoriza el servicio X con module-refactor"* | — |
| `db-migration` | *"Aplica db-migration para agregar la columna..."* | — |
| `audit-module` | *"Audita src/modules/rentals con audit-module"* | `references/checklist.md` |
| `security-owasp-check` | *"Revisa la seguridad OWASP de src/modules/..."* | — |
| `code-review` | *"Haz code-review del PR #123"* | — |
| `breaking-changes` | *"Revisa breaking-changes entre main y mi rama"* | — |
| `module-docs` | *"Documenta el módulo X con module-docs"* | `references/markdown-design-system.md` |
| `md-to-pdf` | *"Exporta docs/.../archivo.md a PDF Carta con md-to-pdf"* | `build.mjs` + `style.css` |
| `frontend-handoff` | *"Genera el frontend-handoff de estos cambios"* | — |
| `git-flow-mentor` | *"Guíame los commits con git-flow-mentor"* | — |

</details>

---

<a id="5-plugins-mcps-y-visor-markdown-pdf"></a>
## 5. Plugins, MCPs y Visor Markdown / PDF

### Plugins y MCPs para Antigravity (Costo Cero)

| Plugin / MCP | Costo | Para qué se usa junto a este kit |
| :--- | :---: | :--- |
| **Context7** | Gratis | Inyecta documentación exacta de la versión instalada (NestJS 11, Prisma 6.15, BullMQ 5, Zod 4). |
| **Superpowers** | Gratis | Refuerza flujos de TDD estricto, verificación previa a cierres y debugging disciplinado. |
| **Postman** | Gratis (instalado) | Capturar y reproducir webhooks reales (ej. Openpay) hacia `localhost`, simular fallos 5xx y pruebas de carga. |
| **Figma** | Gratis (instalado) | Exportar diagramas de arquitectura o máquinas de estado hacia FigJam. |
| **Sentry** *(opcional)* | Freemium (plan dev gratis sin tarjeta) | Solo necesario si el proyecto usa SDK de Sentry en producción para cruzar stack traces reales. |

### Visor limpio de Markdown (estilo `markdownviewer.org`) y PDF Carta

| Entorno | Herramienta gratuita recomendada | Qué resuelve |
| :--- | :--- | :--- |
| **VS Code / Antigravity** | **Markdown Preview GitHub Styling** (`bierner.markdown-preview-github-styles`) + **Markdown Preview Github Alerts** (`yahyabatulu.vscode-markdown-alert`) | Vista previa nativa (`Ctrl+Shift+V`) con tipografía, tablas, callouts `[!NOTE]` y Mermaid idénticos a GitHub. |
| **Navegador (Chrome / Edge)** | **Markdown Viewer** de `simov` (activar *Allow access to file URLs* en `chrome://extensions`) | Abre archivos `.md` locales igual que `markdownviewer.org`, con temas Light/Dark, Mermaid, índice lateral y recarga automática. |
| **Compartir en PDF Carta** | Skill integrada **`md-to-pdf`** (`/senior exporta <ruta.md> a pdf`) | PDF en tamaño **Letter** con márgenes de **25 mm**, diagramas Mermaid renderizados offline, acordeones desplegados y sin cortes de tabla o encabezados huérfanos. Con `--html` genera además un HTML autocontenido listo para compartir. |

<details>
<summary><b>Instalar las extensiones del visor en 1 minuto</b></summary>

**VS Code / Antigravity IDE** (desde la terminal):
```powershell
code --install-extension bierner.markdown-preview-github-styles
code --install-extension yahyabatulu.vscode-markdown-alert
```
Después abre cualquier `.md` y presiona `Ctrl+Shift+V` (o `Ctrl+K V` para vista lado a lado).

**Chrome / Edge:**
1. Instala **Markdown Viewer** (autor `simov`) desde Chrome Web Store.
2. En `chrome://extensions` -> *Detalles* de Markdown Viewer -> activa **Permitir acceso a URLs de archivo**.
3. Arrastra un `.md` al navegador. En el icono de la extensión elige tema `github` y activa `mermaid` y `toc`.

</details>

<details>
<summary><b>Exportar a PDF Carta o HTML para compartir (md-to-pdf)</b></summary>

**Con el agente:** `/senior exporta <ruta.md> a pdf` (opcional: *"también en html"*).

**Manual desde terminal:**
```powershell
node "$env:USERPROFILE\.gemini\config\skills\md-to-pdf\build.mjs" .\docs\archivo.md --out "$env:USERPROFILE\Downloads" --html
```

| Opción | Efecto |
| :--- | :--- |
| `--format Letter` | Hoja Carta (por defecto). Acepta `A4`. |
| `--out <carpeta>` | Carpeta de salida (por defecto `Downloads`). |
| `--html` | Genera además un `.html` autocontenido con tema Claro/Oscuro y botón Imprimir. |
| `--brand "Proyecto"` | Marca discreta en cabecera y portada. |
| `--title "Título"` | Sobrescribe el título tomado del primer `# H1`. |

**Qué hace con el diseño al imprimir:**
- Márgenes de 25 mm, cabecera con título y pie con fecha y `Página X de Y`.
- Índice automático con las secciones `##` cuando hay más de dos.
- Mermaid renderizado offline, `<details>` abiertos, banner `<picture>` en versión clara.
- Tablas que repiten encabezado al cruzar de hoja; diagramas, callouts y filas no se parten.
- Para forzar un salto de hoja en un punto exacto: `<div class="page-break"></div>`.

</details>

---

<a id="6-convivencia-con-repositorios-del-equipo"></a>
## 6. Convivencia con Repositorios del Equipo

> [!IMPORTANT]
> Cuando un repositorio de trabajo incluye carpetas locales (`.agents/skills/` o `.claude/skills/`) con el mismo nombre (`audit-module`, `code-review`, `breaking-changes`), los agentes priorizan la copia local del proyecto.

- **Usa `/senior <pedido>`**: tu orquestador y `CORE-SENIOR.md` viven globales sin colisión y mantienen tu flujo completo.
- **Skills sin conflicto**: `senior-architect`, `systematic-debug`, `adr-writer`, `module-create`, `module-refactor`, `db-migration`, `security-owasp-check`, `module-docs`, `md-to-pdf`, `frontend-handoff` y `git-flow-mentor` se cargan directo desde este kit.
- **Para usar tu versión personal en una skill duplicada**: pídelo explícito en el prompt (ej. *"Usa mi skill global de audit-module"*).

---

<a id="7-instalación-sincronización-multi-pc-y-extensión"></a>
## 7. Instalación, Sincronización Multi-PC y Extensión

### Subir por primera vez a tu GitHub privado

```powershell
cd "$HOME\Documents\senior-skill-kit"
git add .
git commit -m "chore: initial senior skill kit"
git remote add origin <URL-DE-TU-REPO-PRIVADO>
git push -u origin main
```

<details>
<summary><b>Instalar y verificar en otra computadora (Windows / macOS / Linux)</b></summary>

**Windows (PowerShell):**
```powershell
git clone <URL-DE-TU-REPO-PRIVADO> "$HOME\Documents\senior-skill-kit"
cd "$HOME\Documents\senior-skill-kit"
powershell -ExecutionPolicy Bypass -File .\sync.ps1
```

**Verificar que los 15 enlaces Junction estén sanos en Windows:**
```powershell
Get-ChildItem "$env:USERPROFILE\.gemini\config\skills" | Select-Object Name, LinkType, Target
Get-ChildItem "$env:USERPROFILE\.claude\skills" | Select-Object Name, LinkType, Target
```

**macOS / Linux / WSL:**
```bash
git clone <URL-DE-TU-REPO-PRIVADO> "$HOME/senior-skill-kit"
cd "$HOME/senior-skill-kit"
chmod +x sync.sh && ./sync.sh
```

> [!NOTE]
> `md-to-pdf` requiere Node.js y Chrome o Edge instalados. `sync` instala sus dependencias (`marked`, `mermaid`, `puppeteer-core`) automáticamente si falta `node_modules`.

**Actualización diaria entre tus PCs:**
1. Edita dentro de `senior-skill-kit` (los Junctions/Symlinks reflejan el cambio al instante en Antigravity y Claude Code).
2. Haz `git commit` y `git push` en `senior-skill-kit`.
3. En tus otras PCs ejecuta `git pull` (vuelve a correr `sync.ps1` / `sync.sh` solo si agregaste una carpeta nueva en `skills/`, modificaste `rules/CORE-SENIOR.md` o `commands/`).

</details>

<details>
<summary><b>Cómo agregar una skill nueva al kit en el futuro</b></summary>

1. Crea `skills/<nombre-kebab-case>/SKILL.md` con frontmatter YAML (`name` y `description`). Si lleva plantillas o checklists largos, ponlos en `skills/<nombre>/references/`.
2. Agrega la ruta en la tabla de enrutamiento de `skills/senior/SKILL.md` (y en `commands/senior.md` si corresponde).
3. Ejecuta `.\sync.ps1` (o `./sync.sh`) para crear los nuevos enlaces en `~/.gemini/config/skills/` y `~/.claude/skills/`.
4. Haz commit en `senior-skill-kit` y `git pull` + `sync` en tus otras computadoras.

</details>

---

<a id="8-referencias-open-source"></a>
## 8. Referencias Open-Source

Las prácticas destiladas en este kit se apoyan en repositorios públicos de referencia con alta adopción en la comunidad:

| Repositorio | Qué aporta a este kit | Enlace |
| :--- | :--- | :--- |
| **Node.js Best Practices** | Observabilidad, errores operacionales vs programáticos, seguridad y pruebas | [goldbergyoni/nodebestpractices](https://github.com/goldbergyoni/nodebestpractices) |
| **Domain-Driven Hexagon** | Arquitectura limpia en NestJS + TypeScript, Value Objects y separación CQS | [Sairyss/domain-driven-hexagon](https://github.com/Sairyss/domain-driven-hexagon) |
| **Superpowers** | Disciplina de depuración sistemática de causa raíz y flujo Red-Green-Refactor | [obra/superpowers](https://github.com/obra/superpowers) |
| **Anthropic Agent Skills** | Especificación modular `SKILL.md` con *Progressive Disclosure* | [anthropics/skills](https://github.com/anthropics/skills) |
