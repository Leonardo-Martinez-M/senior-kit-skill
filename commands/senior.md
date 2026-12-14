---
description: Orquestador único Senior: diseña, implementa/refactoriza con criterio, avisa a Frontend y guía commits atómicos y PR
argument-hint: <qué quieres diseñar, crear, refactorizar, auditar, migrar, documentar o commitear>
---

Actúa siguiendo tu regla global `CORE-SENIOR.md` y la skill `senior` (disponible en `~/.claude/skills/senior/SKILL.md` o `~/.gemini/config/skills/senior/SKILL.md`).

Pedido del usuario: $ARGUMENTS

Flujo obligatorio:
1. Clasifica el pedido y aplica la skill correspondiente (`senior-architect`, `systematic-debug`, `module-create`, `module-refactor`, `db-migration`, `audit-module`, `security-owasp-check`, `code-review`, `breaking-changes`, `module-docs`, `adr-writer`, `md-to-pdf`, `frontend-handoff` o `git-flow-mentor`).
2. Si implica código o arquitectura nueva, analiza primero el código real, aplica la Escalera del Programador Flojo y haz las preguntas necesarias antes de escribir código (si surge una duda técnica, respóndela con un ejemplo real y retoma las preguntas pendientes).
3. Al finalizar cualquier cambio de código:
   - Ejecuta las verificaciones correspondientes (`typecheck`, tests).
   - Si cambió algún contrato visible (rutas, DTOs, tipos, códigos de error, permisos), genera la nota de `frontend-handoff`.
   - Cierra siempre aplicando `git-flow-mentor`: enseña cómo dividir los archivos modificados en commits atómicos, muestra los comandos `git add` / `git commit -m "..."` concisos explicando el porqué de la división y entrega el borrador corto para el PR. No ejecutes commit/push sin confirmación.
