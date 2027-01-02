import type { BaseLanguageModelInput } from "@langchain/core/language_models/base";
import type { AIMessageChunk } from "@langchain/core/messages";
import { RunnableLambda } from "@langchain/core/runnables";
import { tools } from "../tools/index.js";
import { primaryLlm, secondaryLlm } from "./llm.js";

const RETRY_ATTEMPTS = 3;

const primaryWithTools = primaryLlm.bindTools(tools).withRetry({
    stopAfterAttempt: RETRY_ATTEMPTS,
    onFailedAttempt: () => {
        console.warn("[retry] Reintentando el modelo principal qwen3...");
    }
});

const secondaryWithTools = secondaryLlm.bindTools(tools).withRetry({
    stopAfterAttempt: RETRY_ATTEMPTS,
    onFailedAttempt: () => {
        console.warn("[retry] Reintentando el modelo secundario llama3.1:8b...");
    }
});

const primaryWithSimulatedFailure = RunnableLambda.from(
    async (input: BaseLanguageModelInput): Promise<AIMessageChunk> => {
        await primaryWithTools.invoke(input, {
            tags: ["nostream"]
        });

        console.warn(
            "[fallback] Error simulado: el modelo principal qwen3 no está disponible."
        );
        throw new Error(
            "Simulated error: la respuesta del modelo principal qwen3 falló."
        );
    }
);

export const llmWithTools = primaryWithSimulatedFailure.withFallbacks([
    secondaryWithTools
]);
