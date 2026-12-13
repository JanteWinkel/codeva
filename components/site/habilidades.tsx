"use client";

import { useState } from "react";

const proyectos = {
  cc: "Cuota Clara",
  sochi: "Tienda SochibyF&J",
  terrazas: "Portal Terrazas de Vista Azul",
  tr4: "TR4 LLC",
  web: "Este portfolio",
} as const;

type Proyecto = keyof typeof proyectos;

const grupos: { nombre: string; items: [string, Proyecto[]][] }[] = [
  {
    nombre: "Frontend y mobile",
    items: [
      ["React", ["cc", "sochi", "terrazas", "web"]],
      ["React Native", ["cc"]],
      ["Expo", ["cc"]],
      ["Next.js", ["sochi", "terrazas", "web"]],
      ["JavaScript", ["cc", "sochi", "terrazas", "web"]],
      ["HTML5", ["sochi", "terrazas", "web"]],
      ["CSS3", ["sochi", "terrazas", "web"]],
      ["Tailwind CSS", ["sochi", "web"]],
      ["PWA", ["cc"]],
    ],
  },
  {
    nombre: "Backend",
    items: [
      ["Node.js", ["cc"]],
      ["Express", ["cc"]],
      ["Prisma ORM", ["cc"]],
      ["REST APIs", ["cc", "sochi"]],
      ["JWT", ["cc"]],
      ["Strapi", ["sochi"]],
    ],
  },
  {
    nombre: "Bases de datos",
    items: [
      ["PostgreSQL", ["cc", "sochi"]],
      ["MongoDB", []],
    ],
  },
  {
    nombre: "DevOps y nube",
    items: [
      ["Docker", ["cc"]],
      ["Coolify", ["cc"]],
      ["Git / GitHub", ["cc", "tr4", "sochi", "terrazas", "web"]],
      ["CI/CD", ["cc"]],
      ["Linux", ["cc"]],
      ["Cloudflare", ["cc"]],
      ["Hetzner", ["cc"]],
    ],
  },
  {
    nombre: "Integraciones",
    items: [
      ["Web Push", ["cc"]],
      ["Resend / SMTP", ["cc"]],
      ["PDF con Chrome headless", ["cc"]],
      ["APIs externas", ["terrazas"]],
    ],
  },
];

export default function Habilidades() {
  const [elegida, setElegida] = useState("PostgreSQL");
  const usos = grupos.flatMap((g) => g.items).find(([n]) => n === elegida)?.[1] ?? [];

  return (
    <section id="herramientas" className="border-t">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">Herramientas</h2>
        <p className="mt-4 max-w-[40rem] text-lg text-tinta-suave">Elige una para ver en qué proyecto la usé.</p>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_18rem] lg:gap-16">
          <div className="space-y-8">
            {grupos.map((g) => (
              <div key={g.nombre}>
                <p className="text-sm font-medium text-tinta-suave">{g.nombre}</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {g.items.map(([nombre]) => {
                    const activa = nombre === elegida;
                    return (
                      <li key={nombre}>
                        <button
                          type="button"
                          onClick={() => setElegida(nombre)}
                          aria-pressed={activa}
                          className={`rounded-md border px-3 py-1.5 text-sm transition-colors duration-150 active:scale-[0.97] ${
                            activa
                              ? "border-tinta bg-tinta text-papel"
                              : "border-linea hover:border-tinta/50"
                          }`}
                        >
                          {nombre}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          <aside aria-live="polite" className="self-start border-l-2 border-verde pl-5 lg:sticky lg:top-24">
            <p className="text-2xl font-semibold tracking-tight">{elegida}</p>
            {usos.length > 0 ? (
              <>
                <p className="mt-3 text-sm text-tinta-suave">La usé en:</p>
                <ul className="mt-2 space-y-1.5">
                  {usos.map((p) => (
                    <li key={p}>{proyectos[p]}</li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="mt-3 text-tinta-suave">Todavía no aparece en los proyectos de esta página.</p>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
