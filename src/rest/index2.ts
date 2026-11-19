import { ChatOllama } from "@langchain/ollama";
import { tool } from "@langchain/core/tools";
import { ToolNode, toolsCondition } from "@langchain/langgraph/prebuilt";
import {
    StateGraph,
    MessagesAnnotation,
    START,
} from "@langchain/langgraph";
import { SystemMessage } from "@langchain/core/messages";
import { z } from "zod";

// 1. Modelo
const llm = new ChatOllama({
    model: "qwen3:8b",
    temperature: 0,
});

// 2. Crear una herramienta
const add = tool(
    async ({ a, b }) => {
        return a + b;
    },
    {
        name: "add",
        description: "Suma dos números.",
        schema: z.object({
            a: z.number(),
            b: z.number(),
        }),
    }
);

const pokemon = tool(
    async ({ name, type }) => {
        return `El pokemon ${name} es un pokemon de tipo ${type}.`;
    },
    {
        name: "pokemon",
        description: "Obtiene información de un pokemon.",
        schema: z.object({
            name: z.string(),
            type: z.string(),
        }),
    }
);
const pokemonApi = tool(
    async ({ name }) => {
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
        const data = await response.json();
        return `El pokemon ${name} es un pokemon de tipo ${data.types[0].type.name}. Sus habilidades son ${data.abilities.map((ability: any) => ability.ability.name).join(", ")}.`;
    },
    {
        name: "pokemon",
        description: "Obtiene información de un pokemon.",
        schema: z.object({
            name: z.string(),
        }),
    }
);

// 3. Registrar herramientas
const tools = [add, pokemon];

// 4. Asociar herramientas al modelo
const llmWithTools = llm.bindTools(tools);

// 5. Nodo del modelo
async function chatbot(
    state: typeof MessagesAnnotation.State
) {
    const response = await llmWithTools.invoke([
        new SystemMessage(
            "Eres un asistente que utiliza herramientas cuando sea necesario."
        ),
        ...state.messages,
    ]);

    return {
        messages: [response],
    };
}

// 6. Construir grafo
const graph = new StateGraph(MessagesAnnotation)
    .addNode("chatbot", chatbot)
    .addNode("tools", new ToolNode(tools))
    .addEdge(START, "chatbot")
    .addConditionalEdges("chatbot", toolsCondition)
    .addEdge("tools", "chatbot")
    .compile();

// 7. Ejecutar agente
async function main() {
    const result = await graph.invoke({
        messages: [
            {
                role: "user",
                content: "¿Cuánto es 250 multiplicado por 40? Utiliza la herramienta de suma para calcular 250 + 9750.",
            },
        ],
    });

    console.log(result.messages.at(-1)?.content);
}

// main().catch(console.error);

async function pokemon2() {
    const response = await graph.invoke({
        messages: [
            {
                role: "user",
                content: "Háblame de ditto. Quiero saber cuál es su tipo y qué características lo identifican y cuales son sus habilidades en lista separada por comas.",
            },
        ]
    });

    console.log(response.messages.at(-1)?.content);
    // console.log(response.messages);
}

pokemon2().catch(console.error);