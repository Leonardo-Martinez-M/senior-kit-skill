---
name: frontend-handoff
description: >-
  Genera una guía breve, clara y lista para compartir con el equipo de Frontend o Mobile
  cada vez que una refactorización, ajuste o feature nueva cambie contratos de API:
  endpoints, métodos, parámetros, tipos de datos, campos agregados/eliminados, errores o eventos.
---

# Frontend Handoff (Comunicación Clara de Cambios de API)

Usar automáticamente al finalizar cualquier cambio que no sea puramente lógica interna y afecte lo que consume Frontend Web, Mobile o Mobile-Ops.

## Cuándo debe dispararse
- Se agregó, renombró o eliminó un endpoint.
- Cambió el verbo HTTP o un query/path parameter.
- Se agregó, eliminó, renombró o cambió el tipo/nulabilidad de un campo en Request o Response.
- Cambió un código HTTP (`400` -> `409`) o un código de error estructurado (`code`).
- Cambió un permiso `@Permission`, visibilidad por `ApiClient` o payload de WebSocket.

## Principios de redacción
- Escribir como para un compañero de Frontend que necesita integrar esto en 5 minutos sin leer código de NestJS.
- Sin relleno, sin emojis, sin jerga interna de Prisma o base de datos.
- Mostrar siempre **Antes vs. Después** y un **JSON real** listo para copiar.

## Plantilla de salida

```markdown
## Actualización de API para Frontend — <Módulo / Cambio>

**Clientes afectados:** Web / Mobile / Mobile-Ops  
**Resumen:** Qué cambió y por qué, en máximo 2 líneas.

### 1. Cambios en Endpoints y Contratos

| Qué cambió | Antes | Después | Acción requerida en Frontend |
| :--- | :--- | :--- | :--- |
| Ruta / Campo / Tipo | `...` | `...` | Qué ajustar en el cliente |

### 2. Ejemplo de Request y Response actualizados

**Request:**
```http
PATCH /api/v1/...
Content-Type: application/json
Authorization: Bearer <token>

{
  "campoNuevo": "valor"
}
```

**Response exitosa (`200 OK`):**
```json
{
  "statusCode": 200,
  "success": true,
  "message": "...",
  "data": {
    "id": 1
  }
}
```

### 3. Errores nuevos o modificados a manejar en UI

| Código HTTP | `code` (si aplica) | Cuándo ocurre | Qué mostrar / hacer en pantalla |
| :--- | :--- | :--- | :--- |
| `409 Conflict` | `...` | ... | Mensaje o flujo sugerido |

### 4. Checklist rápido de integración
- [ ] Actualizar tipo/interfaz del request/response en el cliente.
- [ ] Verificar manejo del estado vacío o nuevo error en la vista afectada.
```
