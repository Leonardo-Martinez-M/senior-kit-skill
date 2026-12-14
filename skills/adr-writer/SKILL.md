---
name: adr-writer
description: >-
  Redacta registros de decisión arquitectónica (ADR) cortos y claros en docs/adr/ para
  dejar constancia del contexto, opciones evaluadas, decisión y consecuencias. Usar tras
  tomar una decisión importante de diseño, concurrencia, persistencia o infraestructura.
---

# ADR Writer (Architecture Decision Records Ligeros)

Objetivo: evitar que dentro de unos meses alguien revierta una decisión crítica por no saber por qué se tomó. Un ADR debe leerse en 2 minutos.

## Cuándo crear un ADR
- Elección de mecanismo de concurrencia o bloqueo (ej. `pg_advisory_xact_lock` vs Redis lock).
- Cambio de patrón de arquitectura, idempotencia o comunicación asíncrona (ej. BullMQ vs cron).
- Reglas transversales de seguridad, versionado o migración de stack.
- No crear un ADR por cada endpoint o CRUD rutinario.

## Flujo
1. Revisar si existe `docs/adr/` en el proyecto y detectar el número siguiente (`ADR-006-<slug>.md`). Si no existe la carpeta, proponer crearla.
2. Seguir esta plantilla directa (sin relleno ni emojis):

```markdown
# ADR-XXX: Título corto de la decisión

- **Fecha:** AAAA-MM-DD
- **Estado:** Aceptada | Propuesta | Reemplazada por ADR-YYY
- **Contexto / Módulos:** `<módulos afectados>`

## 1. Problema y contexto
Qué problema real ocurría (2-4 líneas) y qué restricciones importaban (concurrencia, latencia, costos, compatibilidad).

## 2. Opciones consideradas
- **Opción A:** Qué es — Pros / Contras concretos.
- **Opción B:** Qué es — Pros / Contras concretos.

## 3. Decisión
Qué elegimos y por qué resuelve mejor el problema hoy (siguiendo la Escalera del Programador Flojo).

## 4. Consecuencias y verificación
- **Lo positivo:** Qué mejora o queda blindado.
- **Costo aceptado / Riesgo:** Qué limitación o cuidado implica mantenerlo.
- **Cómo verificarlo:** Tests, índices o invariantes que lo garantizan.
```
