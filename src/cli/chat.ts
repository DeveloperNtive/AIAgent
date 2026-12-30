import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { HumanMessage } from "@langchain/core/messages";
import { graph } from "../graph/index.js";
import { verificarMayoriaDeEdad } from "../middleware/index.js";

export async function chat() {

    const rl = createInterface({
        input: stdin,
        output: stdout
    });

    const threadId = "cli-session";

    console.log("🤖 Agente iniciado. Escribe 'exit' para salir.\n");

    try {
        while (true) {

            const input = await rl.question("Tú: ");

            if (input.trim().toLowerCase() === "exit") {
                console.log("Agente finalizado.");
                break;
            }

            if (!input.trim()) continue;

            const edad = await rl.question("Edad: ");
            const middleware = verificarMayoriaDeEdad(edad);

            if (!middleware.allowed) {
                console.log(`\n${middleware.message}\n`);
                continue;
            }

            const response = await graph.invoke(
                {
                    messages: [
                        new HumanMessage(input)
                    ]
                },
                {
                    configurable: {
                        thread_id: threadId
                    }
                }
            );

            const lastMessage = response.messages.at(-1);

            console.log("\nAgente:", lastMessage?.content, "\n");
        }
    } catch (error) {
        console.error("Error en el agente:", error);
    } finally {
        rl.close();
    }
}
