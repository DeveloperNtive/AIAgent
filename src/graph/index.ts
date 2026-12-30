import {
    StateGraph,
    MessagesAnnotation,
    MemorySaver,
    END
} from "@langchain/langgraph";

import {
    ToolNode,
    toolsCondition
} from "@langchain/langgraph/prebuilt";

import { tools } from "../tools/index.js";
import { chatbot } from "../nodes/chatbot.node.js";
import { guardrail } from "../nodes/guardrail.node.js";

const toolNode = new ToolNode(tools);

function routeAfterChatbot(
    state: typeof MessagesAnnotation.State
) {
    return toolsCondition(state) === "tools" ? "tools" : "guardrail";
}

const graphBuilder = new StateGraph(MessagesAnnotation)
    .addNode("chatbot", chatbot)
    .addNode("tools", toolNode)
    .addNode("guardrail", guardrail)
    .addEdge("__start__", "chatbot")
    .addConditionalEdges("chatbot", routeAfterChatbot)
    .addEdge("tools", "chatbot")
    .addEdge("guardrail", END);

const memory = new MemorySaver();

export const graph = graphBuilder.compile({
    checkpointer: memory
});
