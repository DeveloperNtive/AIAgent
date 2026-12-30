export const MAYORIA_DE_EDAD = 18;

export type AgeMiddlewareResult = {
    allowed: boolean;
    message: string;
    edad?: number;
};

export function verificarMayoriaDeEdad(
    edadIngresada: string
): AgeMiddlewareResult {
    const edad = Number(edadIngresada.trim());

    if (!Number.isInteger(edad) || edad < 0) {
        return {
            allowed: false,
            message: "Debes ingresar una edad válida para continuar."
        };
    }

    if (edad < MAYORIA_DE_EDAD) {
        return {
            allowed: false,
            edad,
            message:
                "Acceso denegado: debes ser mayor de edad para recibir una respuesta."
        };
    }

    return {
        allowed: true,
        edad,
        message: "Edad verificada. Prompt permitido."
    };
}
