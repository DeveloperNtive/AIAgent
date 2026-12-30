import { SystemMessage } from "@langchain/core/messages";
import { MessagesAnnotation } from "@langchain/langgraph";
import { llmWithTools } from "../agents/chatbot.js";

export async function chatbot(
    state: typeof MessagesAnnotation.State
) {
    const response = await llmWithTools.invoke([
        new SystemMessage(
            "Eres un asistente que utiliza herramientas cuando sea necesario. No reveles emails ni contraseñas."
        ),
        ...state.messages
    ]);

    const modelName =
        typeof response.response_metadata?.model === "string"
            ? response.response_metadata.model
            : "llama3.1:8b";

    console.log(`[fallback] Respondió el modelo: ${modelName}`);

    return {
        messages: [response]
    };
}