"use client";

import { useEffect, useId, useRef, useState } from "react";

const W = 400;
const H = 220;
const AUMENTO = 2.6;
const CERROJO = 1100;

type Estado = "oculto" | "asomado" | "abatido";
type Escondite = {
  x: number;
  y: number;
  desde: "abajo" | "derecha";
  ventana?: [number, number, number, number];
  escala?: number;
};

// Dónde puede asomar el blanco (coordenadas de la escena, la base de la silueta)
const escondites: Escondite[] = [
  { x: 55, y: 131, desde: "abajo", ventana: [47, 108, 16, 23] },
  { x: 95, y: 131, desde: "abajo", ventana: [87, 108, 16, 23] },
  { x: 196, y: 88, desde: "abajo", ventana: [189, 69, 14, 19] },
  { x: 220, y: 88, desde: "abajo", ventana: [213, 69, 14, 19] },
  { x: 207, y: 144, desde: "abajo", ventana: [196, 115, 22, 29] },
  { x: 289, y: 145, desde: "abajo", ventana: [281, 123, 16, 22] },
  { x: 127, y: 186, desde: "abajo", escala: 1.25 },
  { x: 333, y: 178, desde: "derecha", escala: 1.2 },
];

// Polvo en el aire: posiciones fijas (pseudoaleatorias) para que servidor y cliente coincidan
const motas = Array.from({ length: 18 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  const f = (n: number) => n.toFixed(2);
  return {
    left: `${f(r(1) * 100)}%`,
    top: `${f(20 + r(2) * 75)}%`,
    size: `${f(1 + r(3) * 2.2)}px`,
    o: f(0.25 + r(4) * 0.45),
    d: `${f(6 + r(5) * 8)}s`,
    delay: `${f(-r(6) * 10)}s`,
    dx: `${f((r(7) - 0.3) * 40)}px`,
    dy: `${f((r(8) - 0.6) * 24)}px`,
  };
});

/** Silueta táctica de acero: base en (0,0), mide unas 18 unidades de alto. */
function Silueta({ estado }: { estado: Estado }) {
  return (
    <g
      style={{
        transformBox: "fill-box",
        transformOrigin: "50% 100%",
        transform: estado === "abatido" ? "scaleY(0.06)" : "none",
        opacity: estado === "abatido" ? 0 : 1,
        transition:
          estado === "abatido"
            ? "transform 200ms cubic-bezier(0.5,0,1,1), opacity 250ms ease-out 450ms"
            : estado === "oculto"
              ? "transform 0s 320ms, opacity 0s 320ms"
              : "none",
      }}
    >
      <path
        d="M-5 0 V-8.6 Q-5 -11.2 -2.4 -11.6 H-1.5 V-12.2 A2.9 2.9 0 1 1 1.5 -12.2 V-11.6 H2.4 Q5 -11.2 5 -8.6 V0 Z"
        fill="#ece5d8"
        stroke="#24140c"
        strokeWidth="0.6"
      />
      <path d="M-5 -2 H5" stroke="#24140c" strokeWidth="0.3" opacity=".4" />
      <circle cx="0" cy="-6.4" r="2.3" fill="none" stroke="#FF4A1C" strokeWidth="0.7" />
      <circle cx="0" cy="-6.4" r="0.7" fill="#FF4A1C" />
      <circle cx="0" cy="-14.6" r="1" fill="none" stroke="#FF4A1C" strokeWidth="0.5" />
    </g>
  );
}

function Blanco({ e, estado, clip }: { e: Escondite; estado: Estado; clip?: string }) {
  const escondido = e.desde === "abajo" ? "translate(0px, 20px)" : "translate(16px, 0px)";
  return (
    <g clipPath={clip ? `url(#${clip})` : undefined}>
      <g transform={`translate(${e.x} ${e.y}) scale(${e.escala ?? 1})`}>
        <g
          style={{
            transform: estado === "oculto" ? escondido : "translate(0px, 0px)",
            transition: `transform ${estado === "oculto" ? 280 : 240}ms cubic-bezier(0.2, 0.8, 0.2, 1)`,
          }}
        >
          <Silueta estado={estado} />
        </g>
      </g>
    </g>
  );
}

/** Pueblo del desierto al atardecer, en capas: lejos, medio, blancos y primer plano. */
function Escena({
  actual,
  estado,
  impactos,
}: {
  actual: number;
  estado: Estado;
  impactos: { id: number; u: number; v: number }[];
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const g = (n: string) => `${n}${id}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id={g("cielo")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a1320" />
          <stop offset="0.38" stopColor="#4c2a2e" />
          <stop offset="0.62" stopColor="#b8633b" />
          <stop offset="0.8" stopColor="#efb06a" />
        </linearGradient>
        <radialGradient id={g("sol")} cx="0.17" cy="0.6" r="0.55">
          <stop offset="0" stopColor="#ffe6b8" stopOpacity="0.95" />
          <stop offset="0.12" stopColor="#ffc47a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ff9a50" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={g("suelo")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b77446" />
          <stop offset="1" stopColor="#4a2817" />
        </linearGradient>
        <linearGradient id={g("bruma")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2b56e" stopOpacity="0" />
          <stop offset="0.5" stopColor="#f2b56e" stopOpacity="0.22" />
          <stop offset="1" stopColor="#f2b56e" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={g("muro")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5a3420" />
          <stop offset="0.08" stopColor="#2e1a10" />
          <stop offset="1" stopColor="#1c0f09" />
        </linearGradient>
        <pattern id={g("revoque")} width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="1.2" cy="1.6" r=".45" fill="#3a1d0e" opacity=".35" />
          <circle cx="4.6" cy="3.9" r=".35" fill="#fff1d6" opacity=".3" />
          <circle cx="2.8" cy="5.8" r=".3" fill="#3a1d0e" opacity=".3" />
          <circle cx="6.1" cy=".8" r=".25" fill="#3a1d0e" opacity=".25" />
        </pattern>
        {escondites.map((e, i) =>
          e.ventana ? (
            <clipPath key={i} id={g(`v${i}`)}>
              <rect x={e.ventana[0]} y={e.ventana[1]} width={e.ventana[2]} height={e.ventana[3]} />
            </clipPath>
          ) : null,
        )}
      </defs>

      {/* Cielo y sol bajo */}
      <rect width={W} height={H} fill={`url(#${g("cielo")})`} />
      <rect width={W} height={H} fill={`url(#${g("sol")})`} />
      <circle cx="68" cy="128" r="11" fill="#fff0d2" />

      {/* Rayos de luz */}
      <g fill="#ffe2b0" style={{ mixBlendMode: "screen" }}>
        <path d="M68 128 L400 34 L400 58Z" opacity=".06" />
        <path d="M68 128 L400 88 L400 104Z" opacity=".05" />
        <path d="M68 128 L320 0 L350 0Z" opacity=".04" />
      </g>

      {/* Capa lejana: cúpulas y azoteas en la bruma */}
      <path
        d="M0 160 V132 h26 v-8 h18 v10 h14 a12 12 0 0 1 24 0 h20 v-16 h10 v16 h30 v-6 h22 v12 h28 a16 16 0 0 1 32 0 h18 v-10 h24 v14 h30 v-8 h20 v10 h84 V160Z"
        fill="#9a5a3a"
        opacity=".55"
      />
      <rect y="110" width={W} height="70" fill={`url(#${g("bruma")})`} />

      {/* Suelo */}
      <rect y="176" width={W} height="44" fill={`url(#${g("suelo")})`} />

      {/* Edificio A */}
      <rect x="28" y="88" width="104" height="5" fill="#a9653a" />
      <rect x="30" y="93" width="100" height="85" fill="#c98552" />
      <path d="M130 93 L143 99 V178 H130Z" fill="#6e3d23" />
      <rect x="30" y="93" width="100" height="2" fill="#e4a66d" opacity=".6" />
      <path d="M47 131 V116 a8 8 0 0 1 16 0 V131Z" fill="#1f110a" />
      <path d="M87 131 V116 a8 8 0 0 1 16 0 V131Z" fill="#1f110a" />
      <path d="M62 178 V153 a11 11 0 0 1 22 0 V178Z" fill="#1a0e08" />
      <path d="M83 104 H107 L103 110 H87Z" fill="#8d3322" />
      {[38, 56, 112].map((x) => (
        <rect key={x} x={x} y="98" width="3" height="5" fill="#3e2213" />
      ))}

      {/* Torre B */}
      <rect x="176" y="48" width="62" height="5" fill="#ad6a3c" />
      {[178, 192, 206, 220, 232].map((x) => (
        <rect key={x} x={x} y="43" width="6" height="5" fill="#ad6a3c" />
      ))}
      <rect x="178" y="53" width="58" height="125" fill="#d39158" />
      <path d="M236 53 L247 59 V178 H236Z" fill="#74402a" />
      <rect x="178" y="53" width="58" height="2" fill="#ecb27a" opacity=".6" />
      <path d="M189 88 V75 a7 7 0 0 1 14 0 V88Z" fill="#1f110a" />
      <path d="M213 88 V75 a7 7 0 0 1 14 0 V88Z" fill="#1f110a" />
      <rect x="196" y="115" width="22" height="29" fill="#1f110a" />

      {/* Edificio C */}
      <rect x="260" y="100" width="70" height="4" fill="#9e5d36" />
      <rect x="262" y="104" width="68" height="74" fill="#bb774a" />
      <path d="M281 145 V130 a8 8 0 0 1 16 0 V145Z" fill="#1f110a" />

      {/* Revoque y desgaste de las fachadas */}
      <g fill={`url(#${g("revoque")})`}>
        <rect x="30" y="93" width="113" height="85" />
        <rect x="178" y="53" width="69" height="125" />
        <rect x="262" y="104" width="68" height="74" />
      </g>
      <g stroke="#6b3a1f" strokeWidth=".5" fill="none" opacity=".55">
        <path d="M118 96 l-3 6 l2 4 l-4 7" />
        <path d="M36 150 l5 -3 l2 4 l6 -2" />
        <path d="M228 60 l-2 7 l3 5" />
        <path d="M184 160 l6 -4 l3 3" />
        <path d="M318 112 l-4 5 l1 6" />
      </g>
      <g fill="#a86238" opacity=".5">
        <rect x="40" y="160" width="9" height="4" />
        <rect x="108" y="140" width="12" height="4" />
        <rect x="186" y="104" width="10" height="4" />
        <rect x="222" y="150" width="9" height="4" />
        <rect x="300" y="160" width="11" height="4" />
      </g>

      {/* Sombras proyectadas por el sol bajo */}
      <g fill="#1a0c05" opacity=".32">
        <path d="M30 178 H143 L196 190 H70Z" />
        <path d="M178 178 H247 L300 188 H222Z" />
      </g>

      {/* Blancos (detrás del primer plano) */}
      {escondites.map((e, i) => (
        <Blanco key={i} e={e} estado={i === actual ? estado : "oculto"} clip={e.ventana ? g(`v${i}`) : undefined} />
      ))}

      {/* Primer plano: barandilla, cajas y muro en sombra */}
      <rect x="192" y="136" width="30" height="2.5" fill="#3a2012" />
      {[197, 203, 209, 215].map((x) => (
        <rect key={x} x={x} y="138" width="1.6" height="6" fill="#3a2012" />
      ))}
      <path d="M106 183 L111 178 H151 L146 183Z" fill="#8b5a30" />
      <rect x="106" y="183" width="40" height="33" fill="#6a4122" />
      <path d="M146 183 L151 178 V211 L146 216Z" fill="#3e2413" />
      <g stroke="#3a2111" strokeWidth="1.2">
        <path d="M106 194 H146 M106 205 H146" />
        <path d="M106 183 L146 216" opacity=".7" />
      </g>
      <rect x="146" y="196" width="24" height="20" fill="#5a361c" />
      <path d="M146 196 L150 192 H174 L170 196Z" fill="#7a4d29" />
      <path d="M340 54 L400 46 V220 H330Z" fill={`url(#${g("muro")})`} />
      <path d="M340 54 L330 220" stroke="#b07444" strokeWidth="1.4" opacity=".7" />
      <rect y="206" width={W} height="14" fill="#2a160c" opacity=".55" />

      {/* Polvo de los disparos fallidos */}
      {impactos.map((p) => (
        <g key={p.id}>
          <circle cx={p.u} cy={p.v} r="4" fill="#e9c08a" className="anim-polvo" />
          <circle cx={p.u} cy={p.v} r="0.9" fill="#1a0c05" />
        </g>
      ))}
    </svg>
  );
}

/** La mira de la AWP: aumenta lo que hay debajo, con inercia, respiración y retroceso. */
export default function Francotirador() {
  const zona = useRef<HTMLDivElement>(null);
  const fis = useRef({ x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, ox: 0, oy: 0, iniciado: false });
  const cerrojo = useRef(0);
  const [visible, setVisible] = useState(false);
  const [actual, setActual] = useState(2);
  const [estado, setEstado] = useState<Estado>("oculto");
  const [bajas, setBajas] = useState(0);
  const [tiros, setTiros] = useState(0);
  const [impactos, setImpactos] = useState<{ id: number; u: number; v: number }[]>([]);
  const [registro, setRegistro] = useState<{ id: number; cabeza: boolean }[]>([]);
  const [marca, setMarca] = useState<{ id: number; cabeza: boolean } | null>(null);
  const [resultado, setResultado] = useState<"nada" | "baja" | "cabeza" | "fallo">("nada");

  // Física de la mira: muelle amortiguado + respiración
  useEffect(() => {
    const el = zona.current!;
    const f = fis.current;
    const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let id = 0;

    const medir = () => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--radio", `${Math.round(Math.min(66, Math.max(44, r.width * 0.14)))}px`);
      if (!f.iniciado) {
        f.x = f.tx = r.width * 0.52;
        f.y = f.ty = r.height * 0.42;
        f.iniciado = true;
      }
    };
    const paso = (t: number) => {
      if (reducir) {
        f.x = f.tx;
        f.y = f.ty;
      } else {
        f.vx = (f.vx + (f.tx - f.x) * 0.14) * 0.7;
        f.vy = (f.vy + (f.ty - f.y) * 0.14) * 0.7;
        f.x += f.vx;
        f.y += f.vy;
      }
      const a = reducir ? 0 : 1;
      f.ox = f.x + a * (Math.sin(t / 820) * 2.4 + Math.sin(t / 310) * 0.5);
      f.oy = f.y + a * (Math.sin(t / 1300 + 1.3) * 2 + Math.cos(t / 450) * 0.4);
      el.style.setProperty("--mx", `${f.ox.toFixed(1)}px`);
      el.style.setProperty("--my", `${f.oy.toFixed(1)}px`);
      id = requestAnimationFrame(paso);
    };

    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting);
      if (e.isIntersecting && !id) id = requestAnimationFrame(paso);
      if (!e.isIntersecting) {
        cancelAnimationFrame(id);
        id = 0;
      }
    });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(id);
    };
  }, []);

  // Ciclo del blanco: espera, asoma, se esconde y cambia de sitio
  useEffect(() => {
    if (!visible) return;
    const otro = () => {
      let n = actual;
      while (n === actual) n = Math.floor(Math.random() * escondites.length);
      return n;
    };
    let t: number;
    if (estado === "oculto") t = window.setTimeout(() => setEstado("asomado"), 600 + Math.random() * 1000);
    else if (estado === "asomado")
      t = window.setTimeout(() => {
        setEstado("oculto");
        window.setTimeout(() => setActual(otro()), 320);
      }, 1900 + Math.random() * 1200);
    else
      t = window.setTimeout(() => {
        setEstado("oculto");
        window.setTimeout(() => setActual(otro()), 340);
      }, 900);
    return () => clearTimeout(t);
  }, [estado, actual, visible]);

  function apuntar(e: React.PointerEvent) {
    const r = zona.current!.getBoundingClientRect();
    const f = fis.current;
    f.tx = Math.min(r.width, Math.max(0, e.clientX - r.left));
    f.ty = Math.min(r.height, Math.max(0, e.clientY - r.top));
    // En pantallas táctiles la mira va directa al dedo
    if (e.pointerType !== "mouse") {
      f.x = f.tx;
      f.y = f.ty;
    }
  }

  function disparar() {
    const ahora = performance.now();
    if (ahora < cerrojo.current) return;
    cerrojo.current = ahora + CERROJO;

    const r = zona.current!.getBoundingClientRect();
    const f = fis.current;
    const u = (f.ox / r.width) * W;
    const v = (f.oy / r.height) * H;
    const e = escondites[actual];
    const s = e.escala ?? 1;
    const cabeza = Math.hypot(u - e.x, v - (e.y - 14.6 * s)) < 3.1 * s;
    const cuerpo = Math.abs(u - e.x) < 5.2 * s && v < e.y && v > e.y - 11.8 * s;
    const acierto = estado === "asomado" && (cabeza || cuerpo);

    // Retroceso: la mira salta hacia arriba y vuelve con el muelle
    f.vy -= 16;
    f.vx += (Math.random() - 0.5) * 8;

    setTiros((n) => n + 1);
    if (acierto) {
      setEstado("abatido");
      setBajas((n) => n + 1);
      setMarca({ id: ahora, cabeza });
      setRegistro((l) => [...l.slice(-2), { id: ahora, cabeza }]);
      setResultado(cabeza ? "cabeza" : "baja");
      window.setTimeout(() => setRegistro((l) => l.filter((x) => x.id !== ahora)), 2600);
    } else {
      setImpactos((l) => [...l.slice(-4), { id: ahora, u, v }]);
      setResultado("fallo");
    }
  }

  const precision = tiros ? Math.round((bajas / tiros) * 100) : 0;
  const mensaje = {
    nada: "Sigue el blanco con la mira y espera a que asome. Un disparo por cerrojo.",
    baja: "Baja confirmada. Ya cambia de escondite.",
    cabeza: "Tiro a la cabeza. Limpio.",
    fallo: "Fallaste. Respira, espera el ángulo y vuelve a intentarlo.",
  }[resultado];

  return (
    <div>
      <div
        ref={zona}
        onPointerMove={apuntar}
        onPointerDown={apuntar}
        onClick={disparar}
        className="relative aspect-[400/220] cursor-none select-none overflow-hidden rounded-sm bg-black [touch-action:none]"
        role="img"
        aria-label={`Mira de francotirador sobre un pueblo del desierto. Bajas: ${bajas}`}
      >
        {/* A simple vista: la escena oscurecida */}
        <div className="absolute inset-0 brightness-[0.5] saturate-[0.85]" aria-hidden="true">
          <Escena actual={actual} estado={estado} impactos={impactos} />
        </div>

        {/* Lo que se ve por la mira: la misma escena aumentada */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ clipPath: "circle(var(--radio, 60px) at var(--mx, 50%) var(--my, 50%))" }}
          aria-hidden="true"
        >
          <div className="absolute inset-0" style={{ transform: `scale(${AUMENTO})`, transformOrigin: "var(--mx, 50%) var(--my, 50%)" }}>
            <Escena actual={actual} estado={estado} impactos={impactos} />
          </div>
        </div>

        {/* Polvo suspendido */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {motas.map((m, i) => (
            <span
              key={i}
              className="mota"
              style={
                {
                  left: m.left,
                  top: m.top,
                  width: m.size,
                  height: m.size,
                  "--o": m.o,
                  "--d": m.d,
                  "--r": m.delay,
                  "--dx": m.dx,
                  "--dy": m.dy,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* Lente y retícula */}
        <div
          className="pointer-events-none absolute"
          style={{
            left: "var(--mx, 50%)",
            top: "var(--my, 50%)",
            width: "calc(var(--radio, 60px) * 2)",
            height: "calc(var(--radio, 60px) * 2)",
            transform: "translate(-50%, -50%)",
          }}
          aria-hidden="true"
        >
          <span className="absolute inset-0 rounded-full shadow-[0_0_0_3px_#050505,0_0_0_5px_rgb(255_255_255/0.06),0_0_40px_10px_rgb(0_0_0/0.75)]" />
          <span className="absolute inset-0 rounded-full [background:radial-gradient(circle,transparent_62%,rgb(0_0_0/0.55)_100%)]" />
          <svg viewBox="-100 -100 200 200" className="absolute inset-0 h-full w-full">
            {/* Postes gruesos y líneas finas (retícula dúplex) */}
            <g fill="#060606">
              <rect x="-100" y="-1.6" width="64" height="3.2" />
              <rect x="36" y="-1.6" width="64" height="3.2" />
              <rect x="-1.6" y="36" width="3.2" height="64" />
              <rect x="-1.6" y="-100" width="3.2" height="64" />
            </g>
            <g stroke="#060606" strokeWidth="0.8">
              <path d="M-36 0 H-3 M3 0 H36 M0 -36 V-3 M0 3 V36" />
              <path d="M-24 -2.5 V2.5 M-12 -2 V2 M12 -2 V2 M24 -2.5 V2.5 M-2 12 H2 M-2.5 24 H2.5" />
            </g>
            <circle r="0.9" fill="#FF4A1C" />
            {/* Reflejo del cristal y aberración en el borde */}
            <ellipse cx="-34" cy="-42" rx="34" ry="16" fill="white" opacity=".06" transform="rotate(-35 -34 -42)" />
            <circle r="97" fill="none" stroke="#5ec8ff" strokeWidth="1.4" opacity=".14" />
            <circle r="98.6" fill="none" stroke="#ff6a3d" strokeWidth="1.2" opacity=".12" />
          </svg>
          {marca && (
            <span key={marca.id} className="anim-impacto absolute left-1/2 top-1/2 size-9" aria-hidden="true">
              <span className={`absolute left-1/2 top-0 h-2.5 w-[2px] -translate-x-1/2 ${marca.cabeza ? "bg-acento" : "bg-marfil"}`} />
              <span className={`absolute bottom-0 left-1/2 h-2.5 w-[2px] -translate-x-1/2 ${marca.cabeza ? "bg-acento" : "bg-marfil"}`} />
              <span className={`absolute left-0 top-1/2 h-[2px] w-2.5 -translate-y-1/2 ${marca.cabeza ? "bg-acento" : "bg-marfil"}`} />
              <span className={`absolute right-0 top-1/2 h-[2px] w-2.5 -translate-y-1/2 ${marca.cabeza ? "bg-acento" : "bg-marfil"}`} />
            </span>
          )}
        </div>

        {/* Destello del disparo */}
        {tiros > 0 && <span key={`d${tiros}`} className="anim-destello pointer-events-none absolute inset-0 bg-[#fff3df]/25" aria-hidden="true" />}

        {/* Registro de bajas */}
        <div className="pointer-events-none absolute right-2.5 top-2.5 flex flex-col items-end gap-1" aria-hidden="true">
          {registro.map((r) => (
            <span
              key={r.id}
              className="anim-registro rounded-[2px] bg-black/65 px-2 py-0.5 font-mono text-[10px] text-marfil/90 ring-1 ring-acento/50 backdrop-blur-sm"
            >
              Jan <span className="text-suave">⌖ AWP</span>
              {r.cabeza && <span className="text-acento"> ◉</span>} blanco
            </span>
          ))}
        </div>

        {/* Marcador y cerrojo */}
        <div className="pointer-events-none absolute bottom-2.5 left-3 font-mono text-[10px] uppercase tracking-[0.14em] text-marfil/85 [text-shadow:0_1px_2px_#000]">
          <span className="tabular-nums">Bajas {String(bajas).padStart(2, "0")}</span>
          <span className="mx-2 text-marfil/30">·</span>
          <span className="tabular-nums">Precisión {precision}%</span>
          <span className="mt-1 block h-[2px] w-24 bg-marfil/15">
            {tiros > 0 && <span key={`c${tiros}`} className="anim-cerrojo block h-full bg-marfil/80" />}
          </span>
        </div>
      </div>
      <p role="status" className="mt-3 min-h-12 text-suave">
        {mensaje}
      </p>
    </div>
  );
}
