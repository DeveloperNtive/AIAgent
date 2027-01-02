# AIAgent

Agente conversacional en TypeScript construido con **LangGraph** y **LangChain**.  
Orquesta modelos locales, tools, memoria, streaming, reintentos y una arquitectura de **fallback** para seguir respondiendo cuando el modelo principal falla.

Pensado como demo de ingeniería de agentes: no solo llama a un LLM, sino que controla el flujo, la resiliencia y la seguridad de la respuesta.

---

## Qué demuestra

- Orquestación de un agente con grafo de estados, no con un script lineal.
- Uso de tools con esquemas tipados y ejecución automática.
- Resiliencia: **retries** ante fallos transitorios y **fallback** a un segundo modelo.
- Controles de producto: middleware de mayoría de edad y guardrail de secretos.
- Experiencia de uso: memoria de conversación y respuesta en **streaming** palabra por palabra.

---

## Arquitectura

```mermaid
flowchart TD
    A[CLI: prompt del usuario] --> B[Middleware de edad]
    B -->|menor de 18 o edad inválida| C[Acceso denegado]
    B -->|mayor de edad| D[LangGraph]
    D --> E[Nodo chatbot]
    E --> F{¿Pidió tools?}
    F -->|Sí| G[ToolNode]
    G --> E
    F -->|No| H[Nodo guardrail]
    H --> I[Stream al usuario]

    E --> J[qwen3:8b + retries]
    J -->|error simulado / fallo| K[llama3.1:8b + retries]
```

Flujo resumido:

1. El usuario envía un prompt y confirma su edad.
2. El middleware bloquea el turno si no es mayor de edad.
3. El grafo llama al modelo principal `qwen3:8b`.
4. Si ese modelo falla, LangChain cambia al secundario `llama3.1:8b`.
5. Si el modelo pide una tool, el grafo la ejecuta y vuelve al chatbot.
6. Antes de cerrar el turno, el guardrail revisa que la respuesta no filtre emails ni contraseñas.
7. El CLI imprime la respuesta en streaming.

---

## Fallback y retries

La resiliencia está en dos capas.

| Capa | Mecanismo | Qué hace |
| --- | --- | --- |
| Modelo | `maxRetries: 3` en `ChatOllama` | Reintenta la llamada al proveedor si falla |
| Cadena | `.withRetry({ stopAfterAttempt: 3 })` | Reintenta el runnable con tools antes de rendirse |
| Fallback | `.withFallbacks([secondaryWithTools])` | Si el primario se agota, responde `llama3.1:8b` |

Hoy el primario fuerza un error simulado después de invocarlo. Eso permite demostrar el fallback de punta a punta: el grafo no se cae y el usuario recibe la respuesta del modelo secundario.

Ambos modelos están limitados a **100 tokens** (`numPredict: 100`) y trabajan con `temperature: 0`.

---

## LangGraph y LangChain usados en el proyecto

### LangGraph

| API | Uso |
| --- | --- |
| `StateGraph` | Define el grafo del agente |
| `MessagesAnnotation` | Estado conversacional basado en mensajes |
| `MemorySaver` | Checkpointer en memoria por `thread_id` |
| `ToolNode` | Ejecuta las tools pedidas por el modelo |
| `toolsCondition` | Decide si el turno va a tools o al guardrail |
| `END` | Cierra el grafo después del guardrail |
| `graph.stream(..., { streamMode: "messages" })` | Emite tokens del modelo hacia el CLI |
| `LangGraphRunnableConfig` | Propaga callbacks y contexto al nodo chatbot |

Nodos del grafo:

- `chatbot`: llama al LLM con tools y concatena el stream.
- `tools`: ejecuta la tool elegida.
- `guardrail`: bloquea o reemplaza una respuesta insegura.

### LangChain

| API | Uso |
| --- | --- |
| `ChatOllama` | Modelos locales `qwen3:8b` y `llama3.1:8b` |
| `bindTools()` | Expone las tools al modelo |
| `withRetry()` | Reintentos a nivel runnable |
| `withFallbacks()` | Cadena primario → secundario |
| `RunnableLambda` | Envuelve el fallo simulado del primario |
| `tool()` | Define tools ejecutables |
| `HumanMessage` / `SystemMessage` / `AIMessage` | Mensajes del chat |
| `AIMessageChunk.concat()` | Reconstruye la respuesta streamed |
| `RemoveMessage` | Quita del estado una respuesta bloqueada |

---

## Tools

Las tools se declaran con `@langchain/core/tools` y se validan con **Zod**.

| Tool | Qué resuelve |
| --- | --- |
| `pokemon_api` | Consulta PokéAPI y devuelve datos reales del Pokémon |
| `consultar_clima` | Geocoding + pronóstico con Open-Meteo |
| `clima` | Tool de ejemplo con respuesta fija |
| `obtener_fecha_hora` | Fecha y hora actual, con zona IANA |
| `buscar_usuario` | Busca un registro sintético en la base local |

---

## Seguridad y control

**Middleware de edad**  
Antes de responder, el CLI pide la edad. Si es menor de 18 o el valor no es válido, el prompt no llega al grafo.

**Guardrail de secretos**  
Revisa la salida del modelo. Si detecta un email o una contraseña de la base de demostración, elimina esa respuesta y la reemplaza por un mensaje de denegación.

**Datos de demo**  
`src/data/db.ts` contiene 50 registros sintéticos: nombre, usuario, contraseña, email, tarjeta y PIN. Sirven para probar tools y guardrails sin usar datos reales.

---

## Estructura

```text
src/
  agents/         Modelos, tools binding, retries y fallback
  cli/            Chat por consola y streaming
  data/           Base sintética
  graph/          StateGraph, memoria y ruteo
  guardrails/     Filtro de emails y contraseñas
  middleware/     Verificación de mayoría de edad
  nodes/          Nodos chatbot y guardrail
  tools/          Tools del agente
```

---

## Stack

- TypeScript + Node.js ESM
- LangGraph
- LangChain / LangChain Core
- `@langchain/ollama`
- Ollama
- Zod
- APIs públicas: PokéAPI y Open-Meteo

---

## Cómo ejecutarlo

Requisitos:

- Node.js 20+
- [Ollama](https://ollama.com) en `http://localhost:11434`
- Modelos locales:

```bash
ollama pull qwen3:8b
ollama pull llama3.1:8b
```

Instalación y arranque:

```bash
npm install
npm run bot
```

Ejemplos para probar:

- `¿Qué hora es?`
- `Háblame de Charizard`
- `¿Cómo está el clima en Cali?`
- Edad `16` para ver el middleware
- Pedir el email de un usuario para ver el guardrail

Durante la demo verás el fallback en consola:

```text
[fallback] Error simulado: el modelo principal qwen3 no está disponible.
```

La respuesta final la genera `llama3.1:8b` y se imprime en streaming.

---

## Scripts

| Script | Descripción |
| --- | --- |
| `npm run bot` | Inicia el agente en CLI |
| `npm run typecheck` | Valida tipos con `tsc --noEmit` |
| `npm run build` | Compila a `dist/` |
| `npm start` | Ejecuta la versión compilada |
