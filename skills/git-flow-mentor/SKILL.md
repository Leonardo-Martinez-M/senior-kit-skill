---
name: git-flow-mentor
description: >-
  Enseña y guía cómo dividir una tarea en commits atómicos, redactar mensajes cortos
  con Conventional Commits y armar descripciones claras de Pull Request sin relleno
  ni rastro de IA. Usar al finalizar cualquier implementación o cuando el usuario pida
  ayuda para hacer commits o preparar un PR.
---

# Git Flow Mentor (Commits Atómicos y Pull Requests Claros)

Objetivo: enseñar al desarrollador a cerrar cada tarea con un historial de Git limpio, fácil de revisar y fácil de revertir, sin ejecutar acciones destructivas ni publicar nada sin confirmación.

## Reglas estrictas
- Nunca ejecutar `git commit`, `git push`, `gh pr create` ni comentar en GitHub sin confirmación explícita del usuario.
- Cero rastro de IA: prohibido `Co-Authored-By`, menciones a Claude, Antigravity o cualquier IA.
- Cero emojis en mensajes de commit, títulos o cuerpos de PR.
- Usar **Conventional Commits en inglés** con alcance en minúsculas (`kebab-case`, normalmente el nombre del módulo en plural):
  `<tipo>(<alcance>): <qué hace en imperativo, máx. 72 caracteres, sin punto final>`

## 1. Cómo dividir una tarea en commits atómicos
Inspeccionar el trabajo pendiente con `git status` y `git diff --stat`. No meter todo en un único commit gigante. Separar en unidades lógicas que **compilen por sí solas** siguiendo este orden cuando aplique:

1. **Base de datos (`feat(prisma)` o `chore(prisma)`)**:
   - `prisma/schema.prisma` + `prisma/migrations/<timestamp>_*` (y `prisma/dbml/schema.dbml` si se regeneró) **siempre juntos** en el mismo commit.
2. **Refactor previo (`refactor(<modulo>)`)**:
   - Limpieza, extracción de helpers, mappers o renombrado interno antes de meter la lógica nueva (sin cambiar comportamiento).
3. **Funcionalidad o corrección (`feat(<modulo>)` / `fix(<modulo>)`)**:
   - DTOs, servicio, controlador, permisos y constants de la feature o bugfix. Si una feature tiene dos piezas grandes independientes (ej. cola BullMQ y endpoint nuevo), pueden ir en commits separados mientras ambos compilen.
4. **Pruebas (`test(<modulo>)`)**:
   - Specs nuevos o ampliados (o incluidos dentro del `feat`/`fix` si el equipo prefiere 1 commit por cambio completo; explicar al usuario cuándo conviene separarlos).
5. **Documentación (`docs(<modulo>)`)**:
   - Actualizaciones del `README.md` del módulo o ADRs.

## 2. Cómo presentar la guía de commits al usuario
Mostrar siempre:
- **Por qué se parte así** (1 frase concreta por bloque: por ejemplo, *"Si mañana hay que revertir el endpoint, la migración o el refactor previo no se ven afectados"*).
- **Comandos exactos por commit** listos para copiar o confirmar:
  ```bash
  git add <archivo1> <archivo2>
  git commit -m "<tipo>(<alcance>): <descripción corta en imperativo>"
  ```
- **Regla de oro para el mensaje**: responder *qué logra el cambio* (no listar nombres de archivos ni repetir "update code"). Ejemplos buenos:
  - `feat(rentals): add unlock timeout compensation job`
  - `fix(infractions): return empty array instead of 404 on list`
  - `refactor(subscription): extract auto-refund eligibility policy`

## 3. Plantilla concisa para Pull Request
Cuando la tarea vaya a PR (o al terminar un bloque de commits), entregar este borrador listo para copiar:

```markdown
## Título sugerido
<tipo>(<alcance>): <resumen corto del PR>

## Qué cambia y por qué
- <Cambio principal 1 y problema que resuelve>
- <Cambio principal 2 si aplica>

## Decisiones técnicas
- <Patrón, lock, índice o trade-off relevante aplicado; omitir si es un cambio simple>

## Verificación
- `<comando corrido>` (ej. `pnpm typecheck && pnpm test -- rentals`) — resultado real obtenido.

## Despliegue y Frontend
- Migración BD / Seed: <Ninguna | `prisma migrate deploy` / seed X>
- Frontend: <Sin cambios de contrato | Ver nota de cambios adjunta>
```
