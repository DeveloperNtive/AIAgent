import {
    StateGraph,
    MessagesAnnotation,
    MemorySaver
} from "@langchain/langgraph";

import {
    ToolNode,
    toolsCondition
} from "@langchain/langgraph/prebuilt";

import { tools } from "../tools/index.js";
import { chatbot } from "../nodes/chatbot.node.js";

const toolNode = new ToolNode(tools);

const graphBuilder = new StateGraph(MessagesAnnotation)
    .addNode("chatbot", chatbot)
    .addNode("tools", toolNode)
    .addEdge("__start__", "chatbot")
    .addConditionalEdges("chatbot", toolsCondition)
    .addEdge("tools", "chatbot");

const memory = new MemorySaver();

export const graph = graphBuilder.compile({
    checkpointer: memory
});