import { ChatOllama } from "@langchain/ollama";
import { createAgent, tool } from "langchain";
import * as z from "zod";

const weatherTool = tool(
  ({ location }) => `It's always sunny in ${location}!`,
  {
    name: "get_current_weather",
    description: "Get the current weather in a given location",
    schema: z.object({
      location: z
        .string()
        .describe("The city and state, e.g. San Francisco, CA"),
    }),
  },
);

const model = new ChatOllama({
  model: "qwen3",
});

const agent = createAgent({
  model,
  tools: [weatherTool],
});

const result = await agent.invoke({
  messages: [
    {
      role: "user",
      content:
        "What's the weather like today in San Francisco? Ensure you use the 'get_current_weather' tool.",
    },
  ],
});

const answer = result.messages.at(-1);
console.log(answer && "text" in answer ? answer.text : answer);
