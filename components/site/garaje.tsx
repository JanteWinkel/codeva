"use client";

import { useState } from "react";
import Image, { type StaticImageData } from "next/image";
import { ArrowUpRight } from "lucide-react";
import capCuota from "@/public/projects/cuota-clara.png";
import capElPlan from "@/public/projects/elplan.png";
import capSochi from "@/public/projects/ecommerce-sochi.png";
import capTerrazas from "@/public/projects/portal-terrazas.png";

type Proyecto = {
  nombre: string;
  donde: string;
  anios: string;
  imagen: StaticImageData;
  alt: string;
  queEs: string;
  queHice: string;
  stack: string[];
  url: string;
  dominio: string;
};

// En orden cronológico inverso. Ninguno pesa más que otro.
const proyectos: Proyecto[] = [
  {
    nombre: "Cuota Clara",
    donde: "Proyecto propio",
    anios: "2026 – hoy",
    imagen: capCuota,
    alt: "Página de inicio de Cuota Clara con el panel de administración y la app del propietario",
    queEs: "Un sistema para administrar condominios: cierre de mes, cobranza y recibos en USD y Bs a tasa BCV.",
    queHice:
      "Todo, de punta a punta: la app instalable, la API, la base de datos, el despliegue, la seguridad y los respaldos. Hoy lo usan dos condominios.",
    stack: ["React Native", "Expo", "Node.js", "Express", "Prisma", "PostgreSQL", "Docker"],
    url: "https://cuotaclara.app",
    dominio: "cuotaclara.app",
  },
  {
    nombre: "elPlan",
    donde: "En TR4 LLC",
    anios: "abr – oct 2026",
    imagen: capElPlan,
    alt: "Página de elPlan con la app mostrando comercios de Margarita",
    queEs:
      "Una app que conecta comercios, emprendedores y servicios de la Isla de Margarita. Está en App Store y Google Play, con más de 1.000 comercios registrados y miles de usuarios.",
    queHice:
      "Desarrollé pantallas, componentes y nuevas funcionalidades de la app, con revisiones de código y entregas por ciclo junto al equipo.",
    stack: ["App móvil", "Git / GitHub", "Code review"],
    url: "https://elplan.app",
    dominio: "elplan.app",
  },
  {
    nombre: "SochibyF&J",
    donde: "Freelance",
    anios: "2024 – 2025",
    imagen: capSochi,
    alt: "Carrito de compras de la tienda muySochi",
    queEs: "La tienda en línea de una marca de accesorios.",
    queHice:
      "La desarrollé y la mantuve: catálogo por categorías, favoritos y un carrito que envía el pedido por WhatsApp. También diseñé su material digital e impreso.",
    stack: ["Next.js", "Strapi", "PostgreSQL"],
    url: "https://ecommerce-sochi.vercel.app/",
    dominio: "ecommerce-sochi.vercel.app",
  },
  {
    nombre: "Terrazas de Vista Azul",
    donde: "Freelance",
    anios: "2024",
    imagen: capTerrazas,
    alt: "Portal del condominio Terrazas de Vista Azul con una campaña de recaudación",
    queEs: "El portal de un condominio, que conecta a los propietarios con la administración.",
    queHice:
      "Lo construí con contactos, horarios, calendario, normativas, finanzas, informes y campañas de recaudación con el monto exacto y cómo pagarlo.",
    stack: ["Next.js", "Formspree", "OpenWeatherMap"],
    url: "https://www.terrazasdevistaazul.com/",
    dominio: "terrazasdevistaazul.com",
  },
];

export default function Garaje() {
  const [abierto, setAbierto] = useState<number | null>(null);
  const p = abierto === null ? null : proyectos[abierto];

  return (
    <section id="proyectos" className="asfalto border-t">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <h2 className="titulo text-6xl sm:text-7xl">El garaje</h2>
        <p className="mt-4 max-w-[38rem] text-lg text-texto-suave">
          Cada box guarda un proyecto en el que trabajé. Abre el que quieras para ver qué es, qué hice y con qué.
        </p>

        {/* Pit lane */}
        <div className="mt-12 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 lg:grid-cols-4">
          {proyectos.map((pr, i) => {
            const activo = abierto === i;
            const numero = String(i + 1).padStart(2, "0");
            return (
              <button
                key={pr.nombre}
                type="button"
                onClick={() => setAbierto(activo ? null : i)}
                aria-expanded={activo}
                aria-controls="ficha"
                className="group text-left outline-offset-4"
              >
                {/* Letrero iluminado sobre el box */}
                <span className="carbono chaflan-sm flex items-center justify-between px-3 py-2 font-hud">
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-texto-suave">Box {numero}</span>
                  <span
                    className={`size-2.5 rounded-full transition-[background-color,box-shadow] duration-200 ${
                      activo
                        ? "bg-[#7CDB6B] shadow-[0_0_10px_2px_rgb(124_219_107/0.7)]"
                        : "bg-rojo shadow-[0_0_8px_1px_rgb(var(--rojo)/0.6)]"
                    }`}
                    aria-hidden="true"
                  />
                </span>

                {/* Marco del box */}
                <span className="mt-1.5 block bg-[#0b0d12] p-1.5 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06),0_20px_40px_-20px_rgb(0_0_0/0.9)]">
                  <span className="relative block aspect-[4/3] overflow-hidden">
                    <Image
                      src={pr.imagen}
                      alt=""
                      sizes="(min-width: 1024px) 280px, 50vw"
                      className="h-full w-full object-cover object-top"
                      placeholder="blur"
                    />
                    {/* Luz interior del box al abrir */}
                    <span
                      className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(255_255_255/0.18),transparent_35%)]"
                      aria-hidden="true"
                    />
                    {/* Persiana */}
                    <span
                      className={`persiana absolute inset-0 flex flex-col justify-between transition-transform duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        activo ? "-translate-y-[calc(100%-6px)]" : "group-hover:-translate-y-[7%]"
                      }`}
                      aria-hidden="true"
                    >
                      <span className="titulo px-3 pt-3 text-[clamp(1.5rem,3.6vw,2.3rem)] text-white/85 [text-shadow:0_2px_0_rgb(0_0_0/0.5)] sm:px-4">
                        {pr.nombre}
                      </span>
                      <span>
                        {/* Tirador */}
                        <span className="mx-auto mb-2 block h-1.5 w-12 rounded-full bg-black/50 shadow-[0_1px_0_rgb(255_255_255/0.15)]" />
                        <span className="peligro block h-2.5 opacity-90" />
                      </span>
                    </span>
                  </span>
                </span>

                {/* Pizarra en el suelo */}
                <span className="mt-2 flex flex-col gap-0.5 border-l-4 border-amarillo pl-2.5 font-hud text-[13px] font-semibold sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                  <span className="text-texto">{pr.donde}</span>
                  <span className="tabular-nums text-texto-suave">{pr.anios}</span>
                </span>
                <span className="sr-only">{activo ? "Cerrar" : "Abrir"} {pr.nombre}</span>
              </button>
            );
          })}
        </div>

        {/* Línea del pit lane */}
        <div className="mt-6 h-1 bg-[repeating-linear-gradient(90deg,rgb(255_255_255/0.75)_0_28px,transparent_28px_44px)]" aria-hidden="true" />

        {/* Telemetría del box abierto */}
        <div id="ficha" aria-live="polite" className="mt-8">
          {p ? (
            <article key={p.nombre} className="hud chaflan duration-300 animate-in fade-in slide-in-from-top-2">
              <header className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-6 py-3 font-hud text-sm font-semibold sm:px-8">
                <span className="uppercase tracking-[0.15em] text-texto-suave">
                  Telemetría · box {String((abierto ?? 0) + 1).padStart(2, "0")}
                </span>
                <span className="tabular-nums text-amarillo">
                  {p.donde} · {p.anios}
                </span>
              </header>
              <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_1fr]">
                <div>
                  <h3 className="titulo text-5xl">{p.nombre}</h3>
                  <p className="mt-4 text-lg">{p.queEs}</p>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chaflan-sm mt-6 inline-flex items-center gap-1.5 bg-amarillo px-4 py-2.5 font-hud font-bold text-noche transition-[filter,transform] duration-150 hover:brightness-110 active:scale-[0.97]"
                  >
                    {p.dominio}
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                    <span className="sr-only">(abre en otra pestaña)</span>
                  </a>
                </div>
                <div>
                  <p className="font-hud text-sm font-semibold uppercase tracking-[0.12em] text-texto-suave">Qué hice</p>
                  <p className="mt-2">{p.queHice}</p>
                  <p className="mt-6 font-hud text-sm font-semibold uppercase tracking-[0.12em] text-texto-suave">Con qué</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {p.stack.map((s) => (
                      <li key={s} className="chaflan-sm bg-white/[0.07] px-2.5 py-1 font-hud text-sm font-semibold">
                        {s}
                      </li>
                    ))}
                  </ul>
                  <p className="sr-only">{p.alt}</p>
                </div>
              </div>
            </article>
          ) : (
            <p className="flex items-center gap-3 font-hud text-texto-suave">
              <span className="size-2.5 rounded-full bg-rojo shadow-[0_0_8px_1px_rgb(var(--rojo)/0.6)]" aria-hidden="true" />
              Todos los boxes están cerrados. Elige uno para abrirlo.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
