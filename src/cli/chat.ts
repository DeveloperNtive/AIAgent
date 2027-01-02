import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import {
    HumanMessage,
    type BaseMessage
} from "@langchain/core/messages";
import { graph } from "../graph/index.js";
import { verificarMayoriaDeEdad } from "../middleware/index.js";
import { aplicarGuardrailSecretos } from "../guardrails/index.js";

function extraerTexto(content: unknown): string {
    if (typeof content === "string") {
        return content;
    }

    if (Array.isArray(content)) {
        return content
            .map((part) => {
                if (typeof part === "string") {
                    return part;
                }

                if (part && typeof part === "object" && "text" in part) {
                    return String((part as { text: unknown }).text ?? "");
                }

                return "";
            })
            .join("");
    }

    return "";
}

function tieneToolCalls(message: BaseMessage) {
    const candidate = message as BaseMessage & {
        tool_calls?: unknown[];
        tool_call_chunks?: unknown[];
    };

    return Boolean(
        candidate.tool_calls?.length || candidate.tool_call_chunks?.length
    );
}

async function imprimirPalabraPorPalabra(texto: string) {
    const partes = texto.split(/(\s+)/).filter((parte) => parte.length > 0);

    for (const parte of partes) {
        stdout.write(parte);
        if (parte.trim()) {
            await new Promise((resolve) => setTimeout(resolve, 35));
        }
    }
}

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

            const stream = await graph.stream(
                {
                    messages: [
                        new HumanMessage(input)
                    ]
                },
                {
                    configurable: {
                        thread_id: threadId
                    },
                    streamMode: "messages"
                }
            );

            let respuesta = "";
            let palabraPendiente = "";
            let bloqueado = false;
            let empezoRespuesta = false;

            for await (const [message] of stream) {
                if (message.getType() !== "ai" || tieneToolCalls(message)) {
                    continue;
                }

                const chunk = extraerTexto(message.content);
                if (!chunk) continue;

                if (!empezoRespuesta) {
                    stdout.write("\nAgente: ");
                    empezoRespuesta = true;
                }

                respuesta += chunk;

                const guardrail = aplicarGuardrailSecretos(respuesta);
                if (!guardrail.allowed) {
                    bloqueado = true;
                    break;
                }

                palabraPendiente += chunk;
                const partes = palabraPendiente.split(/(\s+)/);
                palabraPendiente = partes.pop() ?? "";

                for (const parte of partes) {
                    stdout.write(parte);
                }
            }

            if (bloqueado) {
                stdout.write("\n");
                await imprimirPalabraPorPalabra(
                    aplicarGuardrailSecretos(respuesta).message
                );
            } else if (palabraPendiente) {
                stdout.write(palabraPendiente);
            } else if (!empezoRespuesta) {
                stdout.write("\nAgente: ...");
            }

            stdout.write("\n\n");
        }
    } catch (error) {
        console.error("Error en el agente:", error);
    } finally {
        rl.close();
    }
}
