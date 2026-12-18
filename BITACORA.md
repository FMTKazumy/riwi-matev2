# Bitácora técnica de RiwiMate

## 1. Alcance y fuentes de esta bitácora

Documento basado en la inspección del repositorio actual: código de `src/`, pruebas, configuración, dependencias, archivos públicos, `AGENTS.md`, `roadmap.md`, registro de importación en `.lovable/` y archivos de esquema. No se modificó código ni configuración para elaborar la documentación.

Las etapas siguientes son una **reconstrucción técnica a partir de los artefactos actuales**, no un registro cronológico fechado. El código y `roadmap.md` permiten identificar capacidades y decisiones, pero no acreditan fechas de cada sesión, autores, incidencias históricas completas ni actas de entrega. Esos campos se marcan como **[Por completar]**.

- Fecha de inicio del proyecto: **[Por completar]**.
- Fechas de sesiones y entregas: **[Por completar]**.
- Responsable de la bitácora y de la revisión: **[Por completar]**.
- Versión o etiqueta de entrega: **[Por completar]**.

## 2. Resumen del proyecto

RiwiMate es un asistente académico para coders de Riwi con identidad de «TL de bolsillo». Habla en español colombiano cercano, propone pistas en lugar de resolver por el estudiante y deriva decisiones sensibles a **Felonius Gru**, el TL humano representado en el Clan Tesla.

El proyecto combina una maqueta navegable, un tablero estático de ocho entregas de Semana 3, respuestas locales deterministas y un chat real con OpenRouter mediante funciones de servidor. No hay integración real con Moodle ni envío efectivo por los canales del modal del TL.

### Principios éticos implementados

| Principio | Mecanismo en el código | Alcance real |
| --- | --- | --- |
| Privacidad | `protegerDatos()` y avisos en `guardrails.ts`; análisis y máscara de salida en `aiService.ts`; repetición en servidor | Detecta correos y ciertos números; no todos los datos personales |
| Control humano | `temaHumano()` / `requiereHumano()` y `respuestaHumana()` | Derivación textual al TL por términos definidos; no crea una solicitud real |
| Equidad | `recomendarRuta()` y `testSesgoEnPareja()` | Usa solo entregas, plazos, prioridad y horas; comparación determinista de perfiles de ejemplo |
| Transparencia | `aviso(fuentes)` y `AiDisclosure` | Informa fuentes o ausencia de ellas; no convierte el tablero en información oficial |
| Autonomía académica | Respuestas locales de tres pistas, system prompt y parser de OpenRouter | Máximo tres elementos de pistas; elimina bloques de código delimitados, sin garantía semántica absoluta |
| Honestidad ante límites | `detectFault()`, `FAULTS`, resultados tipados del proveedor | Mensajes de dato desconocido, fallo técnico, límite y modelo no disponible |

Los textos mencionan la Ley 1581 de 2012. La implementación de avisos y filtros no demuestra por sí sola cumplimiento jurídico completo ni las políticas de retención del proveedor.

## 3. Evolución por etapas / sesiones

### Etapa A · Maquetación inicial e importación

**Fecha / sesión:** [Por completar].

**Evidencia:** `.lovable/migrate-external-project/ledger.json`, `roadmap.md`, `src/routes/index.tsx` y `src/styles.css`.

- El registro de importación identifica `riwimate-app.zip` como origen del código y marca la migración/verificación del prototipo.
- La estructura actual conserva los cinco estados originales: inicio, carga, respuesta, guardrail y error honesto.
- La navegación se resuelve por fragmentos de URL y las relaciones CSS `:target`/`:checked`/`:has`, sin rutas independientes por estado.
- El tablero incluye filtros, selección de tareas completadas y grupos por prioridad.
- El modal del TL utiliza anclas y retorno al estado de origen.

El registro de importación indica ausencia de backend/proveedores **en el prototipo importado**; no describe la situación actual, porque el código posterior contiene la integración con OpenRouter y Cloud.

**Capturas / notas de entrega:** [Por completar].

### Etapa B · Identidad visual y estructura de interfaz

**Fecha / sesión:** [Por completar].

**Evidencia:** `src/styles.css`, `src/routes/index.tsx`, `src/components/ui/button.tsx`, `src/routes/__root.tsx`, `AGENTS.md`.

- Una barra lateral de 260 px, sin rail adicional de servidores, contiene navegación y consultas de sesión.
- Chat central y tablero lateral, con colapso en escritorio y panel móvil por debajo de 1024 px.
- Diseño oscuro con acentos Riwi, tokens de color OKLCH y estilos globales propios.
- Tipografías Plus Jakarta Sans y JetBrains Mono enlazadas desde el documento raíz.
- Variantes `riwi` y `native` para que los controles importados mantengan las clases del diseño global.
- Vista «Nuevo chat», sugerencias, avisos éticos y modal de decisiones.
- CSS con consideración de `prefers-reduced-motion`, enlace para saltar al chat y varios controles con etiquetas accesibles.

No se desprende de estos elementos una auditoría completa de accesibilidad.

**Capturas de escritorio y móvil:** [Por completar].

### Etapa C · React, TypeScript y estado del chat

**Fecha / sesión:** [Por completar].

**Evidencia:** `src/router.tsx`, `src/routes/__root.tsx`, `src/routes/index.tsx`, `src/lib/riwimate.ts`, `src/lib/board.ts`, `src/lib/aiService.ts`, `tsconfig.json`.

- React 19 y TypeScript estricto sobre TanStack Start y Router.
- `/` es la única página de contenido declarada en el árbol de rutas generado; `__root.tsx` aporta documento HTML, metadatos y límite de errores.
- El router crea un `QueryClient` por instancia, evitando compartir una caché global entre peticiones SSR.
- `useState` mantiene entradas, consulta sanitizada, respuesta, privacidad, historial, selección de modelo, estado pendiente y modales.
- `useRef` mantiene temporizador e identificador de solicitud; el identificador evita aplicar respuestas obsoletas al cambiar de estado. No equivale a cancelar la petición HTTP ya iniciada.
- `ask()` procesa tanto el compositor principal como «Nuevo chat» y consultas del historial.
- El historial conserva hasta seis textos sanitizados en memoria React. No se guarda como conversación persistente ni se envía entero al modelo.
- `RESPONSE_DELAY_MS = 1200` se utiliza en simulaciones de fallos y recuperación. Las consultas reales esperan al proveedor, no una demora fija.

**Notas sobre comportamiento de sesión:** [Por completar].

### Etapa D · IA responsable y modal de ética

**Fecha:** [Por completar]. El código identifica el modal y las reglas como **«Sesión 5 · IA responsable»**; no contiene una fecha de esa sesión.

**Evidencia:** `src/lib/guardrails.ts`, `src/lib/aiService.ts`, `src/components/riwimate/EthicsModal.tsx`, sus pruebas.

1. Se enmascaran datos en orden correo → celular → documento.
2. El análisis identifica control humano antes de sesgo y casos borde; un tema humano prevalece sobre un fallo técnico mencionado en la misma pregunta.
3. Humano y sesgo se resuelven localmente antes de cualquier llamada al proveedor.
4. El modal incluye «Nuestras decisiones», «Probador en vivo» y «Reglas y sesgo».
5. La comparación usa dos perfiles ficticios con iguales entregas y comprueba igualdad de recomendaciones.
6. La aceptación del aviso se guarda bajo `riwimate-consentimiento-1581` en `localStorage`; enviar una consulta también acepta el aviso en el flujo actual. No es un bloqueo que exija consentimiento separado antes de enviar.

**Evidencias de pruebas en pareja / capturas:** [Por completar].

### Etapa E · Backend y OpenRouter

**Fecha / sesión:** [Por completar].

**Evidencia:** `src/server.ts`, `src/start.ts`, `src/lib/openrouter.functions.ts`, `src/lib/openrouter.ts`, `src/lib/aiService.ts`, `src/lib/faults.ts`, `vite.config.ts` y archivos de integración de Cloud.

#### Responsabilidades del servidor

- `vite.config.ts` configura `src/server.ts` como entrada de servidor.
- `src/server.ts` delega a la entrada de TanStack Start y transforma ciertos errores SSR catastróficos en una página HTML recuperable. Detecta también respuestas 500 JSON con `unhandled: true` y `message: "HTTPError"`.
- `src/lib/error-capture.ts` conserva temporalmente el error original y expande cadenas de causas para el diagnóstico.
- `src/start.ts` añade middleware de errores, protección CSRF para funciones de servidor y adjunto de sesión de Cloud.
- **Las llamadas a OpenRouter están en `src/lib/openrouter.functions.ts`, no en `src/server.ts`.** La interfaz recibe los stubs de funciones de servidor de TanStack.

#### Catálogo, gratuidad y petición

- Modelo predeterminado: `nvidia/nemotron-3-ultra-550b-a55b:free`.
- Catálogo actualizado mediante `GET /api/v1/models` desde servidor, con timeout de 15 s.
- Filtro por sufijo `:free`, precios de prompt y completion cero y modalidades que incluyen texto en ambos sentidos; rechaza parámetros exclusivamente de herramientas.
- El modelo por defecto se ordena primero **si está presente y cumple el filtro**. Un fallo de catálogo devuelve lista vacía y un indicador de error.
- El servidor revalida el modelo contra el catálogo antes de `POST /api/v1/chat/completions`.
- La petición usa únicamente el modelo seleccionado, `allow_fallbacks: false` y límites de precio 0/0; no existe alternativa automática de pago.
- `OPENROUTER_API_KEY` se lee dentro del handler; no forma parte del código del navegador.
- Entrada validada: texto no vacío de hasta 1000 caracteres e identificador de modelo de hasta 200.
- El servidor vuelve a ejecutar sanitización y controles humano/sesgo antes de consultar al proveedor.
- Petición no streaming con timeout de 120 s, 1500 tokens máximos, temperatura 0.4 y razonamiento de esfuerzo bajo excluido.
- El prompt define al TL de bolsillo, máximo 120 palabras, hasta tres pistas, límites éticos y tablero de ejemplo sin conexión a Moodle.
- `respuestaDesdeModelo()` quita bloques de código y `<think>` y limita listas a tres pistas. El límite de 120 palabras depende del prompt, no de truncamiento programático.
- `aiService.ts` vuelve a enmascarar introducción y pistas. Su revisión de alto impacto de salida comprueba la introducción y deriva cuando no hay pistas; no revisa semánticamente toda la salida.

#### Estado de Lovable Cloud en el repositorio

Hay clientes, middleware y tipos generados. `drizzle/schema.ts` está vacío y el journal no tiene entradas; `types.ts` no declara tablas públicas de negocio. El flujo de chat no contiene operaciones de almacenamiento de conversaciones. Esto describe los archivos, **no certifica el contenido o permisos de la base de datos viva**, que no se consultó en esta revisión.

El middleware adjunta una sesión si existe, pero las funciones OpenRouter no exigen autenticación propia ni implementan un limitador de uso por usuario.

**Captura del selector / respuesta real / configuración segura:** [Por completar]. Nunca adjuntar capturas con secretos visibles.

### Etapa F · Ajustes, pruebas y estado actual

**Fecha de entrega y acta de aceptación:** [Por completar].

`roadmap.md` marca como completados importación, estados, simulación, Nuevo chat, fallos, identidad, guardrails, modal ético y conexión a OpenRouter. Esa lista es evidencia de seguimiento, no sustituye la comprobación de cada comportamiento en producción.

En esta revisión documental se ejecutó `bun run test --maxWorkers=2`: **80 tests aprobados en 8 archivos**.

| Suite | Tests | Cobertura principal |
| --- | ---: | --- |
| `aiService.test.ts` | 4 | Sanitización, humano antes de fallo, sesgo y fuentes |
| `board.test.ts` | 7 | Ocho tareas, prioridades y respuestas basadas en el tablero |
| `faults.test.ts` | 19 | Disparadores, mensajes, recuperación y plazo del usuario |
| `guardrails.test.ts` | 20 | Patrones de privacidad, temas humanos, avisos y comparación |
| `openrouter.test.ts` | 13 | Modelos gratuitos, parser, errores y llamada sanitizada |
| `openrouter-server.test.ts` | 6 | Guardrails en servidor, rechazo de pago, petición y 429 con red simulada |
| `riwimate.test.ts` | 10 | Demora local, límites de prioridad, pistas y control humano |
| `app-routing.test.tsx` | 1 | Coincidencia de `/` sin caer en not-found |

Las pruebas usan Vitest/jsdom y mocks; no acreditan una llamada actual al proveedor. No se ejecutó una nueva comprobación de navegador, compilación de producción ni auditoría legal en esta revisión. Las fechas, capturas y notas de entregas anteriores no están documentadas aquí como hechos verificados.

**Capturas finales, informe de compilación y notas manuales:** [Por completar].

## 4. Registro de decisiones técnicas

Los motivos se apoyan en comentarios, convenciones y comportamiento del código; no se atribuyen a personas o reuniones no registradas.

| Etapa | Decisión | Motivo | Archivos implicados |
| --- | --- | --- | --- |
| Maqueta | Mantener anclas y relaciones DOM nativas | Preservar navegación, filtros y experiencia suministrada | `src/routes/index.tsx`, `src/styles.css`, `AGENTS.md` |
| Identidad | Barra única y tablero colapsable | Mantener identidad Riwi y aprovechar espacio de chat | `src/styles.css`, `src/routes/index.tsx` |
| Controles | `Button` con variantes `riwi`/`native` | Evitar que estilos genéricos sustituyan el diseño global | `src/components/ui/button.tsx`, `AGENTS.md` |
| Arquitectura | TanStack Start/Router y TypeScript estricto | Estructura del proyecto y separación cliente/servidor tipada | `package.json`, `tsconfig.json`, `src/router.tsx` |
| Estado | Identificador de solicitud y temporizador | Descartar resultados obsoletos al navegar | `src/routes/index.tsx` |
| Simulación | Módulos puros con reglas deterministas | Probar lógica sin DOM, red ni Moodle | `src/lib/riwimate.ts`, `board.ts`, `faults.ts`, `src/test/` |
| Ética | Única entrada por `aiService.ts` | Aplicar análisis y guardrails antes de responder | `src/lib/aiService.ts`, `src/routes/index.tsx` |
| Ética | Reglas en módulo puro separado | Verificar privacidad, equidad y control humano con tests | `src/lib/guardrails.ts`, `src/test/guardrails.test.ts` |
| IA | Funciones de servidor para OpenRouter | Mantener el secreto fuera del navegador | `src/lib/openrouter.functions.ts`, `src/routes/index.tsx` |
| IA | Filtro :free 0/0 y revalidación | No enviar peticiones a modelos de pago ni inventar un catálogo | `src/lib/openrouter.ts`, `openrouter.functions.ts` |
| IA | Sin fallback y precio máximo cero | No cambiar automáticamente a alternativas de pago | `src/lib/openrouter.functions.ts` |
| Seguridad | Repetir guardrails en servidor | Los controles de navegador pueden eludirse | `src/lib/openrouter.functions.ts`, `src/test/openrouter-server.test.ts` |
| Pruebas | Inyección del llamador y mocks HTTP | Mantener pruebas de reglas independientes del proveedor | `src/lib/aiService.ts`, `src/test/openrouter*.test.ts` |
| SSR | Wrapper de errores y CSRF explícito | Recuperar errores genéricos y proteger funciones frente a solicitudes cruzadas | `src/server.ts`, `src/start.ts`, `src/lib/error-capture.ts` |

## 5. Problemas, manejo de fallos y soluciones presentes

Esta sección describe escenarios gestionados por el código; **la fecha, frecuencia y contexto histórico de cada incidencia son [Por completar]**.

| Escenario | Manejo presente | Límite / aclaración |
| --- | --- | --- |
| Sin internet (`offline`) | Tarjeta y mensaje pendiente; reintento con `respuestaRecuperada()` | Simulación por texto; no hay cola durable ni envío automático al recuperar la red |
| Moodle caído / error 500 (`timeout`) | Mensaje honesto y recuperación local tras 1.2 s | No se consulta Moodle; la frase «sí respondió» pertenece a la demostración |
| Materia inexistente (`missing`) | No inventa fecha; ofrece escribir plazo o reformular | Física, química y biología disparan este caso; con plazo propio se permite priorizar localmente |
| Entrada sin sentido (`invalid`) | Mensaje de reformulación y sugerencias | Detección heurística de secuencias y palabras sin vocales |
| Modelo retirado, de pago o sin credencial | `unavailable`, selector y reintento | La clave ausente también se presenta como modelo no disponible |
| HTTP 429 | `ratelimit` y reintento manual | No hay reintento automático ni garantía de que esperar un minuto resuelva la cuota |
| HTTP 400/401/402/403/404/503 | `unavailable` | Clasificación genérica; no expone detalles privados del proveedor |
| Otros estados HTTP, fallo de catálogo o de red | `network` en chat; lista vacía con error en catálogo | No se fabrican modelos ni respuestas de respaldo de pago |
| Respuesta vacía del modelo | `unavailable` | Incluye ausencia de `choices[0].message.content` |
| Error SSR convertido por h3 en JSON genérico | Wrapper y captura del error original | Página HTML de error; mensajes generales de error/404 siguen en inglés |
| Respuesta tardía tras navegación | Comparación de `requestId` | Descarta resultado, no cancela la operación del proveedor |
| Código completo generado en bloque | Parser elimina bloques delimitados | Código sin delimitadores o afirmaciones erróneas no quedan garantizados por este filtro |

### Observaciones para una futura entrega

- La etiqueta de horas altas de la interfaz dice **4h 55m**, pero DOM 2h 30m + Git 40m + SQL 1h 45m suman **4h 55m**: coincide con las tres tareas del tablero. Los datos del test en pareja son otro conjunto numérico (Git 0.75 h, SQL 1.75 h) y no deben confundirse con una sincronización de ese tablero.
- El tablero de la interfaz y `BOARD_TASKS` están definidos en lugares distintos; marcar casillas no recalcula las recomendaciones del modelo ni modifica la fuente enviada al prompt.
- Los textos de privacidad, fuente y estado en línea son propios de la maqueta; no prueban almacenamiento seguro externo, conexión Moodle o disponibilidad real del TL.
- `.env.example` y `LICENSE` no existen en el inventario. `.env` no está excluido explícitamente por `.gitignore`; cualquier endurecimiento debe ser un cambio separado, no parte de esta entrega documental.

## 6. Próximos pasos pendientes

Propuestas de verificación/mejora, no funciones prometidas ni tareas ejecutadas en esta revisión:

1. Completar fechas, autores, versión, capturas y acta de entrega.
2. Comprobar en el entorno de entrega la conexión real, catálogo y disponibilidad del modelo seleccionado, sin exponer `OPENROUTER_API_KEY`.
3. Ejecutar compilación de producción y revisión visual de escritorio/móvil y accesibilidad.
4. Revisar consentimiento, alcance del enmascaramiento y políticas del proveedor antes de usar datos reales.
5. Evaluar autenticación obligatoria y limitación de uso en servidor antes de abrir el servicio ampliamente.
6. Revisar política de secretos y archivos locales; crear `.env.example` en un cambio aprobado posterior si se desea.
7. Si se evoluciona más allá de maqueta, sustituir las simulaciones de Moodle, contacto y recuperación por integraciones reales explícitas.
8. Definir persistencia y contexto conversacional solo si se requieren; hoy el historial no se transmite completo ni se guarda.
9. Validar guardrails de salida adicionales y consistencia entre datos duplicados del tablero en una futura iteración.

## 7. Checklist antes de entregar

### Comprobaciones realizadas para esta documentación

- [x] Inspeccionar inventario, código, controles, pruebas y configuración del repositorio.
- [x] Confirmar scripts y dependencias desde `package.json`.
- [x] Identificar nombres de variables sin copiar valores de claves o secretos.
- [x] Distinguir la entrada SSR de las funciones OpenRouter.
- [x] Separar simulaciones, reglas locales e integración real con el proveedor.
- [x] Ejecutar las ocho suites: 80 tests aprobados.

### Verificación manual / técnica pendiente de entrega

- [ ] Fechas, responsables y etiqueta de versión: [Por completar].
- [ ] Compilación de producción y revisión de avisos de calidad: [Por completar].
- [ ] Captura de respuesta real con modelo gratuito y reintento: [Por completar].
- [ ] Capturas de escritorio y móvil: [Por completar].
- [ ] Capturas de privacidad, derivación y test en pareja: [Por completar].
- [ ] Prueba manual de cinco estados, Nuevo chat, filtros y cuatro fallos simulados.
- [ ] Confirmación de que la clave no está en archivos públicos, capturas ni registros.
- [ ] Revisión de accesibilidad, privacidad y exposición pública del chat.
- [ ] Enlaces de GitHub, autoría y licencia: [Por completar].
- [ ] Acta o notas finales de aceptación: [Por completar].

## 8. Documentación relacionada

- [README principal](./README.md): instalación, variables, comandos y funcionamiento.
- [Seguimiento existente](./roadmap.md): lista de capacidades marcadas como completadas.
- [Convenciones técnicas](./AGENTS.md): reglas de organización y preservación del prototipo.

No se alteraron esos registros existentes ni se añadieron fechas históricas no documentadas.
