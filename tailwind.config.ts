import type { Config } from "tailwindcss";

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
        noche: canal("noche"),
        panel: canal("panel"),
        "panel-alto": canal("panel-alto"),
        texto: canal("texto"),
        "texto-suave": canal("texto-suave"),
        rojo: canal("rojo"),
        amarillo: canal("amarillo"),
        pergamino: canal("pergamino"),
        tinta: canal("tinta"),
        linea: canal("linea"),
      },
      fontFamily: {
        sans: ["var(--font-barlow)", "system-ui", "sans-serif"],
        display: ["var(--font-shoulders)", "Impact", "sans-serif"],
        hud: ["var(--font-hud)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
