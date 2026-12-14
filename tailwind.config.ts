import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const canal = (nombre: string) => `rgb(var(--${nombre}) / <alpha-value>)`;

export default {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Edición
        fondo: canal("fondo"),
        superficie: canal("superficie"),
        marfil: canal("marfil"),
        suave: canal("suave"),
        acento: canal("acento"),
        // Heredados por las piezas de "fuera del código" y el mapa
        noche: canal("fondo"),
        panel: canal("superficie"),
        "panel-alto": canal("superficie-alta"),
        texto: canal("marfil"),
        "texto-suave": canal("suave"),
        rojo: canal("acento"),
        amarillo: canal("amarillo"),
        pergamino: canal("pergamino"),
        tinta: canal("tinta"),
        linea: canal("linea"),
      },
      fontFamily: {
        sans: ["var(--font-hanken)", "system-ui", "sans-serif"],
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
        hud: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [animate],
} satisfies Config;
