---
name: code-review
description: >-
  Revisión técnica estática de Pull Requests usando GitHub CLI (gh). Analiza cambios de
  seguridad, concurrencia, consultas Prisma, arquitectura y posible impacto en Frontend sin
  alterar la rama local. Prohibido aprobar o hacer merge de PRs.
---

# Code Review (Revisión de Pull Requests con `gh`)

Inspección estática y directa de Pull Requests en GitHub.

## Prohibiciones absolutas
- Nunca aprobar un PR (`gh pr review --approve`).
- Nunca hacer merge (`gh pr merge`).
- Nunca cambiar la rama local (`gh pr checkout` o `git checkout`) ni correr comandos que alteren el workspace actual.
- Nunca publicar comentarios o reviews en GitHub sin mostrar primero el reporte al usuario y recibir confirmación explícita.
- Cero rastro de IA y cero emojis en cualquier texto que pueda copiarse a GitHub.

## Paso 1: Obtener contexto del PR
Si el usuario no dio número de PR, listar abiertos con `gh pr list`.
Luego consultar metadata y diff sin tocar el árbol local:
```bash
gh pr view <pr-number> --json number,title,body,baseRefName,headRefName,files,commits,statusCheckRollup
gh pr diff <pr-number> --name-only
gh pr diff <pr-number>
```
Si hace falta contexto fuera del parche, leer los archivos del repositorio sin hacer checkout.

## Paso 2: Criterios de evaluación (en orden de prioridad)
1. **Correctitud y concurrencia**: valores `null`/`undefined`, condiciones de carrera, transacciones faltantes en múltiples escrituras, manejo de errores y timeouts externos.
2. **Seguridad y permisos**: `@UseGuards(PermissionsGuard)` junto a `@Permission(...)`, `@Public()` justificado, validación de inputs en DTOs y cero fuga de campos internos/sensibles en respuestas o logs.
3. **Base de datos y Prisma**: migración incluida si cambió `schema.prisma`, riesgo de `DROP` o `NOT NULL` sin default, consultas N+1, filtros `deletedAt: null` presentes.
4. **Arquitectura y limpieza**: respeto a capas del proyecto, uso de soluciones nativas/framework antes de código manual (Escalera del Programador Flojo), tests unitarios para la nueva lógica.
5. **Impacto en Frontend / Clientes**: si cambia rutas, DTOs, códigos HTTP, permisos o eventos, marcarlo explícitamente para avisar a Frontend.

## Paso 3: Formato de salida (directo y sin relleno)
```markdown
### Resumen del PR #<numero>
Qué resuelve este cambio y qué módulos toca (2-3 líneas).

### Puntos positivos
Aspectos bien resueltos en el diff (solo si realmente destacan).

### Bloqueantes (Corregir antes de merge)
- `[archivo.ts:linea]`: Qué falla, escenario donde rompe y solución concreta.

### Mejoras opcionales
- Sugerencias menores o limpieza local que no bloquea el merge.

### Impacto en Frontend / Migraciones
- Indicar si rompe o cambia contratos para Frontend (sugerir `frontend-handoff`) y si requiere `prisma migrate deploy` o seed.

### Veredicto sugerido
- Solicitar cambios (`--request-changes`) / Solo comentar (`--comment`).
  (La aprobación y el merge quedan exclusivamente en manos del ingeniero).
```
