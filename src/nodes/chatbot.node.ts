import {
    AIMessageChunk,
    SystemMessage
} from "@langchain/core/messages";
import {
    MessagesAnnotation,
    type LangGraphRunnableConfig
} from "@langchain/langgraph";
import { llmWithTools } from "../agents/chatbot.js";

export async function chatbot(
    state: typeof MessagesAnnotation.State,
    config: LangGraphRunnableConfig
) {
    const stream = await llmWithTools.stream(
        [
            new SystemMessage(
                "Eres un asistente que utiliza herramientas cuando sea necesario. No reveles emails ni contraseñas."
            ),
            ...state.messages
        ],
        config
    );

    let response: AIMessageChunk | undefined;

    for await (const chunk of stream) {
        response = response ? response.concat(chunk) : chunk;
    }

    if (!response) {
        throw new Error("El modelo no devolvió una respuesta.");
    }

    return {
        messages: [response]
    };
}
