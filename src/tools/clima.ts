import { tool } from "@langchain/core/tools";
import { z } from "zod";

export const clima = tool(
    async ({ location }) => `Siempre es soleado en ${location}!`,
    {
        name: "clima",
        description: "Obtiene el clima de una ubicación.",
        schema: z.object({
            location: z.string().describe("La ciudad y el estado, e.g. San Francisco, CA"),
        })
    }
);