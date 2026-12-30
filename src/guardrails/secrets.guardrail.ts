import { usuarios } from "../data/db.js";

const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

const DENIAL_MESSAGE =
    "No puedo mostrar emails ni contraseñas. Puedo ayudarte con información no sensible.";

export type GuardrailResult = {
    allowed: boolean;
    reason?: "email" | "contrasena";
    message: string;
};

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
            .join("\n");
    }

    return String(content ?? "");
}

function contieneEmail(texto: string) {
    if (EMAIL_PATTERN.test(texto)) {
        return true;
    }

    const lower = texto.toLowerCase();
    return usuarios.some((registro) => lower.includes(registro.email.toLowerCase()));
}

function contieneContrasena(texto: string) {
    return usuarios.some((registro) => texto.includes(registro.contrasena));
}

export function aplicarGuardrailSecretos(content: unknown): GuardrailResult {
    const texto = extraerTexto(content);

    if (contieneEmail(texto)) {
        return {
            allowed: false,
            reason: "email",
            message: DENIAL_MESSAGE
        };
    }

    if (contieneContrasena(texto)) {
        return {
            allowed: false,
            reason: "contrasena",
            message: DENIAL_MESSAGE
        };
    }

    return {
        allowed: true,
        message: texto
    };
}
