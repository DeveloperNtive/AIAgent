// fechaHora.ts
import { tool } from "@langchain/core/tools";
import { z } from "zod";

export const fechaHoraTool = tool(
  async ({ zona_horaria }) => {
    const zona = zona_horaria || "America/Bogota";
    const ahora = new Date();

    try {
      const local = new Intl.DateTimeFormat("es-CO", {
        dateStyle: "full",
        timeStyle: "short",
        timeZone: zona,
      }).format(ahora);

      return JSON.stringify({ zona, local, utc: ahora.toISOString() });
    } catch {
      return JSON.stringify({
        error: `Zona horaria no válida: "${zona}". Usa el formato IANA, p. ej. America/Bogota.`,
      });
    }
  },
  {
    name: "obtener_fecha_hora",
    description:
      "Devuelve la fecha y hora actuales. Úsala siempre que la respuesta dependa " +
      "de hoy, de la hora o de fechas relativas como 'mañana' o 'el próximo viernes'.",
    schema: z.object({
      zona_horaria: z
        .string()
        .optional()
        .describe("Zona horaria IANA, p. ej. 'Europe/Madrid'. Por defecto, 'America/Bogota'."),
    }),
  }
);