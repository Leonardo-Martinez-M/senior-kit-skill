---
name: senior
description: >-
  Punto único de entrada (/senior o /Senior). Analiza el pedido del usuario, selecciona
  y orquesta automáticamente la skill adecuada (arquitectura, creación, refactor, migración BD,
  auditoría, code review, breaking changes, docs o commits/PR) manteniendo el criterio
  senior, lenguaje evolutivo, handoff a Frontend y cierre guiado de Git.
---

# Senior (Orquestador Único `/senior`)

Punto de entrada maestro para no tener que recordar el nombre de cada skill. Se activa siempre que el usuario escriba `/senior ...` o `/Senior ...`.

## Paso 1: Enrutamiento automático según lo que pidió el usuario
Leer el pedido que acompaña a `/senior` y activar la skill exacta que corresponde:

| Intención detectada en el pedido | Skill(s) a seguir |
| :--- | :--- |
| Idea nueva, cómo diseñar algo, qué patrón conviene o duda técnica | `senior-architect` |
| Error en ejecución, test fallando, webhook o bug por investigar | `systematic-debug` |
| Crear módulo, recurso o endpoint nuevo desde cero | `senior-architect` (alineación rápida) -> `module-create` |
| Ajustar, limpiar, corregir o mejorar un módulo existente | `module-refactor` (con el criterio de `senior-architect`) |
| Cambiar `schema.prisma`, tablas, índices o migraciones | `db-migration` |
| Revisar salud técnica de un módulo sin editar código | `audit-module` (usar la versión global en `~/.claude/skills/audit-module` o `~/.gemini/config/skills/audit-module`) |
| Revisar vulnerabilidades OWASP / BOLA / secretos en API | `security-owasp-check` |
| Revisar un Pull Request con `gh` | `code-review` (versión global del kit) |
| Ver qué rompe un PR o rama | `breaking-changes` (versión global del kit) |
| Documentar o actualizar el `README.md` de un módulo | `module-docs` |
| Registrar una decisión arquitectónica relevante en `docs/adr/` | `adr-writer` |
| Exportar un Markdown a PDF Carta o HTML limpio para compartir | `md-to-pdf` |
| Preparar commits, mensajes, dividir cambios o redactar un PR | `git-flow-mentor` |

Si el pedido es ambiguo o mezcla diseño + código, **empezar siempre por `senior-architect`** (leer código actual -> Escalera del Programador Flojo -> preguntas con modo duda abierta -> esperar confirmación).

## Paso 2: Cierre obligatorio al terminar cambios de código
Siempre que una ejecución de `/senior` modifique código o esquema:
1. **Verificar** ejecutando typecheck, lint o tests del módulo afectado (solo reportar lo que realmente corrió y pasó).
2. **Handoff a Frontend**: si cambió cualquier ruta, método HTTP, parámetro, campo, tipo de dato, código de error o permiso, incluir automáticamente la nota corta siguiendo `frontend-handoff`.
3. **Guía de Commits y PR**: cerrar siempre aplicando `git-flow-mentor` sobre los archivos reales tocados (`git status --short`), explicando cómo dividirlos en commits atómicos, sus mensajes Conventional Commits concisos y el resumen para PR (sin hacer commit ni push sin confirmación).
