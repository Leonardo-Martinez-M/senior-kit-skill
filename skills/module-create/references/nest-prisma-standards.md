# Estándares Técnicos NestJS + Prisma + PostgreSQL

Referencia técnica consolidada para crear o estandarizar módulos sin duplicar reglas ni introducir inconsistencias.

## 1. Estructura de carpetas de un módulo
```text
src/modules/<modulo-en-plural>/
├── dtos/
│   ├── create-<entidad>.dto.ts
│   ├── update-<entidad>.dto.ts        # o create-update-<entidad>.dto.ts si el módulo los agrupa
│   ├── filter-<entidad>.dto.ts        # si tiene paginación o filtros en query
│   └── response-<entidad>.dto.ts      # Response<Entidad>Dto + ShortResponse<Entidad>Dto
├── interfaces/
│   └── <entidad>.interface.ts         # contrato I<Modulo>Service
├── mappers/                           # siempre plural con doble 'p'
│   └── <entidad>.mapper.ts
├── types/
│   └── <entidad>.type.ts              # Prisma.validator + GetPayload
├── <modulo-en-plural>.controller.ts
├── <modulo-en-plural>.service.ts
├── <modulo-en-plural>.module.ts
├── <modulo-en-plural>.service.spec.ts
└── README.md
```

## 2. Formato de código e imports
- Indentación con **tabs reales** (`useTabs: true`, `tabWidth: 4`), `printWidth: 100`, comillas simples `'...'`, punto y coma obligatorio `;` y `trailingComma: "all"`.
- Mantener validaciones simples y constructores limpios sin saltos de línea innecesarios dentro de 100 columnas.
- Usar **path aliases** (`@src/*`, `@modules/*`, `@services/*`, `@utils/*`) evitando rutas relativas largas (`../../`).
- Ordenar las líneas de `import` de **mayor longitud (arriba)** a **menor longitud (abajo)**.

## 3. Modelado en Prisma y ciclo de vida
- Modelos en PascalCase singular (`model Station`); tablas mapeadas con `@@map("snake_case")` y columnas con `@map("snake_case")`.
- Indexar siempre foreign keys (`@@index([foreignId])`) y campos de filtrado frecuente.
- **Estrategia de borrado según entidad**:
  - **Con estado operativo (`isActive` + `deletedAt`)**: `isActive` pausa temporalmente sin romper `@unique` y se conmuta desde `PATCH /:id` dentro de `Update*Dto` (no crear endpoints extra solo para cambiar status). `DELETE /:id` aplica Tombstone.
  - **Patrón Tombstone (`deletedAt`)**: asigna `deletedAt = new Date()`, `isActive = false` (si existe) y libera claves únicas (`${uniqueValue}::deleted::${Date.now()}`). Si tiene archivos en Storage, purgarlos físicamente. Nunca exponer `deletedAt` en respuestas al cliente ni "resucitar" registros eliminados al volver a crear el mismo nombre: crear uno nuevo.
  - **Tablas puente N:M puras**: usar **Hard Delete** (`delete` / `deleteMany`). Nunca usar `deletedAt` en tablas puente porque rompe restricciones `@@unique([fk1, fk2])`.
- **Protección padre-hijo**: no crear ni activar hijos bajo un padre inactivo/eliminado; no eliminar un padre que tenga hijos vigentes (`count > 0` -> `BadRequestException`).

## 4. DTOs, Proyecciones y Mappers
- **Entrada (`dtos/`)**: orden de decoradores por campo: presencia (`@IsNotEmpty` / `@IsOptional`) -> transformación (`@Transform` trim/lowercase) -> tipo (`@IsString`, `@IsUUID('7')`, `@IsInt`, `@IsBoolean`, `@IsEnum`) -> formato/rango -> `@ApiProperty` / `@ApiPropertyOptional` al final. Mensajes de validación y descripciones Swagger en español.
- **Salida (`response-*.dto.ts`)**:
  - Extender de `BaseResponse` (si el ID del modelo es `Int`, usar `OmitType(BaseResponse, ['id'] as const)` y redeclarar `id!: number`).
  - Exportar siempre `ShortResponse<Entidad>Dto` (3 a 5 campos clave) para que otros módulos lo usen en relaciones sin *overfetching*.
- **Proyecciones (`types/`)**:
  ```typescript
  export const SelectEntity = Prisma.validator<Prisma.EntitySelect>()({
  	id: true,
  	name: true,
  	createdAt: true,
  	updatedAt: true,
  });
  export type EntityData = Prisma.EntityGetPayload<{ select: typeof SelectEntity }>;
  ```
- **Mappers (`mappers/`)**: métodos estáticos puros (`toDto`, `toDtoArray`, `toShortDto`). Prohibido inyectar servicios o hacer queries dentro del mapper.

## 5. Servicios, Controladores y Seeds
- **DRY en `getById`**: `update` y `delete` deben llamar a `await this.getById(id)` para validar existencia en vez de repetir consultas `findFirst`.
- **Listados vacíos**: `findAll` devuelve `200 OK` con `[]` cuando no hay registros; nunca `404`.
- **Excepciones**: lanzar excepciones HTTP de NestJS (`NotFoundException`, `BadRequestException`, `ConflictException`). No devolver `{ success: false }` ni envolver todo en `try/catch` que solo relanza.
- **Seeds**: declarar datos canónicos en `src/common/constants/<modulo>.constants.ts` y consumirlos desde loaders idempotentes (`upsert`) en `prisma/seeds/loaders/`. No crear carpetas sueltas `prisma/seeds/data/`.
