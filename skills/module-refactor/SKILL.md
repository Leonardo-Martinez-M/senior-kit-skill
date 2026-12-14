---
name: module-refactor
description: >-
  Refactorización gradual y segura de módulos existentes (Boy Scout Rule). Analiza el código actual,
  extrae lógica compleja o God Services aplicando patrones pragmáticos, mantiene o crea tests de
  caracterización y genera nota de frontend-handoff si cambia algún contrato externo.
---

# Module Refactor (Refactorización Gradual)

Usar cuando toque **ajustar, limpiar o extender un módulo ya existente** sin romper el sistema ni abrir refactorizaciones masivas en otros módulos.

## Principio rector
Tocar únicamente el módulo o flujo pedido. Si durante el análisis ves deuda técnica en módulos vecinos, reportarla en una línea al final pero **no modificarlos** salvo que el usuario lo pida.

## Flujo paso a paso

### 1. Radiografía antes de mover una línea
1. Leer completo el servicio, controller, DTOs, schema de Prisma y tests del módulo objetivo.
2. Buscar quién lo importa o consume (`rg "<NombreService>" src`) para detectar contratos internos que no se pueden romper en silencio.
3. Identificar los problemas concretos con evidencia (líneas reales):
   - Duplicación real (Regla de Tres).
   - God Service (>500 líneas mezclando HTTP/orquestación/reglas puras/integraciones).
   - Consultas N+1, escrituras multi-tabla sin `$transaction` o condiciones de carrera.
   - Respuestas que exponen modelos Prisma crudos (`any`), `deletedAt`, o devuelven `404` en listados vacíos.
   - Violaciones a las convenciones del repo (carpeta `dto/` vs `dtos/`, falta de mapper, falta de `@UseGuards(PermissionsGuard)`).

### 2. Red de seguridad (Tests primero)
- Si el módulo tiene tests: correrlos antes de tocar nada (`pnpm test -- <modulo>`).
- Si no tiene tests o el método a refactorizar no está cubierto: escribir primero tests unitarios sobre el comportamiento actual esperado (tests de caracterización) para asegurar que la refactorización no cambia la lógica sin querer.

### 3. Estrategia de extracción limpia (según el problema real)
- **Lógica de reglas puras dispersa** -> Extraer **Policies / funciones puras** en `policies/` o `helpers/` sin dependencias de Prisma ni NestJS (fáciles de testear en milisegundos).
- **Servicio gigante (>500 líneas)** -> Separar por casos de uso cohesivos o extraer `StateMachine` / `Mapper` / `Builder`, manteniendo el servicio principal como fachada estable para no romper a los consumidores actuales.
- **Consultas sin proyección / mapeo inline** -> Mover `select` a `types/*.type.ts` con `Prisma.validator` y extracción pura a `mappers/*.mapper.ts`.
- **Repetir validaciones de existencia** -> Unificar en `getById` (DRY).
- **Aplicar los estándares** de [nest-prisma-standards.md](../module-create/references/nest-prisma-standards.md) en los archivos que se toquen (tabs, imports por longitud, path aliases).

### 4. Pregunta clave sobre contratos (antes de cambiar nada externo)
Si la refactorización propone cambiar algo visible para clientes (ruta, método HTTP, nombre/tipo de campo, obligatoriedad, código de error o permiso):
- **Detenerse y preguntar al usuario** si quiere mantener retrocompatibilidad (no romper clientes actuales) o aplicar el cambio de contrato.

### 5. Verificación y comunicación
1. Ejecutar `pnpm typecheck`, `pnpm lint` y `pnpm test -- <modulo>` tras el último cambio y confirmar 100% en verde.
2. Si cambió cualquier contrato externo (ruta, parámetro, tipo de dato, campo agregado/eliminado o código HTTP), generar de inmediato la nota clara de **`frontend-handoff`** para compartir con el equipo de Frontend/Mobile.
3. Actualizar el `README.md` del módulo solo en las partes afectadas usando `module-docs`.
