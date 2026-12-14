# Playbook Práctico de Patrones Backend (NestJS + Prisma + PostgreSQL)

Guía de criterio para decidir cuándo un patrón resuelve un problema real y cuándo solo agrega complejidad innecesaria.

Paleta estándar para diagramas Mermaid del kit:
- Entrada / Cliente: `#eff6ff` (borde `#3b82f6`)
- Dominio / Regla de negocio: `#f0fdf4` (borde `#22c55e`)
- Asíncrono / Externo (MQTT, Pasarelas, Colas): `#fffbeb` (borde `#f59e0b`)
- Error / Compensación: `#fef2f2` (borde `#ef4444`)
- Persistencia / Base de Datos: `#f5f3ff` (borde `#8b5cf6`)

---

## 1. State Machine Declarativa (Máquina de Estados)

- **Qué problema resuelve**: Evita decenas de `if/else` repartidos por todo el servicio verificando en qué estado puede pasar una entidad a otro estado. Hace imposible transiciones ilegales (por ejemplo, pasar un viaje `COMPLETED` a `ACTIVE` por un webhook atrasado).
- **Cuándo SÍ usarla**: Cuando una entidad tiene **4 o más estados** con transiciones estrictas y efectos secundarios al cambiar (vehículos, rentas, tareas operativas, estados de cobro).
- **Cuándo NO usarla (YAGNI)**: Si la entidad solo tiene `isActive: true | false` o dos estados simples.
- **Cómo implementarla limpio**: Un mapa inmutable `Record<EstadoActual, EstadoDestino[]>` o tabla de transiciones puras + auditoría en transacción + emisión de evento de dominio (`EventEmitter2`).

```mermaid
%%{init: {"theme": "base", "themeVariables": {"lineColor": "#64748b", "clusterBkg": "#f8fafc", "clusterBorder": "#cbd5e1", "fontSize": "13px"}}}%%
flowchart LR
    subgraph Entrada["Evento entrante"]
        Ev["UNLOCK_CONFIRMED / TIMEOUT / DOCKED"]:::client
    end
    subgraph SM["State Machine Pura"]
        Check{"Transición permitida\ndesde estado actual?"}:::guard
    end
    subgraph Out["Resultado"]
        Save["Update atómico + Audit log"]:::db
        Err["409 Conflict / Ignorar idempotente"]:::error
    end

    Ev --> Check
    Check -- "Sí" --> Save
    Check -- "No" --> Err

    classDef client fill:#eff6ff,stroke:#3b82f6,stroke-width:2px,color:#1e3a8a;
    classDef guard fill:#f0fdf4,stroke:#22c55e,stroke-width:2px,color:#14532d;
    classDef db fill:#f5f3ff,stroke:#8b5cf6,stroke-width:2px,color:#4c1d95;
    classDef error fill:#fef2f2,stroke:#ef4444,stroke-width:2px,color:#7f1d1d;
```

---

## 2. Saga con Acciones Compensatorias

- **Qué problema resuelve**: En PostgreSQL una `$transaction` hace rollback automático si algo falla. Pero si un flujo toca **Base de Datos + Broker IoT (MQTT) + Pasarela de Pago + Cola BullMQ**, PostgreSQL no puede deshacer un mensaje enviado a un candado ni un cobro hecho en Openpay.
- **Cuándo SÍ usarla**: Operaciones distribuidas en pasos donde un paso externo puede fallar o expirar después de haber guardado un estado intermedio en BD.
- **Cuándo NO usarla (YAGNI)**: Si toda la operación ocurre dentro de la misma base de datos PostgreSQL. Ahí basta `prisma.$transaction`.
- **Ejemplo real**: Iniciar renta: crea registro `PENDING_UNLOCK` -> envía comando MQTT -> programa job de timeout a 30s en BullMQ -> si el candado o dock no confirma, el job ejecuta la compensación (cancela renta, libera dock, notifica al usuario).

```mermaid
%%{init: {"theme": "base", "themeVariables": {"lineColor": "#64748b", "fontSize": "13px"}}}%%
flowchart TD
    S1["1. BD: Crear renta PENDING_UNLOCK"]:::db --> S2["2. MQTT: Desbloquear bici + Timeout 30s"]:::async
    S2 -- "Confirmado a tiempo" --> S3["3. BD: Activar renta IN_USE"]:::guard
    S2 -- "Fallo o Timeout 30s" --> C1["Compensar: Marcar FAILED + Liberar Dock + Notificar"]:::error

    classDef db fill:#f5f3ff,stroke:#8b5cf6,stroke-width:2px,color:#4c1d95;
    classDef async fill:#fffbeb,stroke:#f59e0b,stroke-width:2px,color:#78350f;
    classDef guard fill:#f0fdf4,stroke:#22c55e,stroke-width:2px,color:#14532d;
    classDef error fill:#fef2f2,stroke:#ef4444,stroke-width:2px,color:#7f1d1d;
```

---

## 3. Strategy + Policy / Specification

- **Qué problema resuelve**: Servicios gigantes llenos de ramas `if (tipo === 'A') ... else if (tipo === 'B') ...` para calcular reglas de negocio que cambian con el tiempo (tarifas, elegibilidad de reembolso, cálculo de penalizaciones, estrategias de cobro 3DS vs tarjeta guardada).
- **Cuándo SÍ usarla**: Cuando tienes **3 o más variantes** de una misma regla o cuando la regla financiera es compleja y necesita probarse unitariamente sin levantar media aplicación.
- **Cuándo NO usarla**: Si solo hay 2 casos simples de dos líneas; un `if` claro gana por legibilidad.
- **Beneficio clave**: Una *Policy* suele ser una función o clase pura sin dependencias de BD (`isEligibleForAutoRefund(subscription, now)`), testeable en milisegundos con Jest.

---

## 4. Adapter / Anti-Corruption Layer (ACL)

- **Qué problema resuelve**: Evita que los objetos raros, errores y nombres de campos de un proveedor externo (Openpay, Azure OCR, Google Maps, Firebase) se filtren por todos los módulos de tu backend. Si mañana cambias de proveedor de correo o pasarela, solo tocas el Adapter.
- **Cuándo SÍ usarla**: Al integrar cualquier API o SDK externo en `src/services/`.
- **Regla práctica**: El resto de tus módulos de negocio nunca debe importar tipos crudos del SDK de Openpay o Azure; debe hablar con interfaces y DTOs internos tuyos.

---

## 5. Idempotency Key + Bloqueo (Lock) en Concurrencia

- **Qué problema resuelve**: Doble clic en móvil, reintentos por red inestable o webhooks duplicados que llegan al mismo milisegundo y cobran dos veces o crean dos rentas para el mismo usuario.
- **Cuándo SÍ usarla**: Pagos, webhooks financieros, inicio de rentas, asignación exclusiva de activos.
- **Capas de defensa**:
  1. Clave única o `Idempotency-Key` guardada en BD con hash del request.
  2. Lock por usuario/recurso (`pg_advisory_xact_lock` dentro de transacción o lock en Redis con TTL) para serializar peticiones concurrentes del mismo usuario.
  3. Respuesta idempotente: si llega la misma clave con el mismo payload, devolver el resultado previo en lugar de cobrar de nuevo.

---

## 6. Pure Static Mapper + `Prisma.validator`

- **Qué problema resuelve**: Devolver entidades Prisma crudas filtra campos internos (`password`, `deletedAt`, tokens) y usar `any` rompe el tipado cuando cambia el `schema.prisma`.
- **Cómo aplicarlo**:
  - `SelectEntity = Prisma.validator<Prisma.EntitySelect>()({ ... })` define exactamente qué columnas viajan desde PostgreSQL (evita traer columnas pesadas innecesarias).
  - `EntityMapper.toDto(row)` convierte de forma pura y determinística al DTO público, y `EntityMapper.toShortDto(row)` expone solo 3-5 campos para relaciones en otros módulos (evita *overfetching*).

---

## 7. Value Objects Ligeros y Tipos de Dominio (Evitar Primitive Obsession)

- **Qué problema resuelve**: Pasar `number` o `string` sueltos por 10 funciones (`amount` en pesos vs centavos, `lat/lng`, seriales IoT sin validar formato) termina causando bugs silenciosos de cálculo o datos inválidos guardados en BD.
- **Cuándo SÍ usarlo**: Valores con reglas estrictas de dominio (dinero en centavos o `Decimal`, coordenadas GPS, rangos de tiempo, códigos normalizados).
- **Cuándo NO usarlo (YAGNI)**: En campos simples como `name` o `description` donde el DTO con `class-validator` ya cubre la validación de entrada; no crear clases wrapper pesadas si basta un *branded type* o helper puro de creación (`toCents()`, `assertValidCoordinates()`).

---

## 8. Separación Ligera Command vs Query (CQS Pragmático)

- **Qué problema resuelve**: Usar un único flujo pesado (cargado de locks, máquinas de estado e integraciones) para simples consultas de lectura vuelve lentos los listados y complica el código.
- **Cuándo SÍ usarlo**: Módulos complejos (como `rentals`, `subscription`, `transports`) donde leer listas o detalles solo requiere una proyección `Prisma.validator` rápida + `Mapper`, mientras que escribir (`startRental`, `createCharge`) exige validaciones de invariantes, locks y transacciones.
- **Cuándo NO usarlo (YAGNI)**: No montar dos bases de datos ni Event Sourcing completo salvo que el volumen de lectura/escritura realmente lo exija; basta separar métodos o sub-servicios de lectura proyectada vs comandos transaccionales en el mismo módulo.

---

## 9. Antipatrones frecuentes a detectar y frenar

| Antipatrón | Cómo se ve en el código | Por qué duele | Qué hacer en su lugar |
| :--- | :--- | :--- | :--- |
| **God Service** | Un archivo `.service.ts` de +800 líneas que valida, consulta BD, llama APIs externas, arma mensajes y programa colas. | Imposible de leer, alto riesgo de regresiones y tests eternos de mockear. | Extraer **Policies puras** (reglas), **Mappers** (transformación) y **Orquestadores/Pasos** pequeños por caso de uso. |
| **404 en listados vacíos** | `if (items.length === 0) throw new NotFoundException(...)` en un `GET /recursos`. | Un listado vacío es un estado válido; lanzar 404 rompe tablas y estados vacíos en Frontend. | Devolver `200 OK` con `[]`. Reservar `404` solo para búsqueda por ID específico (`GET /recursos/:id`). |
| **Try/Catch redundante** | `try { ... } catch (e) { throw e; }` o atrapar errores sin contexto devolviendo `500` donde debía ser `400/409`. | Oculta el código HTTP real y añade ruido visual. | Dejar que el `GlobalExceptionFilter` capture errores no esperados y lanzar excepciones HTTP explícitas de NestJS. |
| **N+1 en bucles** | Hacer `await prisma.algo.findFirst(...)` dentro de un `for` o `Promise.all(ids.map(...))` cuando basta una query. | Satura el pool de conexiones de PostgreSQL bajo carga. | Usar `include`/`select` o `where: { id: { in: ids } }` en una sola consulta. |
| **Abstracción prematura** | Crear interfaces genéricas `BaseRepository<T>` o Factories antes de tener 3 casos reales idénticos. | Añade archivos y capas que nadie entiende ni necesita. | Esperar a la **Regla de Tres** antes de abstraer. |
