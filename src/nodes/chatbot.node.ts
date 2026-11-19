import { SystemMessage } from "@langchain/core/messages";
import { MessagesAnnotation } from "@langchain/langgraph";
import { llmWithTools } from "../agents/chatbot.js";

export async function chatbot(
    state: typeof MessagesAnnotation.State
) {
    const response = await llmWithTools.invoke([
        new SystemMessage(
            "Eres un asistente que utiliza herramientas cuando sea necesario."
        ),
        ...state.messages
    ]);

    return {
        messages: [response]
    };
}