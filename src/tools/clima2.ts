// clima.ts
import { tool } from "@langchain/core/tools";
import { z } from "zod";

async function getJson(url: string, params: Record<string, string>) {
  const res = await fetch(`${url}?${new URLSearchParams(params)}`, {
    signal: AbortSignal.timeout(8000), // no deja el bot colgado
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<any>;
}

function describirCielo(codigo: number): string {
  if (codigo === 0) return "despejado";
  if (codigo <= 3) return "parcialmente nublado o nublado";
  if (codigo <= 48) return "niebla";
  if (codigo <= 57) return "llovizna";
  if (codigo <= 67) return "lluvia";
  if (codigo <= 77) return "nieve";
  if (codigo <= 82) return "aguaceros";
  if (codigo <= 86) return "nevadas";
  return "tormenta";
}

export const climaTool = tool(
  async ({ ciudad, pais, dias }) => {
    try {
      // 1. Ciudad -> coordenadas
      const geo = await getJson("https://geocoding-api.open-meteo.com/v1/search", {
        name: ciudad,
        count: "1",
        language: "es",
        countryCode: pais ?? "CO",
      });
      const lugar = geo.results?.[0];
      if (!lugar) {
        return `No encontré "${ciudad}" en ${pais ?? "CO"}. Pide al usuario que confirme ciudad y país.`;
      }

      // 2. Coordenadas -> pronóstico
      const { current, daily } = await getJson("https://api.open-meteo.com/v1/forecast", {
        latitude: String(lugar.latitude),
        longitude: String(lugar.longitude),
        current: "temperature_2m,weather_code",
        daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
        timezone: "auto",
        forecast_days: String(dias ?? 3),
      });

      return JSON.stringify({
        lugar: [lugar.name, lugar.admin1, lugar.country].filter(Boolean).join(", "),
        ahora: `${current.temperature_2m} °C, ${describirCielo(current.weather_code)}`,
        pronostico: daily.time.map((fecha: string, i: number) => ({
          fecha,
          cielo: describirCielo(daily.weather_code[i]),
          min: `${daily.temperature_2m_min[i]} °C`,
          max: `${daily.temperature_2m_max[i]} °C`,
          prob_lluvia: `${daily.precipitation_probability_max[i]} %`,
        })),
      });
    } catch {
      return "El servicio de clima no respondió. Díselo al usuario y no inventes datos.";
    }
  },
  {
    name: "consultar_clima",
    description:
      "Consulta el clima actual y el pronóstico de una ciudad. " +
      "Úsala para preguntas sobre temperatura, lluvia o si llevar paraguas.",
    schema: z.object({
      ciudad: z.string().describe("Solo el nombre de la ciudad, p. ej. 'Cali'"),
      pais: z
        .string()
        .length(2)
        .optional()
        .describe("Código de país de 2 letras, p. ej. 'ES'. Por defecto, 'CO'."),
      dias: z
        .number()
        .int()
        .min(1)
        .max(7)
        .optional()
        .describe("Días de pronóstico, contando hoy (1 a 7). Por defecto, 3."),
    }),
  }
);