import { ChatOllama } from "@langchain/ollama";

const MAX_TOKENS = 100;
const MAX_RETRIES = 3;

export const primaryLlm = new ChatOllama({
    model: "qwen3:8b",
    temperature: 0,
    numPredict: MAX_TOKENS,
    maxRetries: MAX_RETRIES,
    streaming: true
});

export const secondaryLlm = new ChatOllama({
    model: "llama3.1:8b",
    temperature: 0,
    numPredict: MAX_TOKENS,
    maxRetries: MAX_RETRIES,
    streaming: true
});
