import { tool } from "@langchain/core/tools";
import { z } from "zod";

export const pokemonApi = tool(
    async ({ name }) => {
        const response = await fetch(
            `https://pokeapi.co/api/v2/pokemon/${name.toLowerCase()}`
        );

        if (!response.ok) {
            throw new Error("Pokemon no encontrado");
        }

        const data = await response.json();

        return {
            name: data.name,
            height: data.height,
            weight: data.weight,
            types: data.types.map(
                (item: any) => item.type.name
            ),
            moves: data.moves.map(
                (item: any) => item.move.name
            )
        };
    },
    {
        name: "pokemon_api",
        description: "Consulta información real de un pokemon mediante PokeAPI.",
        schema: z.object({
            name: z.string()
        })
    }
);