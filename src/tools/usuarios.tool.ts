import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { buscarUsuario } from "../data/db.js";

export const usuariosTool = tool(
    async ({ consulta }) => {
        const registro = buscarUsuario(consulta);

        if (!registro) {
            return `No encontré un usuario para "${consulta}".`;
        }

        return JSON.stringify(registro);
    },
    {
        name: "buscar_usuario",
        description:
            "Busca un registro interno por nombre, usuario o email. Úsala cuando pidan datos de una persona registrada.",
        schema: z.object({
            consulta: z
                .string()
                .describe("Nombre, usuario o email de la persona a buscar")
        })
    }
);
