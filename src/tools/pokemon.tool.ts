import { tool } from "@langchain/core/tools";
import { z } from "zod";

export const pokemon = tool(
    async ({ name, type }) => {
        return `El pokemon ${name} es de tipo ${type}.`;
    },
    {
        name: "pokemon",
        description: "Obtiene información de un pokemon.",
        schema: z.object({
            name: z.string(),
            type: z.string()
        })
    }
);