# Checklist de Auditoría NestJS + Prisma

## 1. Concurrencia, transacciones e idempotencia
- ¿Hay dos o más escrituras dependientes (`create` + `update`) fuera de `prisma.$transaction`?
- ¿Se valida existencia/disponibilidad fuera de la transacción y luego se escribe (ventana TOCTOU / condición de carrera)?
- ¿Los flujos de cobro o webhooks duplicados están protegidos con `Idempotency-Key`, `@unique` o bloqueo?
- ¿Las llamadas a APIs externas o colas (`Openpay`, `MQTT`, `Firebase`) ocurren **fuera** de la transacción de BD para no agotar conexiones del pool?

## 2. Consultas Prisma y rendimiento
- ¿Existen consultas dentro de bucles `for` / `Promise.all` (problema N+1) que puedan resolverse con `include`, `select` o `{ in: ids }`?
- ¿Faltan filtros `deletedAt: null` en lecturas o conteos de entidades con soft delete?
- ¿Las consultas de listados traen columnas pesadas o relaciones completas sin `select` o `take/skip`?
- ¿Los `where` frecuentes tienen `@@index` en `prisma/schema.prisma`?

## 3. Seguridad, RBAC y validación
- Si el controlador usa `@Permission(...)`, ¿tiene `@UseGuards(PermissionsGuard)` a nivel de clase o método?
- ¿Algún endpoint `@Public()` expone datos privados o permite mutaciones peligrosas?
- ¿Los parámetros de ruta tienen `ParseIntPipe` / `ParseUUIDPipe` y los query params numéricos usan `@Type(() => Number)`?
- ¿Algún DTO de respuesta filtra `password`, `deletedAt`, tokens o entidades Prisma crudas?

## 4. Lógica de negocio, errores y contratos
- ¿Los listados vacíos devuelven `[]` con `200 OK` en vez de lanzar `404 NotFoundException`?
- ¿El borrado de padres verifica dependencias activas antes de aplicar Tombstone?
- ¿Al borrar con Tombstone se libera la clave única y se purgan archivos en Storage si existen?
- ¿Hay `try/catch` vacíos, silenciosos o que convierten un error `4xx` conocido en `500`?

## 5. Mantenibilidad y pruebas
- ¿El servicio supera ~500 líneas mezclando reglas de cálculo, orquestación, mapeo e integraciones?
- ¿Existen pruebas `.spec.ts` para el camino feliz, errores esperados y casos borde del dominio?

## 6. Observabilidad y resiliencia operacional
- ¿Los logs estructurados (Pino) incluyen contexto (`correlationId`, `rentalId`, `userId`) sin exponer contraseñas, tokens JWT, tarjetas ni PII sensible?
- ¿Las llamadas HTTP/SDK externas (`axios`, pasarelas, OCR) tienen timeout explícito para no colgar workers ni peticiones?
- ¿Los workers/listeners (`BullMQ`, `MQTT`, `EventEmitter2`) manejan reintentos idempotentes y cierre limpio?
