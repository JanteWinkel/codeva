"use client";

import { useEffect, useId, useRef } from "react";

const C = 150; // centro de la esfera en el viewBox
const PUNTOS = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];

// Redondeo para que servidor y navegador generen exactamente los mismos atributos
const r2 = (n: number) => Math.round(n * 100) / 100;

// Ángulo más corto entre dos direcciones, en (-π, π]
const diferencia = (a: number, b: number) => {
  const d = (b - a) % (Math.PI * 2);
  return d > Math.PI ? d - Math.PI * 2 : d < -Math.PI ? d + Math.PI * 2 : d;
};

/**
 * Brújula esférica: la aguja flota en líquido y apunta al cursor, esté donde esté en la página.
 * Al pulsarla, un campo magnético la desorienta y gira sin control antes de recuperar el rumbo.
 */
export default function LogPose() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const g = (n: string) => `${n}${id}`;
  const caja = useRef<HTMLButtonElement>(null);
  const aguja = useRef<SVGGElement>(null);
  const sombra = useRef<SVGGElement>(null);
  const lectura = useRef<HTMLSpanElement>(null);
  const est = useRef({
    angulo: -Math.PI / 2,
    vel: 0,
    cursor: null as { x: number; y: number } | null,
    tormenta: 0, // hasta cuándo dura la perturbación magnética
  });

  useEffect(() => {
    const el = caja.current!;
    const e = est.current;
    const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let ultimo = "";

    const mover = (ev: PointerEvent) => {
      e.cursor = { x: ev.clientX, y: ev.clientY };
    };

    const paso = (t: number) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const objetivo = e.cursor
        ? Math.atan2(e.cursor.y - cy, e.cursor.x - cx)
        : -Math.PI / 2 + Math.sin(t / 2300) * 0.3 + Math.sin(t / 900) * 0.06;
      const enTormenta = t < e.tormenta;

      if (reducir) {
        e.angulo = objetivo;
      } else if (enTormenta) {
        // Sin fuerza que la oriente: gira libre con sacudidas aleatorias
        e.vel = (e.vel + (Math.random() - 0.5) * 0.06) * 0.985;
        e.angulo += e.vel;
      } else {
        // Muelle blando y mucho rozamiento: una aguja flotando en líquido
        e.vel = (e.vel + diferencia(e.angulo, objetivo) * 0.018) * 0.9;
        e.angulo += e.vel;
      }

      const grados = (e.angulo * 180) / Math.PI;
      const flota = reducir ? 0 : Math.sin(t / 1100) * 1.4;
      aguja.current!.setAttribute("transform", `translate(0 ${flota.toFixed(2)}) rotate(${(grados + 90).toFixed(2)} ${C} ${C})`);
      sombra.current!.setAttribute("transform", `translate(6 ${(11 - flota).toFixed(2)}) rotate(${(grados + 90).toFixed(2)} ${C} ${C})`);

      // Rumbo en grados (0 = norte, arriba) y punto cardinal
      let texto: string;
      if (enTormenta) {
        texto = `${Math.floor(Math.random() * 360)
          .toString()
          .padStart(3, "0")}° ··`;
      } else {
        const rumbo = Math.round((((grados + 90) % 360) + 360) % 360) % 360;
        texto = `${String(rumbo).padStart(3, "0")}° ${PUNTOS[Math.round(rumbo / 45) % 8]}`;
      }
      if (texto !== ultimo && lectura.current) {
        lectura.current.textContent = texto;
        ultimo = texto;
      }
      raf = requestAnimationFrame(paso);
    };

    window.addEventListener("pointermove", mover, { passive: true });
    window.addEventListener("pointerdown", mover, { passive: true });
    const io = new IntersectionObserver(([v]) => {
      if (v.isIntersecting && !raf) raf = requestAnimationFrame(paso);
      if (!v.isIntersecting) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(el);
    return () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerdown", mover);
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  function perturbar() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const e = est.current;
    e.vel += (Math.random() < 0.5 ? -1 : 1) * (0.42 + Math.random() * 0.12);
    e.tormenta = performance.now() + 1100;
  }

  // Marcas del bisel: cada 6°, más largas cada 30°
  const marcas = Array.from({ length: 60 }, (_, i) => {
    const a = (i * 6 * Math.PI) / 180;
    const mayor = i % 5 === 0;
    const r1 = 113;
    const rFin = mayor ? 123 : 118;
    return {
      x1: r2(C + Math.sin(a) * r1),
      y1: r2(C - Math.cos(a) * r1),
      x2: r2(C + Math.sin(a) * rFin),
      y2: r2(C - Math.cos(a) * rFin),
      mayor,
    };
  });
  const numeros = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180;
    return { n: i * 30, x: r2(C + Math.sin(a) * 138), y: r2(C - Math.cos(a) * 138 + 2.6) };
  });

  const norte = "M150 64 L155.5 150 L144.5 150Z";
  const sur = "M150 236 L154.5 150 L145.5 150Z";

  return (
    <div>
      <button
        ref={caja}
        type="button"
        onClick={perturbar}
        className="group relative block aspect-square w-full overflow-hidden rounded-sm bg-[radial-gradient(circle_at_50%_45%,#16140f,#0a0a09_72%)] outline-none focus-visible:ring-2 focus-visible:ring-acento/70"
        aria-label="Log Pose: pulsa para alterar la aguja con un campo magnético"
      >
        <svg viewBox="0 0 300 300" className="absolute inset-x-0 top-1 h-[calc(100%-2.1rem)] w-full" aria-hidden="true">
          <defs>
            <linearGradient id={g("bronce")} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#2c1f12" />
              <stop offset="0.22" stopColor="#8a6438" />
              <stop offset="0.4" stopColor="#c9a066" />
              <stop offset="0.58" stopColor="#6e4c2a" />
              <stop offset="0.82" stopColor="#3a2816" />
              <stop offset="1" stopColor="#1c130a" />
            </linearGradient>
            <radialGradient id={g("liquido")} cx="0.5" cy="0.42" r="0.6">
              <stop offset="0" stopColor="#13201f" />
              <stop offset="0.75" stopColor="#0a1112" />
              <stop offset="1" stopColor="#050707" />
            </radialGradient>
            <radialGradient id={g("cristal")} cx="0.5" cy="0.46" r="0.52">
              <stop offset="0" stopColor="#bfe3ea" stopOpacity="0" />
              <stop offset="0.72" stopColor="#bfe3ea" stopOpacity="0.04" />
              <stop offset="0.93" stopColor="#d6eef2" stopOpacity="0.16" />
              <stop offset="1" stopColor="#eef8fa" stopOpacity="0.32" />
            </radialGradient>
            <radialGradient id={g("reflejo")} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.34" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={g("oro")} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#a8792a" />
              <stop offset="0.5" stopColor="#ffe7a6" />
              <stop offset="1" stopColor="#c9952f" />
            </linearGradient>
            <linearGradient id={g("acero")} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#1f2326" />
              <stop offset="0.5" stopColor="#6d747a" />
              <stop offset="1" stopColor="#262a2e" />
            </linearGradient>
            <filter id={g("brillo")} x="-100%" y="-30%" width="300%" height="160%">
              <feGaussianBlur stdDeviation="3.2" />
            </filter>
            <filter id={g("difuso")} x="-60%" y="-20%" width="220%" height="140%">
              <feGaussianBlur stdDeviation="2.4" />
            </filter>
            <clipPath id={g("esfera")}>
              <circle cx={C} cy={C} r="100" />
            </clipPath>
          </defs>

          {/* Grados alrededor del bisel */}
          <g className="font-mono" fontSize="7.5" textAnchor="middle" fill="#8f897f">
            {numeros.map((n) => (
              <text key={n.n} x={n.x} y={n.y} fill={n.n === 0 ? "#FF4A1C" : undefined}>
                {n.n === 0 ? "N" : n.n}
              </text>
            ))}
          </g>

          {/* Aro de bronce envejecido con marcas grabadas */}
          <circle cx={C} cy={C} r="128" fill="none" stroke="#120c06" strokeWidth="1.5" />
          <circle cx={C} cy={C} r="118.5" fill="none" stroke={`url(#${g("bronce")})`} strokeWidth="18" />
          <circle cx={C} cy={C} r="127" fill="none" stroke="#e7c48c" strokeWidth=".6" opacity=".35" />
          <g strokeLinecap="round">
            {marcas.map((m, i) => (
              <line key={i} x1={m.x1} y1={m.y1} x2={m.x2} y2={m.y2} stroke="#1c1209" strokeWidth={m.mayor ? 1.4 : 0.7} opacity=".85" />
            ))}
          </g>
          <circle cx={C} cy={C} r="109.5" fill="none" stroke="#0d0905" strokeWidth="1.2" />

          {/* Interior: líquido oscuro con una rosa grabada en el fondo */}
          <circle cx={C} cy={C} r="100" fill={`url(#${g("liquido")})`} />
          <g clipPath={`url(#${g("esfera")})`} stroke="#3c5052" fill="none" opacity=".45">
            <circle cx={C} cy={C + 6} r="62" strokeWidth=".6" />
            <circle cx={C} cy={C + 6} r="34" strokeWidth=".5" strokeDasharray="1.5 3" />
            <path d={`M${C} ${C - 70} V${C + 82} M${C - 76} ${C + 6} H${C + 76}`} strokeWidth=".5" />
            <path d={`M${C - 50} ${C - 44} L${C + 50} ${C + 56} M${C + 50} ${C - 44} L${C - 50} ${C + 56}`} strokeWidth=".35" />
          </g>

          {/* Sombra de la aguja en el fondo de la esfera */}
          <g clipPath={`url(#${g("esfera")})`}>
            <g ref={sombra}>
              <path d={norte} fill="#000" opacity=".55" filter={`url(#${g("difuso")})`} />
              <path d={sur} fill="#000" opacity=".45" filter={`url(#${g("difuso")})`} />
            </g>
          </g>

          {/* Aguja magnética: mitad dorada que brilla, mitad de acero */}
          <g ref={aguja}>
            <path d={norte} fill="#f0c860" opacity=".55" filter={`url(#${g("brillo")})`} />
            <path d={norte} fill={`url(#${g("oro")})`} />
            <path d="M150 64 L150 150" stroke="#fff6d8" strokeWidth=".5" opacity=".8" />
            <path d={sur} fill={`url(#${g("acero")})`} />
            <circle cx={C} cy={C} r="6" fill="#2a1d10" stroke="#c9a066" strokeWidth="1.2" />
            <circle cx={C} cy={C} r="2.2" fill="#e8c88a" />
          </g>

          {/* Cristal: borde de Fresnel y reflejos */}
          <circle cx={C} cy={C} r="100" fill={`url(#${g("cristal")})`} />
          <ellipse cx="116" cy="98" rx="44" ry="22" fill={`url(#${g("reflejo")})`} transform="rotate(-38 116 98)" />
          <path d="M84 116 A70 70 0 0 1 128 74" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity=".22" />
          <ellipse cx="196" cy="208" rx="16" ry="6" fill="#ffffff" opacity=".06" transform="rotate(-40 196 208)" />
          <circle cx={C} cy={C} r="100" fill="none" stroke="#ffffff" strokeWidth=".8" opacity=".14" />
        </svg>

        <span className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.16em] text-marfil/70">
          Rumbo <span ref={lectura} className="tabular-nums text-marfil">000° N</span>
        </span>
      </button>
      <p className="mt-3 min-h-12 text-suave">Mueve el cursor para marcar el rumbo.</p>
    </div>
  );
}
