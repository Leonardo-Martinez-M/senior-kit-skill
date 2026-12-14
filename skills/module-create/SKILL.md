---
name: module-create
description: >-
  Crea un módulo o endpoint nuevo desde cero en NestJS + Prisma con arquitectura por capas,
  preguntas de alineación previas, escalera del programador flojo, DTOs limpios, Mappers puros,
  Prisma.validator, pruebas Jest y aviso de handoff a Frontend.
---

# Module Create (Creación Limpia NestJS + Prisma)

Guía paso a paso para construir módulos o endpoints nuevos desde cero sin inventar decisiones de diseño.

## Paso 1: Análisis e inspección del proyecto
Antes de proponer código:
1. Revisar si el repositorio tiene reglas locales (`CLAUDE.md`, `.claude/rules/`, `src/common/`, `prisma/schema.prisma`) para respetar sus helpers, pipes, guards e interceptors ya existentes.
2. Aplicar la **Escalera del Programador Flojo** (lenguaje/SQL -> framework/Prisma -> código existente del repo -> librería instalada o madura -> servicio gratuito sin tarjeta -> código propio).

## Paso 2: Preguntas obligatorias de alineación (no asumir)
Formular al desarrollador estas preguntas antes de crear archivos (si el usuario pregunta qué significa un término, explicarlo breve y retomar las preguntas pendientes):
1. **Estrategia de borrado y estado**:
   - Modo dual (`isActive` operativo + `deletedAt` tombstone con liberación de clave única), solo `deletedAt`, o Hard Delete (para tablas puente N:M o datos efímeros).
2. **Tipo de ID**:
   - `UUID v7` (`@default(uuid(7)) @db.Uuid`) para entidades nuevas o `Int @default(autoincrement())` si extiende tablas existentes con enteros.
3. **Clientes autorizados en OpenAPI/Swagger**:
   - Qué clientes consumen cada endpoint (`web`, `mobile`, `mobile-ops`, etc.) y qué permisos RBAC requieren.
4. **Relaciones y `ShortResponse`**:
   - Qué 3 a 5 campos mínimos debe exponer en `ShortResponse<Entidad>Dto` cuando otros módulos lo referencien.
5. **Integraciones externas o eventos**:
   - Si dispara colas BullMQ, eventos `EventEmitter2`, MQTT o notificaciones.

## Paso 3: Implementación por capas
Seguir exactamente el estándar detallado en [nest-prisma-standards.md](references/nest-prisma-standards.md):
1. Carpetas en plural/kebab-case (`src/modules/<modulo-en-plural>/`) con subcarpetas `dtos/`, `interfaces/`, `mappers/`, `types/`.
2. `types/<entidad>.type.ts` usando `Prisma.validator` y `GetPayload`.
3. `dtos/` con `Create*Dto`, `Update*Dto extends PartialType(Create*Dto)` (incluyendo `isActive?: boolean` si aplica), `Filter*Dto` y `Response*Dto` + `ShortResponse*Dto` (sin `deletedAt`).
4. `mappers/<entidad>.mapper.ts` con métodos estáticos puros (`toDto`, `toDtoArray`, `toShortDto`).
5. `interfaces/<entidad>.interface.ts` y `<modulo>.service.ts` aplicando DRY en `getById` (reutilizado por `update` y `delete`), listados vacíos devolviendo `[]` (`200 OK`), consumo intermodular vía servicio propietario (no consultando tablas ajenas directo con Prisma salvo transacciones explícitas justificadas) y transacciones `$transaction` cuando haya múltiples escrituras.
6. `<modulo>.controller.ts` usando los decoradores del proyecto (`@GetEndpoint`, `@PostEndpoint`, `@PatchEndpoint`, `@DeleteEndpoint` con `clients`), guards de permisos y retornando `{ message, data }`.
7. Registrar el módulo en `app.module.ts` y agregar permisos/constantes en `src/common/constants/` si el proyecto los usa.

## Paso 4: Verificación y entrega
1. Crear `<modulo>.service.spec.ts` cubriendo camino feliz, `NotFoundException`, validaciones de duplicidad/dependencias y lógica propia.
2. Ejecutar `pnpm typecheck`, `pnpm lint` y `pnpm test -- <modulo>` (o el gestor equivalente del proyecto) y confirmar que todo pase en verde.
3. Generar la nota de `frontend-handoff` con los endpoints nuevos listos para que Frontend/Mobile los integre, y documentar el módulo con `module-docs` si corresponde.
