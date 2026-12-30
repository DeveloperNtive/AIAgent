import { ChatOllama } from "@langchain/ollama";

export const primaryLlm = new ChatOllama({
    model: "qwen3",
    temperature: 0
});

export const secondaryLlm = new ChatOllama({
    model: "llama3.1:8b",
    temperature: 0
});
