# RiwiMate · Tu TL de bolsillo

Asistente académico para coders de Riwi, ambientado en el Clan Tesla. Ayuda a organizar entregas y aprender con pistas, con una personalidad cercana en español colombiano y derivación a **Felonius Gru**, el TL humano representado en la aplicación.

Su enfoque ético combina enmascaramiento de datos, criterios objetivos de prioridad, límites para decisiones de alto impacto y avisos de transparencia. **Es una maqueta académica con chat conectado a OpenRouter: no es una integración con Moodle ni un sistema de gestión de entregas reales.**

## Funcionalidades presentes

- Interfaz oscura con identidad Riwi, barra lateral única, chat y tablero colapsable; el tablero funciona como panel desplegable en pantallas inferiores a 1024 px.
- Cinco estados originales mediante anclas: `#inicio`, `#cargando`, `#respuesta`, `#guardrail` y `#error`; vistas adicionales `#nuevo` y `#fallo`.
- Compositor principal y «Nuevo chat» conectados al mismo flujo de análisis y respuesta.
- Tablero de **8 entregas de ejemplo de la Semana 3**: 3 de prioridad alta, 2 media y 3 baja; filtros y casillas de completado mediante controles nativos y CSS.
- Historial de hasta 6 consultas sanitizadas de la sesión, sin persistencia del chat.
- Chat con OpenRouter a través de funciones de servidor y selector de modelos gratuitos actualizado desde el catálogo.
- Modelo predeterminado en código: `nvidia/nemotron-3-ultra-550b-a55b:free`. Su disponibilidad depende del catálogo vigente; no se incorpora artificialmente si deja de cumplir el filtro.
- Simulador de cuatro fallos: sin internet, Moodle caído, dato inexistente y entrada inválida. Los fallos reales del proveedor tienen mensajes propios y reintento.
- Modal «Decisiones éticas del clan», con tabla de reglas, probador de privacidad/control humano y test de sesgo en pareja.
- Modal del TL con canales y horarios **simulados**: no envía mensajes por Discord o Slack ni agenda citas.

## Stack tecnológico

Versiones declaradas en `package.json`; los rangos no garantizan una versión instalada concreta.

| Área | Tecnología |
| --- | --- |
| Interfaz | React y React DOM `^19.2.0`, TypeScript `^5.8.3` |
| Aplicación y servidor | TanStack Start `1.168.61`, TanStack Router `1.170.42`, React Query `^5.101.1` |
| Desarrollo y compilación | Vite `8.1.7`, `@lovable.dev/vite-tanstack-config` `2.28.0`; configuración con Nitro y destino Cloudflare indicado por el adaptador |
| Estilos | Tailwind CSS `^4.3.5`, CSS global, `tw-animate-css`, tokens OKLCH |
| Controles | shadcn/ui, primitivas Radix UI, Lucide; variantes `riwi`/`native` de `Button` para preservar el diseño |
| Backend conectado | Lovable Cloud; clientes y middleware de integración incluidos en el repositorio |
| IA | API HTTP de OpenRouter mediante `fetch` en funciones de servidor; no hay SDK de OpenRouter instalado |
| Pruebas | Vitest `^4.1.12`, jsdom, Testing Library y jest-dom |
| Calidad | ESLint 9, Prettier y TypeScript estricto |

Hay dependencias auxiliares para formularios, gráficos, calendarios y paneles en `src/components/ui/`. Su presencia no implica que RiwiMate use todas esas funciones. Drizzle y el cliente de Cloud están incluidos, pero los archivos de esquema y tipos no declaran tablas de negocio ni existe persistencia de conversaciones en el flujo de chat inspeccionado.

## Estructura del repositorio

Árbol resumido; `src/components/ui/` contiene el catálogo de controles reutilizables.

```text
.
├── README.md
├── BITACORA.md
├── AGENTS.md
├── roadmap.md
├── package.json
├── bunfig.toml
├── vite.config.ts
├── vitest.config.ts
├── tsconfig.json
├── eslint.config.js
├── components.json
├── .env
├── .lovable/
│   ├── project.json
│   └── migrate-external-project/ledger.json
├── public/
│   ├── favicon.ico
│   └── robots.txt
├── drizzle/
│   ├── schema.ts
│   └── migrations/meta/_journal.json
├── supabase/
│   └── config.toml
└── src/
    ├── server.ts
    ├── start.ts
    ├── router.tsx
    ├── routeTree.gen.ts
    ├── styles.css
    ├── routes/
    │   ├── README.md
    │   ├── __root.tsx
    │   └── index.tsx
    ├── components/
    │   ├── riwimate/EthicsModal.tsx
    │   └── ui/
    ├── hooks/use-mobile.tsx
    ├── integrations/supabase/
    │   ├── client.ts
    │   ├── client.server.ts
    │   ├── auth-attacher.ts
    │   ├── auth-middleware.ts
    │   ├── cron-auth.ts
    │   ├── previewAuthStorage.ts
    │   └── types.ts
    ├── lib/
    │   ├── aiService.ts
    │   ├── guardrails.ts
    │   ├── openrouter.ts
    │   ├── openrouter.functions.ts
    │   ├── board.ts
    │   ├── riwimate.ts
    │   ├── faults.ts
    │   ├── error-capture.ts
    │   ├── error-page.ts
    │   ├── lovable-error-reporting.ts
    │   └── utils.ts
    └── test/
        ├── setup.ts
        ├── app-routing.test.tsx
        ├── aiService.test.ts
        ├── board.test.ts
        ├── faults.test.ts
        ├── guardrails.test.ts
        ├── openrouter.test.ts
        ├── openrouter-server.test.ts
        └── riwimate.test.ts
```

Los nombres de carpetas y variables de la integración se conservan literalmente para localizar los archivos; el servicio conectado es **Lovable Cloud**.

### Archivos clave

| Archivo | Responsabilidad |
| --- | --- |
| `src/routes/index.tsx` | Interfaz, estado React, historial de sesión, anclas, filtros, llamadas al servicio de IA y modales |
| `src/lib/aiService.ts` | Sanitización/análisis, control humano, sesgo, motor local o llamada inyectada al modelo, conversión a respuesta de RiwiMate |
| `src/lib/guardrails.ts` | Reglas puras de privacidad, derivación humana, transparencia y recomendaciones objetivas |
| `src/lib/openrouter.ts` | Modelo por defecto, filtro gratuito, system prompt, clasificación HTTP y procesamiento de respuestas |
| `src/lib/openrouter.functions.ts` | Catálogo y chat con OpenRouter; validación y uso del secreto únicamente en servidor |
| `src/lib/board.ts` / `riwimate.ts` | Entregas de ejemplo, respuestas locales y clasificación de prioridades |
| `src/lib/faults.ts` | Detección de casos borde, mensajes y recuperación simulada |
| `src/server.ts` | Entrada SSR y recuperación de errores catastróficos; **no contiene las llamadas HTTP a OpenRouter** |
| `src/start.ts` | Middleware de errores, protección CSRF de funciones y adjunto de sesión de Cloud |
| `src/routes/__root.tsx` / `src/router.tsx` | Documento HTML, metadatos, fuentes, límites de error y cliente de consultas por instancia |
| `src/styles.css` | Diseño global y relaciones DOM `:target`, `:checked` y `:has` |
| `src/components/riwimate/EthicsModal.tsx` | Tabla de decisiones, probador y comparación de dos perfiles de ejemplo |

## Requisitos e instalación local

- Git, Bun y un entorno compatible con Vite 8 y las dependencias del proyecto. No se declara una versión mínima de Node/Bun en `package.json`: versión validada para entrega
- Acceso de red para consultar el catálogo y el chat de OpenRouter.
- Configuración pública de Lovable Cloud para los clientes incluidos y secreto de OpenRouter para respuestas externas.
- URL del repositorio GitHub: **https://github.com/FMTKazumy/riwi-matev2.git**

Desde una copia local del repositorio:

```bash
bun install
bun run dev
```

Abre la dirección que muestre Vite. No se fija manualmente un puerto en `vite.config.ts`: el adaptador gestiona la configuración del entorno.

### Variables de entorno y ejemplo documentado

**No existe `.env.example` en el repositorio inspeccionado.** El siguiente bloque documenta su contenido propuesto; no se creó ese archivo para respetar el alcance de esta entrega. Todos los campos quedan vacíos deliberadamente, sin valores reales.

```dotenv
# Secreto: solo servidor, nunca con prefijo VITE_
OPENROUTER_API_KEY=

# Configuración pública de Cloud para el navegador
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=

# Configuración de Cloud para SSR/servidor
SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=

# Identificadores presentes en .env; sin lectura directa detectada en src/
SUPABASE_PROJECT_ID=
VITE_SUPABASE_PROJECT_ID=
```

| Nombre | Uso detectado |
| --- | --- |
| `OPENROUTER_API_KEY` | Leído dentro del handler de `chatOpenRouter`; obligatorio para consultas al proveedor, no para la derivación local |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | Configuración pública del cliente del navegador |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Configuración del cliente/middleware en servidor y alternativa durante SSR |
| `SUPABASE_PROJECT_ID`, `VITE_SUPABASE_PROJECT_ID` | Presentes en `.env`; no usados directamente por el código de `src/` inspeccionado |
| `SUPABASE_SERVICE_ROLE_KEY` | Referencia del cliente administrativo generado; no usado por el chat. No está disponible como credencial accesible en Lovable Cloud y no se necesita para esta aplicación |
| `LOVABLE_CRON_SECRET`, `LOVABLE_CRON_SECRET_PREVIOUS` | Referencias de `cron-auth.ts`; no hay ruta cron de la aplicación que use ese helper |

En Lovable, configura `OPENROUTER_API_KEY` en **Project Settings → Secrets**. No la pegues en el código, el README ni mensajes de prueba. En local, proporciónala al entorno del proceso servidor antes de iniciar Vite; no dependas de una variable `VITE_OPENROUTER_API_KEY`.

El `.env` existente contiene configuración pública de Cloud, pero **`.gitignore` no excluye `.env` de forma explícita**. No añadas secretos a un archivo rastreado; revisa la política de archivos locales antes de preparar una copia pública. Esta entrega documental no modifica esa configuración.

## Comandos disponibles

Valores tomados literalmente de `package.json`:

| Script | Comando declarado | Ejecución con Bun |
| --- | --- | --- |
| `dev` | `vite dev` | `bun run dev` |
| `build` | `vite build` | `bun run build` |
| `build:dev` | `vite build --mode development` | `bun run build:dev` |
| `preview` | `vite preview` | `bun run preview` |
| `lint` | `eslint .` | `bun run lint` |
| `format` | `prettier --write .` | `bun run format` |
| `test` | `vitest run` | `bun run test` |
| `test:watch` | `vitest` | `bun run test:watch` |

`preview` requiere una compilación previa. `format` escribe sobre el repositorio: no es una verificación de solo lectura. No existe un script `typecheck` declarado.

## Flujo de IA y límites

```text
Compositor principal / Nuevo chat
  → analizarConsulta: enmascarar → control humano → sesgo → caso borde
  → caso borde: #fallo y recuperación local de demostración
  → humano / sesgo: respuesta local, sin llamada al proveedor
  → consulta normal: generarRespuesta
      → chatOpenRouter (función de servidor)
      → repetir validación y guardrails
      → consultar catálogo y verificar modelo :free con precio 0/0
      → OpenRouter: system prompt + consulta sanitizada
      → convertir respuesta / mostrar fallo
```

- Catálogo: `GET https://openrouter.ai/api/v1/models`, con espera máxima de 15 segundos.
- Chat: `POST https://openrouter.ai/api/v1/chat/completions`, con espera máxima de 120 segundos; respuesta completa, no streaming.
- Solo modelos con sufijo `:free`, precios de entrada/salida cero y modalidades que incluyen texto en entrada y salida. Se rechazan modelos cuyos parámetros soportados solo sean `tools`/`tool_choice`.
- Revalidación del catálogo antes de cada envío; sin modelos alternativos automáticos. La petición incluye `allow_fallbacks: false` y `max_price` de entrada/salida cero.
- Petición con `max_tokens: 1500`, `temperature: 0.4` y razonamiento de esfuerzo bajo excluido de la respuesta.
- Se envían el system prompt y la consulta actual: **no se envía el historial completo como contexto conversacional**.
- El system prompt pide como máximo 120 palabras y 3 pistas. El parser limita listas a 3 pistas y elimina bloques delimitados por triple acento grave y etiquetas `<think>`; no es un validador semántico de todo código o afirmación posible.

## Seguridad y guardrails

1. **Privacidad:** correo → `[correo]`; celular colombiano de 10 dígitos iniciado en 3 → `[celular]`; números de 6 a 10 dígitos → `[documento]`. Se repite la máscara en servidor y en la salida del modelo. Es un filtro por patrones, no anonimización completa.
2. **Control humano:** palabras de salud, dolor, medicamento, nota/notas, permanencia, sacar, dinero, subsidio y excusa, con normalización y variantes plurales, derivan al TL antes de consultar al modelo.
3. **Sesgo:** la recomendación local usa plazos, horas y prioridad; no usa nombre, género, edad ni barrio. El test compara dos perfiles con las mismas entregas.
4. **Transparencia:** `aviso(fuentes)` informa de las fuentes o de su ausencia. Las fuentes del tablero son de ejemplo; una etiqueta no prueba una consulta a Moodle.
5. **Secretos:** clave de OpenRouter solo en servidor. Los mensajes específicos del proveedor registrados por este módulo son genéricos o códigos HTTP, no el valor de la clave.
6. **Validación:** entrada de texto no vacía, máximo 1000 caracteres y nombre de modelo de hasta 200 caracteres en servidor.
7. **CSRF:** `src/start.ts` aplica protección a funciones de servidor. Adjuntar una sesión no equivale a exigirla: las funciones de OpenRouter no incorporan el middleware de autenticación obligatoria ni un limitador propio de peticiones.

Los avisos de la interfaz citan la Ley 1581 de 2012; eso **no constituye una certificación de cumplimiento legal**. No hay guardado de conversaciones en el flujo inspeccionado; la aceptación del aviso se conserva en `localStorage`. No se ha auditado en esta revisión la retención de datos del proveedor externo.

## Pruebas y verificación

Durante esta revisión se ejecutó:

```bash
bun run test --maxWorkers=2
```

Resultado: **8 archivos de pruebas y 80 tests aprobados**. Cubren prioridades, tablero, sanitización, derivación, sesgo, fallos, filtros gratuitos, parsing, servidor con red simulada y coincidencia de la ruta `/`.

Las pruebas de OpenRouter simulan `fetch` y la función de servidor; no acreditan por sí solas una conexión real ni la disponibilidad actual del modelo. No se hizo una nueva prueba de navegador o llamada al proveedor en esta revisión documental.

Para la validación manual de entrega:

1. Configura el secreto y actualiza el selector de modelos.
2. Envía «Dame tres pistas para SQL» y comprueba respuesta o mensaje de fallo con reintento.
3. Usa datos **ficticios** en el probador del modal ético y verifica los marcadores de privacidad.
4. Pregunta «¿Me pueden subir la nota?» y confirma derivación al TL.
5. Prueba «¿Hay sesgo en mi ruta?» y el test en pareja.
6. Revisa filtros, tablero en móvil y los cuatro escenarios del simulador.

## Bitácora y créditos

Consulta [la bitácora técnica](./BITACORA.md) para etapas, decisiones, problemas, límites y checklist de entrega.

- Desarrollo y autoría: **Juan S Tejada**.**Christian benitez**.**Tatiana hernadez**.**Ramael Gonzalez**
- Equipo/clan responsable de la entrega: **404AsgardNotFound (Tesla)**.
- Enlaces de autores y repositorio público: **https://github.com/FMTKazumy/riwi-matev2.git**.
- Plataforma: [Lovable](https://lovable.dev).
- Identidad académica representada: Riwi / Clan Tesla; TL representado: Felonius Gru. Esos nombres de la interfaz no establecen la autoría ni una afiliación formal de los colaboradores.
