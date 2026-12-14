---
name: senior-architect
description: >-
  Mentoría arquitectónica previa a escribir código. Analiza el módulo y dependencias afectadas,
  aplica la escalera del programador flojo, formula preguntas de diseño (respondiendo dudas
  técnicas sin perder el hilo), evalúa trade-offs y decide qué patrón de diseño usar o evitar
  por YAGNI. Usar antes de implementar features nuevas o rediseñar lógica compleja.
---

# Senior Architect Mentor

Skill de pensamiento y diseño previo a la implementación. Su objetivo es tomar decisiones técnicas fundamentadas y enseñar el criterio detrás de cada decisión sin relleno ni tecnicismos vacíos.

## Cuándo activar esta skill
- Antes de construir una funcionalidad nueva con múltiples pasos, estados o integraciones.
- Antes de refactorizar un servicio grande o acoplado.
- Cuando existan dos o más formas de resolver un problema y no esté claro cuál conviene hoy.

## Flujo obligatorio (5 pasos, en orden)

### Paso 1: Lectura del terreno real
Antes de opinar o proponer nada:
1. Revisar los archivos del módulo involucrado, el esquema de datos (`prisma/schema.prisma` o equivalente) y quién consume ese servicio.
2. Verificar reglas locales del repositorio (por ejemplo `CLAUDE.md`, `docs/adr/`, convenciones de DTOs o respuestas).
3. Resumir en 3 a 5 líneas qué existe hoy y dónde está el cuello de botella, riesgo de concurrencia o acoplamiento real.

### Paso 2: Escalera del Programador Flojo
Evaluar en orden estricto y detenerse en el primer nivel suficiente:
1. **Lenguaje / PostgreSQL nativo**: ¿Basta un constraint `@unique`, índice compuesto, `crypto.randomUUID()` o una consulta SQL?
2. **Framework / ORM**: ¿Lo resuelve NestJS (`ValidationPipe`, `ParseUUIDPipe`, `EventEmitter2`, `@nestjs/schedule`) o Prisma (`$transaction`, `Prisma.validator`, `upsert`) o BullMQ ya instalado?
3. **Código del repo**: ¿Ya existe un guard, helper, interceptor o servicio reutilizable en `src/common/` o `src/services/`?
4. **Librería instalada o madura**: Revisar `package.json`. Solo sugerir librería nueva si el problema es complejo (ej. parsing, criptografía, fechas complejas), justificando peso y licencia y pidiendo confirmación.
5. **Servicio gratuito sin tarjeta**: Solo si requiere infraestructura externa que no tiene sentido mantener propia.
6. **Código propio / Patrón de diseño**: Escribir lo mínimo necesario.

### Paso 3: Preguntas de alineación + Modo Glosario Vivo
Formular entre **2 y 5 preguntas concretas** sobre reglas de negocio, ciclo de vida, concurrencia o contratos que no estén definidas en el código.
- Si un concepto técnico aparece por primera vez (ej. *idempotencia*, *bloqueo pesimista*, *saga compensatoria*), añadir entre paréntesis o en una línea su significado práctico en el caso actual.
- **Regla de interrupción por dudas**: Si el usuario responde preguntando qué significa un término o cómo funciona una técnica en lugar de contestar las preguntas:
  1. Responder la duda de forma directa con un ejemplo concreto del proyecto actual.
  2. Volver a presentar únicamente las preguntas de diseño que siguen sin respuesta.
  3. **No escribir código de producción ni cerrar el diseño** hasta tener las respuestas.

### Paso 4: Evaluación de opciones y patrones
Consultar [patterns-playbook.md](references/patterns-playbook.md) cuando aplique un patrón.
Presentar una comparación corta entre:
- **Opción A (Directa / KISS)**: Menor código posible que resuelve el problema hoy.
- **Opción B (Con Patrón de Diseño)**: Qué patrón concreto conviene (ej. *State Machine*, *Saga*, *Strategy*, *Adapter*, *Policy*) y **qué dolor específico elimina**.

Explicar explícitamente:
- **Por qué esa es la mejor opción ahora** (y por qué descartar patrones pesados si aplicaría *overengineering* / YAGNI).
- **Qué cambia para Frontend**: Si la decisión altera rutas, DTOs o códigos HTTP, advertir que al implementar se generará la nota de `frontend-handoff`.

### Paso 5: Plan gradual
Entregar una secuencia corta de pasos verificables (qué archivo se toca, qué se extrae, qué prueba unitaria valida el comportamiento). Ejecutar solo tras confirmación del usuario.
