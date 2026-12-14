"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePartida } from "./partida";

// Ventanas y rincones donde puede asomar el blanco (en % de la escena)
// (la escena mide 400×220 y la caja tiene la misma proporción, así que los % coinciden)
const escondites = [
  { x: 17.25, y: 45 },
  { x: 30.25, y: 45 },
  { x: 55.6, y: 33.6 },
  { x: 66.1, y: 33.6 },
  { x: 86.75, y: 51.8 },
  { x: 23.75, y: 72.7 },
  { x: 41.75, y: 65 },
  { x: 74.25, y: 68 },
];

/** Un pueblo de adobe al atardecer, dibujado a mano. */
function Escena() {
  const cielo = "cielo" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id={cielo} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2c98a" />
          <stop offset="1" stopColor="#f7e3bd" />
        </linearGradient>
      </defs>
      <rect width="400" height="220" fill={`url(#${cielo})`} />
      <path d="M0 120 Q80 100 160 118 T320 112 T400 116 V220 H0Z" fill="#e3c08a" />
      {/* Casa izquierda */}
      <rect x="40" y="70" width="110" height="110" fill="#c99b62" />
      <rect x="40" y="70" width="110" height="8" fill="#b4864f" />
      <rect x="61" y="88" width="16" height="22" fill="#3a2a1a" />
      <rect x="113" y="88" width="16" height="22" fill="#3a2a1a" />
      <path d="M78 180 V140 a17 17 0 0 1 34 0 V180Z" fill="#2c2015" />
      {/* Torre central */}
      <rect x="200" y="40" width="80" height="140" fill="#d6ab70" />
      <rect x="200" y="40" width="80" height="7" fill="#c1965c" />
      <rect x="214" y="62" width="17" height="24" fill="#3a2a1a" />
      <rect x="256" y="62" width="17" height="24" fill="#3a2a1a" />
      <rect x="236" y="120" width="10" height="60" fill="#b4864f" />
      {/* Muro derecho */}
      <rect x="300" y="96" width="100" height="84" fill="#c4945a" />
      <rect x="336" y="104" width="22" height="20" fill="#3a2a1a" />
      {/* Suelo y cajas */}
      <rect x="0" y="180" width="400" height="40" fill="#cfa66d" />
      <rect x="150" y="150" width="34" height="30" fill="#8a6537" stroke="#5e431f" strokeWidth="2" />
      <path d="M150 150 L184 180 M184 150 L150 180" stroke="#5e431f" strokeWidth="2" />
      <rect x="282" y="154" width="30" height="26" fill="#8a6537" stroke="#5e431f" strokeWidth="2" />
      {/* Sombras */}
      <rect x="40" y="180" width="110" height="6" fill="#000" opacity=".12" />
      <rect x="200" y="180" width="80" height="6" fill="#000" opacity=".12" />
    </svg>
  );
}

function Blanco({ x, y }: { x: number; y: number }) {
  return (
    <span
      className="absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#fff_0_22%,#d92d3a_23%_48%,#fff_49%_70%,#d92d3a_71%)] shadow-[0_0_0_1.5px_#3a2a1a]"
      style={{ left: `${x}%`, top: `${y}%` }}
    />
  );
}

/** Mira de AWP: aumenta lo que hay debajo. Un tiro, una baja. */
export default function MiraAwp() {
  const zona = useRef<HTMLDivElement>(null);
  const { sumarBaja } = usePartida();
  const [mira, setMira] = useState({ x: 50, y: 50 });
  const [blanco, setBlanco] = useState(2);
  const [bajas, setBajas] = useState(0);
  const [disparo, setDisparo] = useState<{ id: number; acierto: boolean } | null>(null);

  useEffect(() => {
    if (!disparo) return;
    const t = setTimeout(() => setDisparo(null), 700);
    return () => clearTimeout(t);
  }, [disparo]);

  function apuntar(e: React.PointerEvent) {
    const r = zona.current!.getBoundingClientRect();
    setMira({
      x: Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)),
      y: Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)),
    });
  }

  function disparar() {
    const r = zona.current!.getBoundingClientRect();
    const b = escondites[blanco];
    const dx = ((mira.x - b.x) / 100) * r.width;
    const dy = ((mira.y - b.y) / 100) * r.height;
    const acierto = Math.hypot(dx, dy) < 12;
    setDisparo({ id: Date.now(), acierto });
    if (acierto) {
      setBajas((n) => n + 1);
      sumarBaja();
      let otro = blanco;
      while (otro === blanco) otro = Math.floor(Math.random() * escondites.length);
      setBlanco(otro);
    }
  }

  const b = escondites[blanco];
  const pos = `${mira.x}% ${mira.y}%`;

  return (
    <div>
      <div
        ref={zona}
        onPointerMove={apuntar}
        onPointerDown={apuntar}
        onClick={disparar}
        className="relative aspect-[400/220] cursor-none select-none overflow-hidden bg-black [touch-action:none]"
        role="img"
        aria-label={`Mira de francotirador sobre un pueblo. Bajas: ${bajas}`}
      >
        {/* Escena a simple vista, oscurecida */}
        <div className="absolute inset-0 brightness-[0.35]" aria-hidden="true">
          <Escena />
          <Blanco x={b.x} y={b.y} />
        </div>

        {/* Lo que se ve por la mira: la misma escena, aumentada */}
        <div className="pointer-events-none absolute inset-0" style={{ clipPath: `circle(58px at ${pos})` }} aria-hidden="true">
          <div className="absolute inset-0" style={{ transform: "scale(2.2)", transformOrigin: pos }}>
            <Escena />
            <Blanco x={b.x} y={b.y} />
          </div>
        </div>

        {/* Retícula de líneas finas de punta a punta */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <span className="absolute inset-y-0 w-px bg-black/80" style={{ left: `${mira.x}%` }} />
          <span className="absolute inset-x-0 h-px bg-black/80" style={{ top: `${mira.y}%` }} />
          <span
            className="absolute size-[120px] -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_0_0_4px_#000,inset_0_0_18px_rgb(0_0_0/0.55)]"
            style={{ left: `${mira.x}%`, top: `${mira.y}%` }}
          />
        </div>

        {/* Marcador */}
        <span className="pointer-events-none absolute left-3 top-3 font-hud text-sm font-bold text-white/90 [text-shadow:0_1px_3px_#000]">
          BAJAS {bajas}
        </span>
        {disparo?.acierto && (
          <span
            key={disparo.id}
            className="anim-baja pointer-events-none absolute right-3 top-3 rounded-[3px] bg-black/70 px-2 py-0.5 font-hud text-xs font-semibold shadow-[inset_0_0_0_1px_rgb(var(--rojo)/0.6)]"
            aria-hidden="true"
          >
            <span className="text-[#8FB8FF]">Jan</span> <span className="text-texto-suave">AWP</span>{" "}
            <span className="text-[#FF8F8F]">blanco</span>
          </span>
        )}
        {disparo && <span key={`f${disparo.id}`} className="anim-dinero pointer-events-none absolute inset-0 bg-white/20" aria-hidden="true" />}
      </div>
      <p role="status" className="mt-3 min-h-12 text-texto-suave">
        {bajas === 0
          ? "Busca el blanco con la mira y haz clic. Un tiro, una baja."
          : disparo && !disparo.acierto
            ? "Fallaste. Respira y vuelve a apuntar."
            : `Bajas: ${bajas}. Ya cambió de escondite.`}
      </p>
    </div>
  );
}
