"use client";

import { useEffect, useRef, useState } from "react";

const RUTA = "M120 330 C 220 340, 270 175, 370 165 S 530 300, 640 300 S 790 160, 880 150";

const etapas = [
  {
    isla: "Universidad",
    x: 120,
    y: 330,
    r: 52,
    titulo: "Universidad de Margarita",
    fechas: "2019 – 2024",
    texto:
      "Ingeniería de Sistemas. Aquí zarpé.",
  },
  {
    isla: "Freelance",
    x: 370,
    y: 165,
    r: 58,
    titulo: "Freelance, desarrollador web",
    fechas: "2024 – hoy",
    texto:
      "La tienda en línea de SochibyF&J, que desarrollé y mantuve de 2024 a 2025, y el portal del condominio Terrazas de Vista Azul en 2024.",
  },
  {
    isla: "TR4 LLC",
    x: 640,
    y: 300,
    r: 54,
    titulo: "TR4 LLC, desarrollador frontend junior",
    fechas: "abr – oct 2026",
    texto:
      "Trabajé en elPlan, una app ya lanzada con más de 1.000 comercios registrados y miles de usuarios: pantallas, componentes y nuevas funcionalidades, con revisiones de código y entregas por ciclo.",
  },
  {
    isla: "Cuota Clara",
    x: 880,
    y: 150,
    r: 56,
    titulo: "Cuota Clara, proyecto propio",
    fechas: "2026 – hoy",
    texto:
      "Creé y opero cuotaclara.app, un sistema para administrar condominios con recibos en USD y Bs.",
  }
];

/** Contorno de isla irregular pero estable (sin aleatorio real, para no romper la hidratación). */
function contornoIsla(cx: number, cy: number, r: number, semilla: number) {
  const n = 14;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const ruido = 0.78 + 0.22 * Math.sin(i * 2.3 + semilla) + 0.1 * Math.cos(i * 5.1 + semilla * 2);
    return [cx + Math.cos(a) * r * ruido * 1.25, cy + Math.sin(a) * r * ruido * 0.72];
  });
  const medio = (p: number[], q: number[]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  let d = `M${medio(pts[n - 1], pts[0])
    .map((v) => v.toFixed(1))
    .join(" ")}`;
  pts.forEach((p, i) => {
    const m = medio(p, pts[(i + 1) % n]);
    d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  });
  return d + "Z";
}

const olas = [
  [250, 80], [520, 70], [760, 380], [300, 400], [470, 220], [80, 140], [930, 330], [560, 400], [700, 90],
];

export default function Travesia() {
  const ruta = useRef<SVGPathElement>(null);
  const barco = useRef<SVGGElement>(null);
  const largos = useRef<number[]>([]);
  const posicion = useRef(0);
  const [actual, setActual] = useState(0);

  function colocar(l: number) {
    const path = ruta.current!;
    const p = path.getPointAtLength(l);
    const q = path.getPointAtLength(Math.min(l + 2, path.getTotalLength()));
    const giro = q.x < p.x ? -1 : 1;
    barco.current!.setAttribute("transform", `translate(${p.x} ${p.y - 16}) scale(${giro} 1)`);
    posicion.current = l;
  }

  // Calcular en qué punto de la ruta queda cada isla
  useEffect(() => {
    const path = ruta.current!;
    const total = path.getTotalLength();
    largos.current = etapas.map((e) => {
      let mejor = 0;
      let dist = Infinity;
      for (let l = 0; l <= total; l += total / 500) {
        const p = path.getPointAtLength(l);
        const d = (p.x - e.x) ** 2 + (p.y - e.y) ** 2;
        if (d < dist) [dist, mejor] = [d, l];
      }
      return mejor;
    });
    colocar(largos.current[0]);
  }, []);

  // Navegar hasta la isla elegida
  useEffect(() => {
    const destino = largos.current[actual];
    if (destino === undefined) return;
    const origen = posicion.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return colocar(destino);
    const dur = 500 + Math.abs(destino - origen) * 0.9;
    const inicio = performance.now();
    let id = 0;
    const paso = (t: number) => {
      const k = Math.min((t - inicio) / dur, 1);
      const suave = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      colocar(origen + (destino - origen) * suave);
      if (k < 1) id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [actual]);

  const e = etapas[actual];

  return (
    <section id="travesia" className="border-t bg-[radial-gradient(ellipse_at_50%_45%,#112a40,#0b1424_72%)]">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <h2 className="titulo text-6xl sm:text-7xl">La travesía</h2>
        <p className="mt-4 max-w-[38rem] text-lg text-texto-suave">
          Mi recorrido hasta hoy, isla por isla. Elige una y el barco te lleva.
        </p>

        <div className="papel mt-12 overflow-hidden p-2 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.9)] sm:p-4">
          <svg viewBox="0 0 1000 440" className="w-full" role="group" aria-label="Mapa de la travesía">
            <rect x="6" y="6" width="988" height="428" fill="none" stroke="rgb(var(--tinta))" strokeWidth="2" opacity=".5" />
            <rect x="14" y="14" width="972" height="412" fill="none" stroke="rgb(var(--tinta))" strokeWidth="1" opacity=".35" />

            {olas.map(([x, y], i) => (
              <path
                key={i}
                d={`M${x} ${y} q8 -7 16 0 t16 0 t16 0`}
                fill="none"
                stroke="rgb(var(--tinta))"
                strokeWidth="1.5"
                opacity=".35"
              />
            ))}

            {/* Rosa de los vientos */}
            <g transform="translate(925 95)" opacity=".7" aria-hidden="true">
              <circle r="30" fill="none" stroke="rgb(var(--tinta))" strokeWidth="1.2" />
              <path d="M0 -38 L6 0 L0 38 L-6 0Z" fill="rgb(var(--tinta))" />
              <path d="M-38 0 L0 -5 L38 0 L0 5Z" fill="rgb(var(--tinta))" opacity=".55" />
              <text y="-44" textAnchor="middle" fontSize="16" fontWeight="700" fill="rgb(var(--tinta))">N</text>
            </g>

            <path
              ref={ruta}
              d={RUTA}
              fill="none"
              stroke="rgb(var(--rojo))"
              strokeWidth="3"
              strokeDasharray="2 10"
              strokeLinecap="round"
            />

            {etapas.map((et, i) => {
              const activa = i === actual;
              return (
                <g
                  key={et.isla}
                  role="button"
                  tabIndex={0}
                  aria-label={`${et.isla}, ${et.fechas}`}
                  aria-pressed={activa}
                  onClick={() => setActual(i)}
                  onKeyDown={(ev) => {
                    if (ev.key === "Enter" || ev.key === " ") {
                      ev.preventDefault();
                      setActual(i);
                    }
                  }}
                  className="cursor-pointer outline-none [&:focus-visible_.borde]:stroke-[rgb(var(--rojo))]"
                >
                  <path
                    d={contornoIsla(et.x, et.y + 6, et.r, i * 1.7)}
                    fill="rgb(var(--tinta) / 0.12)"
                    transform="translate(4 6)"
                  />
                  <path
                    className="borde transition-[fill] duration-200"
                    d={contornoIsla(et.x, et.y, et.r, i * 1.7)}
                    fill={activa ? "rgb(var(--amarillo))" : "rgb(214 192 150)"}
                    stroke="rgb(var(--tinta))"
                    strokeWidth="2.5"
                  />
                  <text
                    x={et.x}
                    y={et.y + et.r * 0.72 + 30}
                    textAnchor="middle"
                    fontSize="24"
                    fontWeight="800"
                    fill="rgb(var(--tinta))"
                    className="font-display"
                  >
                    {et.isla}
                  </text>
                </g>
              );
            })}

            {/* Barco */}
            <g ref={barco} aria-hidden="true" className="pointer-events-none">
              <g transform="translate(-22 -30)">
                <path d="M22 4 L22 30" stroke="rgb(var(--tinta))" strokeWidth="2.5" />
                <path d="M23 6 L40 26 L23 26Z" fill="white" stroke="rgb(var(--tinta))" strokeWidth="2" />
                <path d="M21 9 L8 26 L21 26Z" fill="white" stroke="rgb(var(--tinta))" strokeWidth="2" />
                <path d="M23 2 L31 5 L23 8Z" fill="rgb(var(--rojo))" />
                <path d="M2 31 L44 31 L37 41 L8 41Z" fill="rgb(var(--tinta))" />
              </g>
            </g>
          </svg>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_15rem] lg:items-start">
          <div
            key={actual}
            className="papel relative p-6 shadow-[0_24px_48px_-24px_rgb(0_0_0/0.9)] duration-300 animate-in fade-in sm:p-8"
            style={{ clipPath: "polygon(0 1%, 99% 0, 100% 97%, 98% 100%, 1% 99%)" }}
            aria-live="polite"
          >
            <p className="font-hud text-sm font-bold uppercase tracking-[0.18em] text-tinta/70">
              Bitácora · entrada {actual + 1} de {etapas.length}
            </p>
            <h3 className="titulo mt-2 text-4xl text-tinta sm:text-5xl">{e.titulo}</h3>
            <p className="mt-3 max-w-prose text-lg text-tinta/85">{e.texto}</p>
            {/* Sello con las fechas */}
            <span className="absolute right-5 top-5 hidden -rotate-6 border-[3px] border-rojo/80 px-3 py-1 font-hud text-lg font-bold tabular-nums text-rojo/85 sm:block">
              {e.fechas}
            </span>
            <p className="mt-4 font-hud font-bold tabular-nums text-rojo sm:hidden">{e.fechas}</p>
          </div>

          <ol className="relative grid gap-1 font-hud lg:pl-6">
            <span className="absolute bottom-4 left-[9px] top-4 hidden border-l-2 border-dotted border-rojo/60 lg:block" aria-hidden="true" />
            {etapas.map((et, i) => (
              <li key={et.isla}>
                <button
                  type="button"
                  onClick={() => setActual(i)}
                  aria-pressed={i === actual}
                  className={`chaflan-sm relative flex w-full items-center gap-3 px-3 py-2.5 text-left font-semibold transition-colors duration-150 lg:-ml-6 ${
                    i === actual ? "bg-amarillo text-noche" : "text-texto-suave hover:bg-white/5 hover:text-texto"
                  }`}
                >
                  <span
                    className={`grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                      i === actual ? "bg-noche text-amarillo" : "bg-panel-alto text-texto"
                    }`}
                  >
                    {i + 1}
                  </span>
                  {et.isla}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
