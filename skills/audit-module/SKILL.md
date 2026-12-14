---
name: audit-module
description: >-
  Auditoría técnica de solo lectura de uno o varios módulos NestJS + Prisma. Detecta
  condiciones de carrera, escrituras sin transacción, N+1, fallos de seguridad RBAC,
  errores de lógica de negocio y deuda mantenible, entregando hallazgos verificados y
  priorizados por severidad. No modifica código.
---

# Audit Module (Auditoría Técnica de Solo Lectura)

Objetivo: producir un diagnóstico verificable, sin falsos positivos y priorizado por impacto real sobre el módulo indicado.

## Reglas estrictas
1. **Solo lectura**: no editar, formatear ni crear archivos de código, schema o tests. (Si el usuario pide un informe en archivo, escribir únicamente en `docs/audits/AAAA-MM-DD-<modulo>.md` solo si él confirma que quiere guardarlo; por defecto presentarlo claro en el chat).
2. **Cada hallazgo lleva evidencia**: archivo y línea exacta (`archivo.ts#L42`), descripción real del código leído, impacto en producción y recomendación mínima.
3. **Sin evidencia no hay hallazgo**: verificar en el código llamador, schema y filtros globales si el fallo ya está mitigado antes de reportarlo. Si hay duda, separarlo en "Puntos a confirmar".
4. **No proponer abstracciones innecesarias**: solo sugerir patrones cuando eliminen un bug, acoplamiento o duplicación real en dos o más puntos dolorosos.
5. **Estilo separado de errores**: formato o preferencias menores nunca suben de severidad Baja.

## Proceso en 4 pasos

### 1. Contexto y convenciones
- Leer reglas locales del proyecto (`CLAUDE.md`, `.claude/rules/`, `docs/adr/`, y el `README.md` del módulo si existe) para no reportar como error una decisión intencional documentada.
- Revisar cambios recientes con `git log --oneline -10 -- <ruta-modulo>`.

### 2. Inventario completo
- Leer completos controller, services, DTOs, mappers, types, processors/crons/listeners y specs del módulo.
- Revisar los modelos en `prisma/schema.prisma` que toca el módulo (`@unique`, `@@index`, `deletedAt`, relaciones).
- Buscar consumidores externos con `rg "<NombreService>" src`.

### 3. Evaluación con checklist
Recorrer [checklist.md](references/checklist.md) verificando cada sospecha contra la ejecución real.

### 4. Clasificación por severidad

| Severidad | Criterio |
| :--- | :--- |
| **Crítica** | Pérdida o corrupción de datos/dinero, cobro doble, bypass de autenticación/permisos, fuga de datos sensibles, caída del servicio. |
| **Alta** | Bug funcional en flujo real, condición de carrera probable, escrituras multi-tabla sin `$transaction`, permisos faltantes, N+1 en ruta frecuente, `500` sistemático donde debe ser `4xx`. |
| **Media** | God Service difícil de mantener, duplicación de reglas de negocio, `any` que oculta bugs, validaciones incompletas, listados vacíos lanzando `404`, falta de tests en reglas críticas. |
| **Baja** | Convenciones de carpetas/nombres, código muerto, documentación desactualizada. |

Para cada hallazgo incluir:
- Ubicación (`archivo.ts#Lxx`) y confianza (`Alta` / `Media`).
- Qué ocurre hoy y cómo se dispara el fallo.
- Qué cambiar (solución mínima siguiendo la Escalera del Programador Flojo) y si implica cambio de contrato para Frontend.
