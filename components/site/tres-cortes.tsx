"use client";

import { useState } from "react";

// Tres cortes paralelos en diagonal: cada uno entra por arriba en x0 y sale por abajo en x0 + 60
const cortes = [92, 142, 192];
const DX = 60;
const ALTO = 200;

// Franjas de la roca entre corte y corte
const franjas = [
  `-60,0 ${cortes[0]},0 ${cortes[0] + DX},${ALTO} -60,${ALTO}`,
  `${cortes[0]},0 ${cortes[1]},0 ${cortes[1] + DX},${ALTO} ${cortes[0] + DX},${ALTO}`,
  `${cortes[1]},0 ${cortes[2]},0 ${cortes[2] + DX},${ALTO} ${cortes[1] + DX},${ALTO}`,
  `${cortes[2]},0 400,0 400,${ALTO} ${cortes[2] + DX},${ALTO}`,
];

// Dirección perpendicular a los cortes, para separar las piezas
const largo = Math.hypot(DX, ALTO);
const perp = { x: ALTO / largo, y: -DX / largo };

function Roca() {
  return (
    <g>
      <path d="M96 152 L104 86 L138 56 L190 50 L224 80 L232 140 L206 168 L124 170Z" fill="#6f7680" />
      <path d="M104 86 L138 56 L162 78 L130 110Z" fill="#8a929c" />
      <path d="M162 78 L190 50 L224 80 L196 104Z" fill="#7d858f" />
      <path d="M130 110 L162 78 L196 104 L176 140Z" fill="#646b74" />
      <path d="M96 152 L104 86 L130 110 L124 170Z" fill="#59606a" />
      <path d="M176 140 L196 104 L224 80 L232 140 L206 168Z" fill="#545b64" />
      <path d="M124 170 L130 110 L176 140 L206 168Z" fill="#4b5159" />
      <path d="M96 152 L104 86 L138 56 L190 50 L224 80 L232 140 L206 168 L124 170Z" fill="none" stroke="#1c2024" strokeWidth="2.5" strokeLinejoin="round" />
    </g>
  );
}

/** Tres cortes a la vez sobre una roca. Pulsa otra vez para volver a empezar. */
export default function TresCortes() {
  const [cortada, setCortada] = useState(false);
  const [vez, setVez] = useState(0);

  function pulsar() {
    setCortada((c) => !c);
    setVez((v) => v + 1);
  }

  return (
    <div>
      <button
        type="button"
        onClick={pulsar}
        className="relative block aspect-[330/200] w-full overflow-hidden bg-[radial-gradient(ellipse_at_50%_85%,#1f3a2c,#0b1510_70%)]"
        aria-describedby="cortes-estado"
      >
        <svg viewBox="0 0 330 200" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <defs>
            {franjas.map((f, i) => (
              <clipPath key={i} id={`franja-${i}`}>
                <polygon points={f} />
              </clipPath>
            ))}
          </defs>

          {/* Sombra en el suelo */}
          <ellipse cx="166" cy="176" rx="86" ry="9" fill="#000" opacity=".45" />

          {/* La roca, en cuatro piezas que se separan al cortarla */}
          {franjas.map((_, i) => {
            const k = (i - 1.5) * 7;
            const cae = i % 2 ? 5 : -2;
            return (
              <g
                key={i}
                clipPath={`url(#franja-${i})`}
                style={{
                  transform: cortada
                    ? `translate(${perp.x * k + 0.3 * cae}px, ${perp.y * k + cae}px) rotate(${(i - 1.5) * 1.2}deg)`
                    : "none",
                  transformBox: "fill-box",
                  transformOrigin: "center",
                  transition: `transform ${cortada ? "520ms cubic-bezier(0.22,1,0.36,1) 420ms" : "260ms ease-out"}`,
                }}
              >
                <Roca />
              </g>
            );
          })}

          {/* Los tres tajos */}
          {cortada &&
            cortes.map((x0, i) => (
              <line
                key={`${vez}-${i}`}
                x1={x0 - 14}
                y1={-46}
                x2={x0 + DX + 14}
                y2={ALTO + 46}
                stroke="#e9fff0"
                strokeWidth="3"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="1"
                style={{
                  animation: `corte 150ms cubic-bezier(0.22,1,0.36,1) ${i * 80}ms both, desvanecer 400ms ease-out ${700 + i * 80}ms both`,
                  filter: "drop-shadow(0 0 5px #5dff9b) drop-shadow(0 0 2px #fff)",
                }}
              />
            ))}
        </svg>
        <span className="absolute bottom-3 left-4 font-hud text-sm font-bold tracking-wide text-[#9fe5b8]">
          {cortada ? "Envainar" : "Desenvainar"}
        </span>
      </button>
      <p id="cortes-estado" role="status" className="mt-3 min-h-12 text-texto-suave">
        {cortada ? "Nada pasó." : "Pulsa para dar tres cortes a la vez."}
      </p>
    </div>
  );
}
