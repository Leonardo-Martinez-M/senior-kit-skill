---
name: systematic-debug
description: >-
  Depuración sistemática de causa raíz (inspirada en obra/superpowers). Prohíbe parches
  a ciegas: reproduce el error, rastrea el dato corrupto hacia atrás en la cadena de llamadas,
  formula una hipótesis verificable, escribe test de regresión y aplica el fix mínimo.
---

# Systematic Debug (Depuración de Causa Raíz)

Usar cuando falle un endpoint, test, cola BullMQ, webhook o query Prisma, en lugar de adivinar soluciones.

## Ley de hierro
Prohibido proponer o aplicar un cambio de código antes de aislar y demostrar la causa raíz real. Los parches por intuición suelen ocultar el síntoma y crear regresiones.

## Flujo en 4 pasos

### 1. Reunir evidencia y reproducir
- Leer el stack trace completo, `correlationId` en logs Pino, payload exacto que disparó el error y cambios recientes (`git log -n 5 -- <archivo>`).
- Si es un fallo reproducible en código o test, ejecutar el comando mínimo que lo dispara (`pnpm test -- <archivo>`).

### 2. Rastrear el valor hacia atrás (Backward Tracing)
El stack trace muestra dónde explotó el valor inválido, casi nunca dónde nació:
1. Ubicar la línea exacta de la excepción.
2. Subir paso a paso por la cadena real: `Mapper/Prisma` <- `Service/Policy` <- `Controller/DTO` <- `Cliente/Webhook/Cola`.
3. Comparar el flujo roto contra un flujo hermano que sí funcione (cuando exista).

### 3. Hipótesis única y verificación
Formular una hipótesis concreta en una línea: *"Falla en X porque cuando ocurre Y, Z llega con valor W en lugar de V"*.
Confirmar la hipótesis leyendo el código o inspeccionando el dato exacto antes de editar nada.

### 4. Regresión primero (Red -> Green) y cierre
1. Escribir o ajustar primero un caso en `.spec.ts` que reproduzca el bug y verlo fallar (**Red**).
2. Aplicar el fix mínimo en la causa raíz (**Green**), sin tocar código ajeno al fallo.
3. Confirmar la suite completa del módulo (`pnpm typecheck && pnpm test -- <modulo>`).
4. Si el fix altera códigos HTTP o payload hacia clientes, incluir `frontend-handoff`; cerrar siempre con `git-flow-mentor`.
