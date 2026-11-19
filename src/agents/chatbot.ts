import { SystemMessage } from "@langchain/core/messages";
import { tools } from "../tools/index.js";
import { llm } from "./llm.js";

export const llmWithTools = llm.bindTools(tools);