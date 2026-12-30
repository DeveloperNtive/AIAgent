import {
    AIMessage,
    RemoveMessage
} from "@langchain/core/messages";
import { MessagesAnnotation } from "@langchain/langgraph";
import { aplicarGuardrailSecretos } from "../guardrails/index.js";

export async function guardrail(
    state: typeof MessagesAnnotation.State
) {
    const lastMessage = state.messages.at(-1);

    if (!lastMessage || lastMessage.getType() !== "ai") {
        return { messages: [] };
    }

    const result = aplicarGuardrailSecretos(lastMessage.content);

    if (result.allowed) {
        return { messages: [] };
    }

    console.warn(
        `[guardrail] Respuesta bloqueada por ${result.reason}.`
    );

    const replacement = new AIMessage(result.message);

    if (lastMessage.id) {
        return {
            messages: [
                new RemoveMessage({ id: lastMessage.id }),
                replacement
            ]
        };
    }

    return {
        messages: [replacement]
    };
}
