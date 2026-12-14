"use client";

import { useEffect, useId, useRef, useState } from "react";
import { etapas } from "./contenido";

/* ---------- Paleta de la carta ---------- */
const T = "#3a2a1a"; // tinta
const ARENA = "#e3cd98";
const PASTO = "#9aa765";
const PASTO_OSC = "#6f8a48";
const HOJA = "#5c7b3c";
const ROCA = "#a39984";
const ROCA_OSC = "#756b59";
const PIEDRA = "#ddd2b8";
const TEJA = "#a8432a";
const MADERA = "#7a5232";
const VELA = "#f4ebd2";
const ROJO = "#c9361c";

const W = 1000;
const H = 520;

// Ruta de la travesía: pasa por el muelle de cada isla
const RUTA = "M318 406 C392 412, 372 246, 468 214 C548 190, 548 330, 650 350 C716 362, 652 262, 704 254";
const muelles = [
  { x: 318, y: 406 },
  { x: 468, y: 214 },
  { x: 650, y: 350 },
  { x: 704, y: 254 },
];
// Dónde aparece el tooltip de cada isla (siempre sobre el agua, sin tapar la isla)
const avisos: { x: number; y: number; lado: "arriba" | "abajo" }[] = [
  { x: 178, y: 244, lado: "arriba" },
  { x: 392, y: 254, lado: "abajo" },
  { x: 580, y: 318, lado: "arriba" },
  { x: 800, y: 330, lado: "abajo" },
];
// Dónde va el nombre y el tooltip de cada isla
const rotulos = [
  { x: 178, y: 478 },
  { x: 392, y: 238 },
  { x: 612, y: 476 },
  { x: 800, y: 314 },
];

const f1 = (n: number) => n.toFixed(1);

/** Contorno de isla irregular y estable (sin azar real, para no romper la hidratación). */
function contorno(cx: number, cy: number, rx: number, ry: number, semilla: number, n = 16) {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = 0.86 + 0.1 * Math.sin(i * 2.3 + semilla) + 0.06 * Math.cos(i * 5.1 + semilla * 2);
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  });
  const medio = (p: number[], q: number[]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const m0 = medio(pts[n - 1], pts[0]);
  let d = `M${f1(m0[0])} ${f1(m0[1])}`;
  pts.forEach((p, i) => {
    const m = medio(p, pts[(i + 1) % n]);
    d += ` Q${f1(p[0])} ${f1(p[1])} ${f1(m[0])} ${f1(m[1])}`;
  });
  return `${d}Z`;
}

/** Borde del pergamino: un rectángulo con el filo irregular, como papel rasgado. */
const PAPEL = (() => {
  const pts: string[] = [];
  const borde = (x0: number, y0: number, x1: number, y1: number, n: number, s: number) => {
    const nx = -(y1 - y0);
    const ny = x1 - x0;
    const L = Math.hypot(nx, ny);
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const r = Math.sin(i * 1.7 + s) * 2.4 + Math.sin(i * 4.3 + s * 3) * 1.3 + (i % 11 === 5 ? -3.5 : 0);
      pts.push(`${f1(x0 + (x1 - x0) * t + (nx / L) * r)} ${f1(y0 + (y1 - y0) * t + (ny / L) * r)}`);
    }
  };
  borde(8, 8, 992, 8, 70, 1);
  borde(992, 8, 992, 512, 36, 2);
  borde(992, 512, 8, 512, 70, 3);
  borde(8, 512, 8, 8, 36, 4);
  return `M${pts.join(" L")}Z`;
})();

/** Líneas de rumbo que salen de un punto en 16 direcciones. */
function rumbos(cx: number, cy: number) {
  return Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return `M${cx} ${cy} L${f1(cx + Math.cos(a) * 1200)} ${f1(cy + Math.sin(a) * 1200)}`;
  }).join(" ");
}

/* ---------- Piezas de dibujo ---------- */

function Palma({ x, y, s = 1, f = 1 }: { x: number; y: number; s?: number; f?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s * f} ${s})`}>
      <path d="M0 0 C2 -10, 1 -20, 5 -30" stroke={T} strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <path d="M0 0 C2 -10, 1 -20, 5 -30" stroke="#8d6b3f" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M1 -8 l3 1 M1.5 -15 l3 1 M2.5 -22 l3 1" stroke={T} strokeWidth=".6" />
      <g fill={HOJA} stroke={T} strokeWidth=".9" strokeLinejoin="round">
        <path d="M5 -30 C-4 -36,-12 -32,-16 -24 C-9 -29,-2 -29,5 -30Z" />
        <path d="M5 -30 C14 -37,22 -33,25 -25 C18 -30,11 -30,5 -30Z" />
        <path d="M5 -30 C0 -40,6 -46,13 -45 C8 -41,6 -36,5 -30Z" />
        <path d="M5 -30 C-6 -32,-12 -24,-12 -16 C-7 -22,-1 -27,5 -30Z" />
        <path d="M5 -30 C16 -31,20 -22,19 -15 C15 -22,10 -27,5 -30Z" />
      </g>
      <circle cx="4" cy="-29" r="1.8" fill="#6b4a2a" stroke={T} strokeWidth=".5" />
    </g>
  );
}

function Arbusto({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={T} strokeWidth=".9">
      <circle cx="-6" cy="-3" r="6" fill={PASTO_OSC} />
      <circle cx="5" cy="-4" r="7" fill={HOJA} />
      <circle cx="0" cy="-9" r="6" fill={PASTO_OSC} />
      <path d="M-3 -10 q2 -2 4 0 M4 -6 q2 -2 4 0" fill="none" strokeWidth=".6" opacity=".6" />
    </g>
  );
}

/** Ola dibujada a mano, con la cresta enrollada estilo manga. */
function Ola({ x, y, s = 1, o = 0.55 }: { x: number; y: number; s?: number; o?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={T} strokeLinecap="round" opacity={o}>
      <path d="M-14 2 C-8 -2, -2 -12, 8 -10 C14 -9, 15 -3, 10 -2 C7 -1, 6 -5, 8 -6" strokeWidth="1.4" />
      <path d="M-22 4 C-12 3, 4 4, 22 2" strokeWidth="1" />
      <path d="M-4 -9 l-2 -3 M2 -11 l0 -3" strokeWidth=".8" />
    </g>
  );
}

/** Anillos de agua y espuma alrededor de una costa. */
function Costa({ cx, cy, rx, ry, s }: { cx: number; cy: number; rx: number; ry: number; s: number }) {
  return (
    <g fill="none" stroke={T}>
      <path d={contorno(cx, cy, rx * 1.32, ry * 1.4, s)} strokeWidth=".7" opacity=".14" />
      <path d={contorno(cx, cy, rx * 1.18, ry * 1.22, s)} strokeWidth=".9" opacity=".22" />
      <path d={contorno(cx, cy, rx * 1.07, ry * 1.09, s)} stroke="#fffaf0" strokeWidth="2.2" strokeDasharray="3 5" opacity=".7" />
    </g>
  );
}

/* ---------- Las cuatro islas ---------- */

function IslaUniversidad() {
  return (
    <g>
      <Costa cx={175} cy={392} rx={138} ry={66} s={1} />
      <path d={contorno(175, 392, 138, 66, 1)} fill={ARENA} stroke={T} strokeWidth="2" />
      {/* Acantilados al oeste */}
      <path d="M44 392 L52 356 L74 338 L96 346 L92 382 L70 414Z" fill={ROCA} stroke={T} strokeWidth="1.6" />
      <path d="M52 356 L66 372 L70 414 M74 338 L80 370 M60 360 l-5 18 M84 352 l-3 16" stroke={T} strokeWidth=".8" fill="none" opacity=".7" />
      <path d="M66 372 L92 382 L70 414Z" fill={ROCA_OSC} opacity=".55" />
      {/* Meseta verde */}
      <path d={contorno(178, 376, 104, 46, 2)} fill={PASTO} stroke={T} strokeWidth="1.4" />
      <path d="M110 392 l6 -4 M126 398 l6 -4 M232 394 l6 -4 M246 386 l6 -4" stroke={T} strokeWidth=".7" opacity=".5" />
      {/* Camino a la academia */}
      <path d="M212 360 C236 372, 248 392, 262 402" fill="none" stroke="#a5825a" strokeWidth="3" strokeDasharray="1 4" strokeLinecap="round" />
      {/* Academia: dos torres de piedra y la sala de columnas */}
      <g stroke={T} strokeWidth="1.4" strokeLinejoin="round">
        <rect x="126" y="290" width="22" height="66" fill={PIEDRA} />
        <path d="M122 290 L137 262 L152 290Z" fill={TEJA} />
        <path d="M131 304 v10 M143 304 v10 M131 330 v10 M143 330 v10" strokeWidth="2" />
        <rect x="210" y="300" width="20" height="56" fill={PIEDRA} />
        <path d="M206 300 L220 276 L234 300Z" fill={TEJA} />
        <path d="M220 312 v10 M220 334 v10" strokeWidth="2" />
        <rect x="148" y="324" width="62" height="32" fill={PIEDRA} />
        <path d="M144 324 L179 304 L214 324Z" fill={TEJA} />
        <path d="M156 330 v24 M168 330 v24 M190 330 v24 M202 330 v24" strokeWidth="1.8" />
        <path d="M174 356 v-12 a5 5 0 0 1 10 0 v12" fill="#5a4026" />
        <circle cx="179" cy="316" r="3" fill={PIEDRA} />
        <path d="M137 262 V246" strokeWidth="1.2" />
        <path d="M137 246 L150 250 L137 254Z" fill={ROJO} strokeWidth=".8" />
        <path d="M128 296 h18 M212 306 h16" strokeWidth=".7" opacity=".6" />
      </g>
      <path d="M126 290 h22 v4 h-22Z M210 300 h20 v4 h-20Z" fill={T} opacity=".2" />
      <Palma x={96} y={386} s={0.9} />
      <Palma x={244} y={378} s={1} f={-1} />
      <Palma x={262} y={392} s={0.75} />
      <Arbusto x={112} y={366} s={0.9} />
      <Arbusto x={236} y={358} s={0.8} />
      <Arbusto x={158} y={398} s={0.7} />
      {/* Muelle de madera */}
      <g stroke={T} strokeWidth="1.1">
        <rect x="256" y="399" width="64" height="7" fill={MADERA} />
        <path d="M264 399 v7 M274 399 v7 M284 399 v7 M294 399 v7 M304 399 v7 M314 399 v7" strokeWidth=".6" />
        <path d="M262 406 v7 M282 406 v8 M302 406 v8 M318 406 v7" strokeWidth="1.6" />
      </g>
    </g>
  );
}

function IslaFreelance() {
  return (
    <g>
      <Costa cx={398} cy={170} rx={104} ry={52} s={3} />
      <path d={contorno(398, 170, 104, 52, 3)} fill={ARENA} stroke={T} strokeWidth="2" />
      {/* Colinas con sombreado de tinta */}
      <path d="M318 182 C334 132, 364 118, 392 178Z" fill={PASTO} stroke={T} strokeWidth="1.5" />
      <path d="M372 180 C392 108, 430 96, 466 178Z" fill={PASTO_OSC} stroke={T} strokeWidth="1.5" />
      <path d="M440 136 l8 10 M446 128 l10 12 M452 144 l7 9 M370 150 l7 9 M376 142 l8 10" stroke={T} strokeWidth=".8" opacity=".55" />
      {/* Atalaya sobre la colina */}
      <g stroke={T} strokeWidth="1.3" strokeLinejoin="round">
        <path d="M412 124 L416 98 M432 124 L428 98 M413 116 L431 106 M431 116 L413 106" fill="none" />
        <rect x="408" y="90" width="28" height="9" fill={MADERA} />
        <path d="M404 90 L422 74 L440 90Z" fill={TEJA} />
        <path d="M422 74 V62" />
        <path d="M422 62 L433 65 L422 68Z" fill={ROJO} strokeWidth=".8" />
      </g>
      {/* Casitas del puerto */}
      <g stroke={T} strokeWidth="1.2" strokeLinejoin="round">
        <rect x="350" y="186" width="16" height="12" fill={PIEDRA} />
        <path d="M347 186 L358 176 L369 186Z" fill={TEJA} />
        <rect x="372" y="190" width="14" height="10" fill={PIEDRA} />
        <path d="M369 190 L379 181 L389 190Z" fill="#8b5a2b" />
        <rect x="394" y="186" width="18" height="13" fill={PIEDRA} />
        <path d="M391 186 L403 175 L415 186Z" fill={TEJA} />
        <path d="M356 198 v-5 h4 v5 M378 200 v-4 h3 v4 M400 199 v-5 h4 v5" fill="#4e6a7a" strokeWidth=".8" />
      </g>
      <Palma x={322} y={184} s={0.85} />
      <Palma x={470} y={182} s={0.9} f={-1} />
      <Arbusto x={430} y={184} s={0.7} />
      {/* Embarcadero */}
      <g stroke={T} strokeWidth="1">
        <rect x="438" y="200" width="32" height="6" fill={MADERA} />
        <path d="M444 206 v6 M456 206 v6 M468 206 v6" strokeWidth="1.5" />
      </g>
    </g>
  );
}

function IslaTR4() {
  return (
    <g>
      <Costa cx={612} cy={404} rx={96} ry={50} s={5} />
      {/* Arrecifes */}
      <g fill={ROCA_OSC} stroke={T} strokeWidth=".7">
        {[
          [708, 420, 4],
          [718, 410, 3],
          [724, 428, 2.5],
          [512, 438, 3.5],
          [524, 448, 2.5],
          [690, 452, 3],
          [560, 462, 2.5],
        ].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={r * 1.5} ry={r} />
        ))}
      </g>
      <path d="M700 414 q8 -4 16 0 M506 444 q8 -4 16 0 M682 458 q8 -4 16 0" stroke="#fffaf0" strokeWidth="1.6" fill="none" opacity=".8" />
      <path d={contorno(612, 404, 96, 50, 5)} fill={ARENA} stroke={T} strokeWidth="2" />
      <path d={contorno(600, 398, 62, 28, 6)} fill={PASTO} stroke={T} strokeWidth="1.2" opacity=".9" />
      {/* Agujas de roca */}
      <g stroke={T} strokeWidth="1.5" strokeLinejoin="round">
        <path d="M560 396 L572 336 L586 344 L594 398Z" fill={ROCA} />
        <path d="M572 336 L580 370 L594 398 L586 344Z" fill={ROCA_OSC} opacity=".6" />
        <path d="M596 398 L612 352 L626 400Z" fill={ROCA} />
        <path d="M612 352 L618 380 L626 400Z" fill={ROCA_OSC} opacity=".6" />
        <path d="M566 360 l6 4 M574 376 l7 3 M604 372 l5 3" strokeWidth=".7" fill="none" />
      </g>
      {/* Campamento */}
      <g stroke={T} strokeWidth="1.2" strokeLinejoin="round">
        <path d="M630 410 L644 386 L658 410Z" fill={VELA} />
        <path d="M637 410 L644 386 M651 410 L644 386" stroke={ROJO} strokeWidth="2" />
        <path d="M630 410 L644 386 L658 410Z" fill="none" />
        <path d="M660 416 L672 396 L684 416Z" fill="#d9c08a" />
        <path d="M672 396 V380" />
        <path d="M672 380 L683 383 L672 386Z" fill={ROJO} strokeWidth=".7" />
        <path d="M616 418 l4 -6 l4 6 M614 418 h12" fill="none" />
        <path d="M620 410 q2 -6 0 -9 q3 3 2 9" fill="#e8913a" strokeWidth=".6" />
      </g>
      <Palma x={548} y={408} s={0.85} />
      <Palma x={690} y={402} s={0.8} f={-1} />
      {/* Embarcadero al noreste */}
      <g stroke={T} strokeWidth="1">
        <rect x="632" y="356" width="26" height="6" fill={MADERA} />
        <path d="M638 362 v6 M650 362 v6" strokeWidth="1.5" />
      </g>
    </g>
  );
}

function IslaCuotaClara() {
  return (
    <g>
      <Costa cx={800} cy={226} rx={104} ry={58} s={7} />
      <path d={contorno(800, 226, 104, 58, 7)} fill={ARENA} stroke={T} strokeWidth="2" />
      <path d={contorno(806, 218, 76, 38, 8)} fill={PASTO} stroke={T} strokeWidth="1.3" />
      {/* Muralla con almenas y bastión */}
      <g stroke={T} strokeWidth="1.3" strokeLinejoin="round">
        <path
          d="M772 262 L772 254 L778 254 L778 258 L784 258 L784 254 L790 254 L790 258 L796 258 L796 254 L802 254 L802 258 L808 258 L808 254 L814 254 L814 258 L820 258 L820 254 L826 254 L826 262Z"
          fill={PIEDRA}
        />
        <path d="M826 266 V236 h6 v-4 h5 v4 h6 v-4 h5 v4 h6 v30Z" fill={PIEDRA} />
        <path d="M836 248 v8" strokeWidth="2" />
        <path d="M772 262 h54" strokeWidth=".7" opacity=".6" />
      </g>
      {/* Faro */}
      <g className="faro-haz" fill="#ffe7a0" opacity=".45">
        <path d="M768 128 L690 104 L690 140Z" />
        <path d="M772 128 L850 108 L850 142Z" />
      </g>
      <g stroke={T} strokeWidth="1.4" strokeLinejoin="round">
        <path d="M758 214 L764 142 L776 142 L782 214Z" fill="#f6efdc" />
        <path d="M760.5 190 L779.5 190 L778.4 176 L761.6 176Z M762.6 162 L777.4 162 L776.6 150 L763.4 150Z" fill={ROJO} />
        <rect x="761" y="130" width="18" height="12" fill="#ffe08a" />
        <path d="M761 136 h18 M767 130 v12 M773 130 v12" strokeWidth=".7" />
        <path d="M758 130 L770 116 L782 130Z" fill={TEJA} />
        <path d="M756 142 h28" strokeWidth="2" />
        <path d="M766 214 v-10 a4 4 0 0 1 8 0 v10" fill="#5a4026" strokeWidth="1" />
      </g>
      {/* Casa del farero */}
      <g stroke={T} strokeWidth="1.2" strokeLinejoin="round">
        <rect x="788" y="200" width="22" height="14" fill={PIEDRA} />
        <path d="M785 200 L799 188 L813 200Z" fill={TEJA} />
      </g>
      <Palma x={852} y={222} s={0.85} f={-1} />
      <Palma x={738} y={232} s={0.75} />
      <Arbusto x={824} y={206} s={0.8} />
      <Arbusto x={750} y={208} s={0.65} />
      {/* Embarcadero */}
      <g stroke={T} strokeWidth="1">
        <rect x="704" y="250" width="30" height="6" fill={MADERA} />
        <path d="M710 256 v6 M722 256 v6 M732 256 v6" strokeWidth="1.5" />
      </g>
    </g>
  );
}

const ISLAS = [IslaUniversidad, IslaFreelance, IslaTR4, IslaCuotaClara];

/** Serpiente marina original asomando entre las olas. */
function Serpiente() {
  return (
    <g aria-hidden="true">
      {[
        [352, 472, 30, "serpiente-a"],
        [398, 470, 26, "serpiente-b"],
      ].map(([x, y, w, c]) => (
        <g key={String(x)} className={String(c)}>
          <path
            d={`M${x} ${y} C${Number(x) + 2} ${Number(y) - 30}, ${Number(x) + Number(w) - 2} ${Number(y) - 30}, ${Number(x) + Number(w)} ${y}`}
            fill="#5e8b80"
            stroke={T}
            strokeWidth="1.6"
          />
          <path
            d={`M${Number(x) + 5} ${y} C${Number(x) + 7} ${Number(y) - 20}, ${Number(x) + Number(w) - 7} ${Number(y) - 20}, ${Number(x) + Number(w) - 5} ${y}`}
            fill="none"
            stroke="#cfe0c4"
            strokeWidth="2.2"
            opacity=".7"
          />
          <path
            d={`M${Number(x) + 8} ${Number(y) - 16} l-3 -6 l6 3 M${Number(x) + Number(w) / 2} ${Number(y) - 22} l0 -7 l4 5 M${Number(x) + Number(w) - 8} ${Number(y) - 16} l3 -6 l-6 3`}
            fill="#4a7268"
            stroke={T}
            strokeWidth=".8"
          />
        </g>
      ))}
      {/* Cabeza */}
      <g className="serpiente-c">
        <path
          d="M440 474 C438 446, 450 424, 474 420 C494 417, 506 428, 502 440 C499 448, 486 449, 474 446 C466 452, 462 462, 464 474Z"
          fill="#5e8b80"
          stroke={T}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M446 470 C446 452, 452 440, 462 434" fill="none" stroke="#cfe0c4" strokeWidth="2.4" opacity=".7" />
        <path d="M448 440 l-8 -6 l9 0 M452 430 l-6 -9 l9 4 M460 422 l-2 -10 l7 7 M470 418 l2 -10 l4 9" fill="#4a7268" stroke={T} strokeWidth=".9" strokeLinejoin="round" />
        <path d="M488 440 l3 4 l3 -4 M496 438 l2 3 l2 -3" fill="#fffaf0" stroke={T} strokeWidth=".6" />
        <circle cx="484" cy="428" r="4.2" fill="#fffaf0" stroke={T} strokeWidth="1" />
        <circle cx="485" cy="428.5" r="2" fill={T} />
        <circle cx="498" cy="430" r=".9" fill={T} />
        <path d="M478 424 q6 -4 11 -1" fill="none" stroke={T} strokeWidth="1.2" />
      </g>
      {/* Espuma donde sale del agua */}
      <path d="M344 474 q8 -5 16 0 q8 5 16 0 M388 472 q6 -4 12 0 q6 4 12 0 M432 476 q8 -5 16 0 q8 5 16 0 q6 -4 10 0" fill="none" stroke="#fffaf0" strokeWidth="2" opacity=".85" />
      <path d="M340 478 H480" stroke={T} strokeWidth=".8" opacity=".35" />
    </g>
  );
}

/** Rosa de los vientos ornamental. */
function Rosa({ x, y }: { x: number; y: number }) {
  const puntas = (largo: number, ancho: number, giro: number, claro: string, oscuro: string) =>
    [0, 90, 180, 270].map((a) => (
      <g key={a} transform={`rotate(${a + giro})`}>
        <path d={`M0 ${-largo} L${ancho} 0 L0 0Z`} fill={claro} stroke={T} strokeWidth=".8" />
        <path d={`M0 ${-largo} L${-ancho} 0 L0 0Z`} fill={oscuro} stroke={T} strokeWidth=".8" />
      </g>
    ));
  return (
    <g transform={`translate(${x} ${y})`} aria-hidden="true">
      <circle r="50" fill="none" stroke={T} strokeWidth="1.4" />
      <circle r="45" fill="none" stroke={T} strokeWidth=".7" />
      <g stroke={T}>
        {Array.from({ length: 32 }, (_, i) => (
          <path key={i} d={`M0 -45 V${i % 2 ? -42 : -39}`} transform={`rotate(${i * 11.25})`} strokeWidth={i % 4 === 0 ? 1.2 : 0.6} />
        ))}
      </g>
      {puntas(30, 4, 22.5, "#efe2c2", "#b89a68")}
      {puntas(38, 6, 45, "#efe2c2", "#8d6b3f")}
      {puntas(56, 8, 0, "#f6ecd2", T)}
      <circle r="6" fill="#efe2c2" stroke={T} strokeWidth="1" />
      <circle r="2.2" fill={ROJO} />
      <text y="-62" textAnchor="middle" fontSize="20" fontWeight="700" fill={ROJO} className="font-display">
        N
      </text>
    </g>
  );
}

/** Barco original de la travesía: carabela con sombrero de paja en la vela. */
function Barco() {
  return (
    <g className="barco-balanceo">
      <path d="M-34 10 q8 -4 16 0 M18 12 q8 -4 16 0" stroke="#fffaf0" strokeWidth="2" fill="none" opacity=".9" />
      {/* Foque */}
      <path d="M4 -44 L32 -4 L6 -6Z" fill="#ece0c2" stroke={T} strokeWidth="1.1" strokeLinejoin="round" />
      {/* Casco */}
      <path d="M-30 -3 L29 -3 Q27 9 14 11 L-21 11 Q-30 7 -30 -3Z" fill={MADERA} stroke={T} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M-28 2 H26 M-26 6.5 H20" stroke={T} strokeWidth=".7" opacity=".6" />
      <path d="M-30 -3 V-11 H-17 L-15 -3Z" fill="#8f6639" stroke={T} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M-27 -9 h3 v3 h-3Z M-22 -9 h3 v3 h-3Z" fill="#ffe08a" stroke={T} strokeWidth=".5" />
      {/* Proa en voluta */}
      <path d="M29 -3 Q39 -6 37 -14 Q34 -19 30 -15 Q29 -11 33 -11" fill="none" stroke={T} strokeWidth="2" strokeLinecap="round" />
      {/* Mástil, verga y vela */}
      <path d="M0 -3 V-58" stroke={T} strokeWidth="2.2" />
      <path d="M-17 -51 Q0 -47 17 -51 Q20 -35 17 -19 Q0 -15 -17 -19 Q-20 -35 -17 -51Z" fill={VELA} stroke={T} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M-19 -51 H19" stroke={T} strokeWidth="1.8" strokeLinecap="round" />
      {/* Sombrero de paja */}
      <ellipse cx="0" cy="-30" rx="10" ry="2.8" fill="#e3b84d" stroke={T} strokeWidth=".9" />
      <path d="M-5.5 -30.5 Q-5.5 -39 0 -39 Q5.5 -39 5.5 -30.5Z" fill="#e3b84d" stroke={T} strokeWidth=".9" />
      <path d="M-5.5 -33.6 H5.5 V-31.2 H-5.5Z" fill={ROJO} />
      {/* Banderín */}
      <path d="M0 -58 L15 -55 L0 -52Z" fill={ROJO} stroke={T} strokeWidth=".8" />
    </g>
  );
}

/* ---------- La carta ---------- */

export default function CartaNautica({ actual, elegir }: { actual: number; elegir: (i: number) => void }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const g = (n: string) => `${n}${id}`;
  const ruta = useRef<SVGPathElement>(null);
  const estela = useRef<SVGGElement>(null);
  const barco = useRef<SVGGElement>(null);
  const largos = useRef<number[]>([]);
  const posicion = useRef(0);
  const [encima, setEncima] = useState<number | null>(null);

  function colocar(l: number) {
    const path = ruta.current!;
    const p = path.getPointAtLength(l);
    const q = path.getPointAtLength(Math.min(l + 3, path.getTotalLength()));
    const r = path.getPointAtLength(Math.max(l - 3, 0));
    const giro = q.x - r.x < 0 ? -1 : 1;
    barco.current!.setAttribute("transform", `translate(${f1(p.x)} ${f1(p.y + 2)}) scale(${giro * 1.05} 1.05)`);
    posicion.current = l;
  }

  function pintarEstela(a: number, b: number, total: number) {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    estela.current?.querySelectorAll("path").forEach((p) => {
      p.style.strokeDasharray = `0 ${f1(lo)} ${f1(hi - lo)} ${f1(total + 20)}`;
    });
  }

  useEffect(() => {
    const path = ruta.current!;
    const total = path.getTotalLength();
    largos.current = muelles.map((m) => {
      let mejor = 0;
      let dist = Infinity;
      for (let l = 0; l <= total; l += total / 600) {
        const p = path.getPointAtLength(l);
        const d = (p.x - m.x) ** 2 + (p.y - m.y) ** 2;
        if (d < dist) [dist, mejor] = [d, l];
      }
      return mejor;
    });
    colocar(largos.current[0]);
  }, []);

  // El barco navega hasta la isla elegida y deja una estela roja que se desvanece
  useEffect(() => {
    const destino = largos.current[actual];
    if (destino === undefined) return;
    const origen = posicion.current;
    if (Math.abs(destino - origen) < 1) return;
    const total = ruta.current!.getTotalLength();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return colocar(destino);
    const dur = 700 + Math.abs(destino - origen) * 1.3;
    const inicio = performance.now();
    const est = estela.current!;
    est.style.transition = "none";
    est.style.opacity = "1";
    let id = 0;
    let apagar = 0;
    const paso = (t: number) => {
      const k = Math.min((t - inicio) / dur, 1);
      const suave = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      const l = origen + (destino - origen) * suave;
      colocar(l);
      // La estela cubre solo el último tramo recorrido (hasta 160 unidades detrás del barco)
      if (destino > origen) pintarEstela(Math.max(origen, l - 160), l, total);
      else pintarEstela(l, Math.min(origen, l + 160), total);
      if (k < 1) id = requestAnimationFrame(paso);
      else
        apagar = window.setTimeout(() => {
          est.style.transition = "opacity 900ms ease-out";
          est.style.opacity = "0";
        }, 150);
    };
    id = requestAnimationFrame(paso);
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(apagar);
    };
  }, [actual]);

  const olas: [number, number, number][] = [
    [300, 70, 1],
    [560, 64, 0.9],
    [660, 120, 1.1],
    [96, 150, 1],
    [210, 200, 0.9],
    [520, 270, 1],
    [300, 300, 1.1],
    [880, 330, 1],
    [930, 410, 0.9],
    [760, 470, 1],
    [470, 120, 0.8],
    [80, 470, 0.9],
    [250, 470, 0.85],
    [960, 220, 0.8],
    [640, 190, 0.8],
  ];

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block w-full [filter:drop-shadow(0_30px_40px_rgb(0_0_0/0.6))]"
        role="group"
        aria-label="Carta náutica de la travesía"
      >
        <defs>
          <clipPath id={g("papel")}>
            <path d={PAPEL} />
          </clipPath>
          <clipPath id={g("marco")}>
            <rect x="34" y="34" width="932" height="452" />
          </clipPath>
          <radialGradient id={g("fondo")} cx="0.5" cy="0.45" r="0.75">
            <stop offset="0" stopColor="#efe0bf" />
            <stop offset="0.65" stopColor="#e2cc9e" />
            <stop offset="1" stopColor="#c9a86e" />
          </radialGradient>
          <filter id={g("manchas")} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.011 0.016" numOctaves="4" seed="5" />
            <feColorMatrix values="0 0 0 0 .42  0 0 0 0 .27  0 0 0 0 .12  1.5 0 0 0 -.62" />
          </filter>
          <filter id={g("grano")} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="2" />
            <feColorMatrix values="0 0 0 0 .25  0 0 0 0 .16  0 0 0 0 .08  0 0 0 .55 -.1" />
          </filter>
          <filter id={g("quemado")} x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation="11" />
          </filter>
          <filter id={g("acuarela")} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <filter id={g("brillo")} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>

        {/* Pergamino envejecido */}
        <path d={PAPEL} fill={`url(#${g("fondo")})`} />
        <g clipPath={`url(#${g("papel")})`}>
          <rect width={W} height={H} filter={`url(#${g("manchas")})`} opacity=".55" />
          <ellipse cx="150" cy="120" rx="90" ry="50" fill="#a87b45" opacity=".12" filter={`url(#${g("acuarela")})`} />
          <ellipse cx="880" cy="450" rx="120" ry="60" fill="#a87b45" opacity=".14" filter={`url(#${g("acuarela")})`} />
          {/* Lavado de agua alrededor de las islas */}
          <g fill="#6f9a95" opacity=".2" filter={`url(#${g("acuarela")})`}>
            <ellipse cx="175" cy="392" rx="175" ry="95" />
            <ellipse cx="398" cy="170" rx="135" ry="78" />
            <ellipse cx="612" cy="404" rx="125" ry="76" />
            <ellipse cx="800" cy="226" rx="135" ry="84" />
          </g>
          <path d={PAPEL} fill="none" stroke="#5a3a1a" strokeWidth="30" opacity=".5" filter={`url(#${g("quemado")})`} />
          <rect width={W} height={H} filter={`url(#${g("grano")})`} opacity=".5" />
        </g>
        <path d={PAPEL} fill="none" stroke="#6b4a26" strokeWidth="1.2" opacity=".6" />

        {/* Doble marco náutico */}
        <rect x="24" y="24" width="952" height="472" fill="none" stroke={T} strokeWidth="1.8" opacity=".6" />
        <rect x="34" y="34" width="932" height="452" fill="none" stroke={T} strokeWidth=".8" opacity=".5" />
        <g stroke={T} strokeWidth=".8" opacity=".45">
          {Array.from({ length: 46 }, (_, i) => (
            <path key={`h${i}`} d={`M${34 + i * 20.26} 24 V${i % 2 ? 34 : 29} M${34 + i * 20.26} 486 V${i % 2 ? 496 : 491}`} />
          ))}
        </g>
        {[
          [24, 24],
          [966, 24],
          [24, 486],
          [966, 486],
        ].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="10" height="10" fill={T} opacity=".55" />
        ))}

        <g clipPath={`url(#${g("marco")})`}>
          {/* Líneas de rumbo */}
          <path d={rumbos(500, 268)} stroke={T} strokeWidth=".6" opacity=".14" fill="none" />
          <path d={rumbos(912, 92)} stroke={T} strokeWidth=".5" opacity=".11" fill="none" />
          <path d={rumbos(90, 470)} stroke={ROJO} strokeWidth=".5" opacity=".1" fill="none" />

          {/* Olas */}
          {olas.map(([x, y, s], i) => (
            <Ola key={i} x={x} y={y} s={s} o={0.4 + (i % 3) * 0.1} />
          ))}

          <Serpiente />

          {/* Cartela del título */}
          <g transform="translate(52 50)" aria-hidden="true">
            <path d="M0 6 L14 0 H206 L220 6 L206 12 V40 H14 V12Z" fill="#efe2c2" stroke={T} strokeWidth="1.2" />
            <path d="M14 0 V40 M206 0 V40" stroke={T} strokeWidth=".7" opacity=".6" />
            <text x="110" y="24" textAnchor="middle" fontSize="16" fontStyle="italic" fill={T} className="font-display">
              Carta de la travesía
            </text>
            <text x="110" y="35" textAnchor="middle" fontSize="7" letterSpacing="2" fill={T} opacity=".75" className="font-mono">
              J. TE WINKEL · 2019 – {new Date().getFullYear()}
            </text>
          </g>

          {/* Ruta roja y estela */}
          <path d={RUTA} fill="none" stroke="#fffaf0" strokeWidth="6" strokeLinecap="round" opacity=".55" />
          <path
            ref={ruta}
            d={RUTA}
            fill="none"
            stroke={ROJO}
            strokeWidth="3"
            strokeDasharray="10 8"
            strokeLinecap="round"
            className="ruta-fluye"
          />
          <g ref={estela} style={{ opacity: 0 }} aria-hidden="true">
            <path d={RUTA} fill="none" stroke="#ff5a2e" strokeWidth="10" strokeLinecap="round" opacity=".55" filter={`url(#${g("brillo")})`} />
            <path d={RUTA} fill="none" stroke="#fff3d6" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* Islas */}
          {ISLAS.map((Isla, i) => {
            const et = etapas[i];
            const activa = i === actual;
            const r = rotulos[i];
            return (
              <g
                key={et.corto}
                role="button"
                tabIndex={0}
                aria-label={`${et.corto}, ${et.fechas}`}
                aria-pressed={activa}
                data-encima={encima === i}
                onClick={() => elegir(i)}
                onPointerEnter={() => setEncima(i)}
                onPointerLeave={() => setEncima(null)}
                onFocus={() => setEncima(i)}
                onBlur={() => setEncima(null)}
                onKeyDown={(ev) => {
                  if (ev.key === "Enter" || ev.key === " ") {
                    ev.preventDefault();
                    elegir(i);
                  }
                }}
                className="isla cursor-pointer"
              >
                <Isla />
                <g className="isla-rotulo">
                  <text
                    x={r.x}
                    y={r.y}
                    textAnchor="middle"
                    fontSize="25"
                    fontWeight="650"
                    className="isla-nombre font-display"
                    fill={activa ? ROJO : T}
                    stroke="#efe2c2"
                    strokeWidth="5"
                    paintOrder="stroke"
                    strokeLinejoin="round"
                  >
                    {et.corto}
                  </text>
                  <path
                    d={`M${r.x - 52} ${r.y + 8} Q${r.x} ${r.y + 14} ${r.x + 52} ${r.y + 6}`}
                    fill="none"
                    stroke={ROJO}
                    strokeWidth="2"
                    strokeLinecap="round"
                    pathLength={1}
                    className={`isla-subrayado ${activa ? "isla-subrayado-activo" : ""}`}
                  />
                </g>
              </g>
            );
          })}

          {/* Barco */}
          <g ref={barco} className="pointer-events-none" aria-hidden="true">
            <Barco />
          </g>
        </g>

        <Rosa x={912} y={92} />
      </svg>

      {/* Tooltip de la isla bajo el cursor */}
      {etapas.map((et, i) => (
        <div
          key={et.corto}
          className={`pointer-events-none absolute z-10 -translate-x-1/2 whitespace-nowrap rounded-sm bg-fondo/90 max-md:hidden px-3 py-2 shadow-[0_10px_30px_rgb(0_0_0/0.5)] ring-1 ring-marfil/15 backdrop-blur-sm transition-[opacity,transform] duration-200 ease-out ${
            avisos[i].lado === "arriba"
              ? encima === i
                ? "-translate-y-full opacity-100"
                : "-translate-y-[calc(100%-8px)] opacity-0"
              : encima === i
                ? "translate-y-0 opacity-100"
                : "-translate-y-2 opacity-0"
          }`}
          style={{ left: `${(avisos[i].x / W) * 100}%`, top: `${(avisos[i].y / H) * 100}%` }}
          aria-hidden="true"
        >
          <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-acento">{et.fechas}</span>
          <span className="mt-0.5 block font-display text-base italic text-marfil">{et.rol}</span>
        </div>
      ))}
    </div>
  );
}
