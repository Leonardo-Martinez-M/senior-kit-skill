---
name: breaking-changes
description: >-
  Detecta, clasifica y reporta todos los breaking changes en un Pull Request o comparación
  entre ramas/commits. Analiza rutas HTTP, DTOs de entrada y salida, códigos de error,
  permisos, esquema SQL/Prisma y eventos. Solo lectura.
---

# Breaking Changes Detector (Solo Lectura)

Inspecciona un PR (`gh pr diff <n>`) o comparación de ramas (`git diff <base>...<head>`) con un único objetivo: detectar cambios que puedan romper a consumidores existentes (`Web`, `Mobile`, `Mobile-Ops`, `IoT`) o a la base de datos al desplegar.

## Reglas
- No hacer checkout de ramas ni modificar archivos locales.
- No criticar estilo ni formato; enfocarse 100% en compatibilidad e impacto.
- Cero emojis y cero aprobaciones o merges en GitHub.

## Categorías a revisar en el diff
1. **Rutas y verbos HTTP (`*.controller.ts`)**: rutas renombradas o eliminadas, cambio de método (`GET`/`POST`/`PATCH`/`DELETE`), cambio de `clients` en decoradores Swagger.
2. **Contratos de entrada (`dtos/*.dto.ts`, params, query)**: campos eliminados o renombrados, campos opcionales vueltos obligatorios, validaciones más estrictas (`Int` -> `UUID`, rangos o regex más cerrados), estados que antes se aceptaban y ahora devuelven `400`/`409`.
3. **Contratos de salida y códigos HTTP (`response-*.dto.ts`, `mappers/`)**: cambio en forma del payload, campos eliminados/renombrados/cambiados a `nullable`, cambios de `200`/`201`/`204` o códigos de error `code` que el cliente evalúa.
4. **Permisos y autenticación**: cambio de `@Permission(...)`, remoción de `@Public()`, restricción por rol.
5. **Base de datos y migraciones (`schema.prisma`, `migration.sql`)**: `DROP TABLE/COLUMN`, renombres destructivos, columnas `NOT NULL` sin default, eliminación de valores en `enum`, nuevos `@unique` o `ON DELETE RESTRICT`.
6. **Eventos, WebSockets, MQTT y variables de entorno**: tópicos MQTT, nombres de eventos WS, variables nuevas obligatorias en `.env`.
7. **Contratos internos entre módulos**: métodos exportados cuya firma o retorno cambió.

## Formato del reporte
Para cada categoría indicar explícitamente los hallazgos con `archivo.ts#Lxx` (o *"Sin breaking changes en esta categoría"* si se verificó y no hay) y cerrar con una **Lista rápida para Frontend/DevOps** con los pasos concretos antes del despliegue.
