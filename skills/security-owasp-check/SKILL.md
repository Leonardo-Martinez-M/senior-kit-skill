---
name: security-owasp-check
description: >-
  Revisión de seguridad enfocada en OWASP API Top 10 para NestJS + Prisma: control de
  acceso BOLA/IDOR, rate limiting, firmas de webhooks, SQL crudo/PostGIS seguro, uploads
  y fuga de secretos o PII. Solo lectura.
---

# Security OWASP Check (Hardening de APIs NestJS + Prisma)

Inspección de solo lectura enfocada en vulnerabilidades explotables reales. No reportar estilo ni teoría sin impacto verificable en el código.

## 5 vectores obligatorios a verificar

1. **BOLA / IDOR (Broken Object Level Authorization)**:
   - ¿Cada endpoint con `:id` que opera sobre recursos de un usuario (rentas, tarjetas, direcciones, suscripciones, tickets) filtra en Prisma usando `userId` / `customUserId` del JWT (`@GetUser`) además del `id` del recurso?
   - ¿Un usuario autenticado puede ver o modificar datos de otro solo cambiando el ID de la URL?

2. **Autenticación, RBAC y Rate Limiting**:
   - ¿Todo controlador que usa `@Permission(...)` aplica `@UseGuards(PermissionsGuard)`?
   - ¿Cada `@Public()` está justificado y limitado?
   - ¿Endpoints críticos (login, registro, envío de OTP, pagos, webhooks públicos) tienen `@Throttle(...)` configurado sin `@SkipThrottle()` abusivo?

3. **Webhooks e integraciones externas**:
   - ¿Los endpoints de webhooks verifican firma criptográfica, token secreto o IP permitida antes de procesar?
   - ¿Manejan idempotencia ante reintentos duplicados de la pasarela o broker?

4. **Inyección SQL / PostGIS y validación de entrada**:
   - ¿Toda consulta cruda usa `prisma.$queryRaw` con template literal parametrizado? Prohibido `$queryRawUnsafe` con interpolación de variables.
   - ¿Los DTOs están protegidos con `ValidationPipe` (`whitelist: true, forbidNonWhitelisted: true`) y los parámetros de ruta usan `ParseIntPipe` / `ParseUUIDPipe`?

5. **Archivos, secretos y exposición de PII**:
   - ¿Los uploads (`multer`) validan tamaño máximo y MIME/extensión real?
   - ¿Los DTOs de respuesta y logs Pino excluyen `password`, hashes, tokens, secretos y datos sensibles innecesarios?

## Formato de salida
Listar únicamente hallazgos confirmados con `archivo.ts#Lxx`, vector OWASP afectado, cómo se explota y corrección mínima recomendada.
