import { ChatOllama } from "@langchain/ollama";
import {
  StateGraph,
  MessagesAnnotation,
  START,
  END,
} from "@langchain/langgraph";

import {
  SystemMessage,
  HumanMessage,
} from "@langchain/core/messages";

// Configuración de Qwen3
const model = new ChatOllama({
  model: "qwen3:8b",
  temperature: 0,
  baseUrl: "http://localhost:11434",
});

// Nodo del agente
async function chatbot(
  state: typeof MessagesAnnotation.State
) {
  const response = await model.invoke([
    new SystemMessage(
      "Eres un asistente experto en desarrollo de software."
    ),
    ...state.messages,
  ]);

  return {
    messages: [response],
  };
}

// Construcción del grafo
const graph = new StateGraph(MessagesAnnotation)
  .addNode("chatbot", chatbot)
  .addEdge(START, "chatbot")
  .addEdge("chatbot", END)
  .compile();

// Ejecutar
async function main() {
  const result = await graph.invoke({
    messages: [
      new HumanMessage(
        "Explícame cómo funciona Redis como caché."
      ),
    ],
  });

  console.log(result.messages.at(-1)?.content);
}

main().catch(console.error);