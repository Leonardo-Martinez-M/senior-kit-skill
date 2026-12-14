---
name: db-migration
description: >-
  Flujo seguro y controlado para modificar schema.prisma y generar migraciones PostgreSQL
  con dos puntos de aprobación obligatorios (diff de esquema y revisión de SQL para evitar
  pérdida de datos o locks peligrosos). Compatible con Prisma 6.
---

# DB Migration (Cambio Seguro en Prisma + PostgreSQL)

Usar cada vez que una tarea requiera modificar `prisma/schema.prisma`, crear o ajustar índices, enums, llaves foráneas o tablas.

## Reglas críticas
- Respetar la versión de Prisma instalada en el proyecto (si es Prisma 6 con `prisma-client-js`, no aplicar sintaxis de Prisma 7/8 ni mover configuración fuera de `schema.prisma`).
- **No ejecutar `prisma format`** si reformatea modelos que no forman parte de la tarea (ensucia el diff). Alinear manualmente solo las líneas modificadas.
- Nunca ejecutar `prisma migrate reset` ni `prisma db push` sin confirmación explícita, ni correr `migrate dev` contra staging o producción.
- Nunca editar una migración ya aplicada en entornos compartidos.

## Flujo en 6 pasos con 2 altos obligatorios

### Paso 1: Análisis de impacto
1. Leer los modelos afectados en `prisma/schema.prisma` y buscar todos los servicios, mappers y types que los consumen (`rg`).
2. Evaluar y reportar riesgos concretos:
   - Columnas nuevas `NOT NULL` sin `@default` sobre tablas con datos existentes.
   - Renombres de columnas o tablas (Prisma genera `DROP + ADD` por defecto, lo que borra datos).
   - Eliminación de valores de `enum` o cambios de tipo de dato.
   - Foreign keys faltantes de `@@index` o restricciones `ON DELETE RESTRICT` / `@unique`.
   - Consistencia de `deletedAt`, `@map("snake_case")` y `@@map("snake_case")`.

### Paso 2: Edición del esquema y ALTO 1
1. Aplicar únicamente los cambios necesarios en `prisma/schema.prisma`.
2. Proponer el nombre de migración en snake_case: `<accion>_<entidad>_<detalle>` (acciones: `create`, `add`, `remove`, `rename`, `alter`). Un cambio lógico por migración.
3. **ALTO 1**: Mostrar el diff de `schema.prisma` y el nombre de migración propuesto. Esperar aprobación del usuario antes de generar SQL.

### Paso 3: Generar SQL sin aplicar (`--create-only`)
Ejecutar:
```bash
pnpm prisma migrate dev --create-only --name <nombre>
```
*(En Windows: si `prisma generate` falla después por `EPERM`, avisar al usuario para detener `pnpm start:dev` un momento).*

### Paso 4: Auditoría SQL y ALTO 2
Leer el archivo `prisma/migrations/<timestamp>_<nombre>/migration.sql` generado y revisar:
- Si hubo renombres, editar el `migration.sql` antes de aplicarlo para reemplazar `DROP COLUMN / ADD COLUMN` por `ALTER TABLE "..." RENAME COLUMN "..." TO "...";` (Zero Data Loss).
- Si la tabla puede tener muchos registros, señalar si un `CREATE INDEX` o `ALTER TABLE` bloqueará escrituras (`LOCK`) o si requiere backfill previo.
- **ALTO 2**: Mostrar el SQL final al usuario y esperar su aprobación antes de aplicarlo.

### Paso 5: Aplicar y regenerar cliente/DBML
```bash
pnpm prisma migrate dev
pnpm prisma generate
```
*(Si el proyecto usa `prisma-dbml-generator`, `prisma generate` actualiza automáticamente `prisma/dbml/schema.dbml`; no editar ese DBML a mano).*

### Paso 6: Verificación
1. Correr `pnpm typecheck` y los tests de los módulos afectados.
2. Si el cambio de BD expone o altera campos en DTOs/endpoints, generar nota de `frontend-handoff` y recordar al usuario que `schema.prisma` y `prisma/migrations/` deben viajar en el mismo commit.
