import { ChatOllama } from "@langchain/ollama";

export const llm = new ChatOllama({
    model: "qwen3",
    temperature: 0
});