"use client";

import { useEffect, useId, useRef, useState } from "react";

const W = 300;
const H = 440;
const BALON = { x: 150, y: 362 };
const PORTERIA = { x0: 122, x1: 178, y: 40 };
const LINEA_PORTERO = 56;

type Punto = { x: number; y: number };
type Final = "gol" | "parada" | "intercepta" | "fuera" | "corta";

// Defensas rivales (las X de la pizarra). Se mueven un poco tras cada jugada.
const RIVALES: Punto[] = [
  { x: 104, y: 214 },
  { x: 196, y: 204 },
  { x: 150, y: 158 },
  { x: 238, y: 262 },
  { x: 64, y: 268 },
];
const COMPANEROS = [
  { x: 86, y: 318, n: "7" },
  { x: 150, y: 262, n: "10" },
  { x: 220, y: 312, n: "9" },
];

const dist = (a: Punto, b: Punto) => Math.hypot(a.x - b.x, a.y - b.y);
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Convierte los puntos del trazo en una curva suave (cuadráticas por los puntos medios). */
function curva(ps: Punto[]) {
  if (ps.length < 3) return `M${ps.map((p) => `${r1(p.x)} ${r1(p.y)}`).join(" L")}`;
  let d = `M${r1(ps[0].x)} ${r1(ps[0].y)}`;
  for (let i = 1; i < ps.length - 1; i++) {
    const m = { x: (ps[i].x + ps[i + 1].x) / 2, y: (ps[i].y + ps[i + 1].y) / 2 };
    d += ` Q${r1(ps[i].x)} ${r1(ps[i].y)} ${r1(m.x)} ${r1(m.y)}`;
  }
  const u = ps[ps.length - 1];
  return `${d} L${r1(u.x)} ${r1(u.y)}`;
}

function mensajeGol(goles: number) {
  if (goles === 2) return "Empate en el descuento. Queda tiempo para otra.";
  if (goles === 3) return "Remontada. Hasta el final.";
  return "Otro más. Esto ya es goleada.";
}

/**
 * Pizarra táctica: minuto 90, perdiendo 1–2. Se dibuja la jugada desde el balón y la pelota sigue el trazo.
 * Las X son la defensa rival y el portero se mueve bajo palos.
 */
export default function Pizarra() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const g = (n: string) => `${n}${id}`;

  const svg = useRef<SVGSVGElement>(null);
  const trazo = useRef<SVGPathElement>(null);
  const balon = useRef<SVGGElement>(null);
  const portero = useRef<SVGGElement>(null);
  const red = useRef<SVGGElement>(null);
  const rotulo = useRef<HTMLSpanElement>(null);
  const marcas = useRef<(SVGGElement | null)[]>([]);
  const puntos = useRef<Punto[]>([]);
  const dibujando = useRef(false);
  const ocupado = useRef(false);
  const porteroX = useRef(150);

  const [goles, setGoles] = useState(1);
  const [minuto, setMinuto] = useState(0);
  const [rivales, setRivales] = useState(RIVALES);
  const [jugado, setJugado] = useState(false);
  const [mensaje, setMensaje] = useState("Arrastra desde el balón y dibuja la jugada hasta la portería.");

  // El portero se mueve bajo palos mientras la pizarra está en pantalla
  useEffect(() => {
    const el = svg.current!;
    const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const paso = (t: number) => {
      const x = reducir ? 150 : 150 + Math.sin(t / 640) * 16 + Math.sin(t / 1730) * 5;
      porteroX.current = x;
      portero.current?.setAttribute("transform", `translate(${x.toFixed(1)} ${LINEA_PORTERO})`);
      raf = requestAnimationFrame(paso);
    };
    const io = new IntersectionObserver(([v]) => {
      if (v.isIntersecting && !raf) raf = requestAnimationFrame(paso);
      if (!v.isIntersecting) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  function aPizarra(e: React.PointerEvent): Punto {
    const r = svg.current!.getBoundingClientRect();
    return {
      x: Math.min(W - 8, Math.max(8, ((e.clientX - r.left) / r.width) * W)),
      y: Math.min(H - 8, Math.max(8, ((e.clientY - r.top) / r.height) * H)),
    };
  }

  function colocarBalon(p: Punto, giro = 0) {
    balon.current!.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${giro.toFixed(0)})`);
  }

  function empezar(e: React.PointerEvent) {
    if (ocupado.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dibujando.current = true;
    puntos.current = [BALON];
    trazo.current!.setAttribute("d", curva(puntos.current));
    trazo.current!.style.opacity = "1";
    setJugado(true);
  }

  function seguir(e: React.PointerEvent) {
    if (!dibujando.current) return;
    const p = aPizarra(e);
    const ps = puntos.current;
    if (dist(ps[ps.length - 1], p) < 5 || ps.length > 220) return;
    ps.push(p);
    trazo.current!.setAttribute("d", curva(ps));
  }

  function soltar() {
    if (!dibujando.current) return;
    dibujando.current = false;
    if (trazo.current!.getTotalLength() < 40) {
      trazo.current!.setAttribute("d", "");
      setMensaje("Dibuja una jugada más larga: desde el balón hasta la portería.");
      return;
    }
    jugar();
  }

  /** Jugada automática: una curva aleatoria del balón a la portería (sirve con teclado o si no quieres dibujar). */
  function automatica() {
    if (ocupado.current) return;
    setJugado(true);
    // Prueba curvas al azar hasta encontrar una que no pase por encima de la defensa
    const generar = () => {
      const lado = Math.random() < 0.5 ? -1 : 1;
      const fin = { x: 150 + lado * (17 + Math.random() * 8), y: 30 };
      const ctrl = { x: 150 - lado * (40 + Math.random() * 110), y: 150 + Math.random() * 140 };
      return Array.from({ length: 31 }, (_, i) => {
        const t = i / 30;
        return {
          x: (1 - t) ** 2 * BALON.x + 2 * (1 - t) * t * ctrl.x + t * t * fin.x,
          y: (1 - t) ** 2 * BALON.y + 2 * (1 - t) * t * ctrl.y + t * t * fin.y,
        };
      });
    };
    let ps = generar();
    for (let i = 0; i < 40 && ps.some((p) => rivales.some((r) => dist(p, r) < 14)); i++) ps = generar();
    puntos.current = ps;
    trazo.current!.setAttribute("d", curva(ps));
    trazo.current!.style.opacity = "1";
    jugar();
  }

  function jugar() {
    ocupado.current = true;
    const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const camino = trazo.current!;
    const largo = camino.getTotalLength();
    const duracion = reducir ? 1 : Math.min(1700, 320 + largo * 2.1);
    // El reloj arranca en el primer fotograma de la animación
    let inicio = -1;
    let paradaRevisada = false;

    const paso = (t: number) => {
      if (inicio < 0) inicio = t;
      const k = Math.min((t - inicio) / duracion, 1);
      const s = largo * (1 - (1 - k) ** 2);
      const p = camino.getPointAtLength(s);
      colocarBalon(p, s * 3);

      const tocado = rivales.findIndex((r) => dist(p, r) < 10);
      if (tocado >= 0) return terminar("intercepta", p, tocado);
      const enArco = p.x > PORTERIA.x0 - 14 && p.x < PORTERIA.x1 + 14;
      if (!paradaRevisada && p.y <= LINEA_PORTERO + 3 && enArco) {
        paradaRevisada = true;
        if (Math.abs(p.x - porteroX.current) < 10) return terminar("parada", p);
      }
      if (p.y <= PORTERIA.y + 1) return terminar(p.x > PORTERIA.x0 && p.x < PORTERIA.x1 ? "gol" : "fuera", p);
      if (k < 1) requestAnimationFrame(paso);
      else terminar("corta", p);
    };
    requestAnimationFrame(paso);
  }

  function terminar(fin: Final, p: Punto, rival = -1) {
    const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMinuto((m) => m + 1);

    if (fin === "gol") {
      const total = goles + 1;
      setGoles(total);
      setMensaje(mensajeGol(total));
      colocarBalon({ x: p.x, y: PORTERIA.y - 9 });
      if (!reducir) {
        red.current?.animate(
          [
            { transform: "translateY(0) scaleY(1)" },
            { transform: "translateY(-3px) scaleY(1.35)", offset: 0.25 },
            { transform: "translateY(0) scaleY(0.92)", offset: 0.6 },
            { transform: "translateY(0) scaleY(1)" },
          ],
          { duration: 700, easing: "cubic-bezier(0.2,0.8,0.2,1)" },
        );
        rotulo.current?.animate(
          [
            { opacity: 0, transform: "translate(-50%,-50%) scale(0.7)" },
            { opacity: 1, transform: "translate(-50%,-50%) scale(1.06)", offset: 0.25 },
            { opacity: 1, transform: "translate(-50%,-50%) scale(1)", offset: 0.75 },
            { opacity: 0, transform: "translate(-50%,-50%) scale(1)" },
          ],
          { duration: 1500, easing: "cubic-bezier(0.23,1,0.32,1)" },
        );
      }
    } else if (fin === "parada") {
      const lado = p.x < porteroX.current ? -1 : 1;
      const rebote = { x: p.x + lado * 46, y: p.y + 54 };
      balon.current?.animate(
        [{ transform: `translate(${p.x}px,${p.y}px)` }, { transform: `translate(${rebote.x}px,${rebote.y}px) rotate(220deg)` }],
        { duration: reducir ? 1 : 420, easing: "cubic-bezier(0.2,0.8,0.2,1)", fill: "forwards" },
      );
      setMensaje("¡Parada! El portero adivinó el palo.");
    } else if (fin === "intercepta") {
      const r = rivales[rival];
      const en = `translate(${r.x}px, ${r.y}px)`;
      marcas.current[rival]?.animate(
        [{ transform: `${en} scale(1)` }, { transform: `${en} scale(1.6)` }, { transform: `${en} scale(1)` }],
        { duration: reducir ? 1 : 380, easing: "cubic-bezier(0.2,0.8,0.2,1)" },
      );
      setMensaje("Interceptado. Busca el hueco entre la defensa.");
    } else if (fin === "fuera") {
      setMensaje("Fuera por poco. Apunta entre los palos.");
    } else {
      setMensaje("Le faltó camino: termina la jugada dentro de la portería.");
    }

    // Se borra la pizarra y la defensa se recoloca
    window.setTimeout(
      () => {
        trazo.current!.style.opacity = "0";
        balon.current?.getAnimations().forEach((a) => a.cancel());
        colocarBalon(BALON);
        setRivales(RIVALES.map((r) => ({ x: r.x + (Math.random() - 0.5) * 26, y: r.y + (Math.random() - 0.5) * 18 })));
        ocupado.current = false;
      },
      reducir ? 600 : 1500,
    );
  }

  function reiniciar() {
    if (ocupado.current) return;
    setGoles(1);
    setMinuto(0);
    setRivales(RIVALES);
    setMensaje("Arrastra desde el balón y dibuja la jugada hasta la portería.");
  }

  const tiza = "#e9eee8";

  return (
    <div>
      {/* Marcador */}
      <div className="flex items-center justify-between gap-3 rounded-sm bg-black px-3.5 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] ring-1 ring-marfil/10">
        <span className="tabular-nums text-acento">
          90{minuto > 0 ? `+${minuto}` : ""}&rsquo;
        </span>
        <span className="flex items-center gap-2.5 tabular-nums">
          <span className="text-marfil">Madrid</span>
          <span className="text-base font-medium text-marfil">
            {goles}
            <span className="mx-1 text-suave">–</span>2
          </span>
          <span className="text-suave">Rival</span>
        </span>
      </div>

      <div className="relative mt-3 select-none">
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full rounded-sm bg-[radial-gradient(ellipse_at_50%_35%,#16201a,#0b110d_75%)]"
          role="img"
          aria-label={`Pizarra táctica. Minuto 90${minuto ? ` más ${minuto}` : ""}. Madrid ${goles}, rival 2.`}
        >
          <defs>
            <filter id={g("tiza")} x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="3" result="ruido" />
              <feDisplacementMap in="SourceGraphic" in2="ruido" scale="1.6" />
            </filter>
            <filter id={g("polvo")}>
              <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" seed="7" />
              <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .5 0" />
            </filter>
            <radialGradient id={g("borron")}>
              <stop offset="0" stopColor={tiza} stopOpacity=".06" />
              <stop offset="1" stopColor={tiza} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Restos de tiza borrada */}
          <ellipse cx="90" cy="150" rx="90" ry="40" fill={`url(#${g("borron")})`} />
          <ellipse cx="220" cy="330" rx="80" ry="34" fill={`url(#${g("borron")})`} />
          <rect width={W} height={H} filter={`url(#${g("polvo")})`} opacity=".05" />

          {/* Campo a tiza */}
          <g fill="none" stroke={tiza} strokeWidth="1.3" opacity=".32" filter={`url(#${g("tiza")})`}>
            <rect x="14" y={PORTERIA.y} width="272" height="420" />
            <rect x="68" y={PORTERIA.y} width="164" height="82" />
            <rect x="114" y={PORTERIA.y} width="72" height="28" />
            <path d={`M118 122 A40 40 0 0 0 182 122`} />
            <path d={`M100 ${H} A50 50 0 0 1 200 ${H}`} />
            <path d={`M14 ${H - 0.5} H286`} />
          </g>
          <circle cx="150" cy="96" r="1.6" fill={tiza} opacity=".4" />

          {/* Anotación a tiza */}
          <g transform="translate(232 168) rotate(-8)" opacity=".5">
            <text textAnchor="middle" fontSize="13" fill={tiza} className="font-display" fontStyle="italic">
              ¡hasta el final!
            </text>
            <path d="M-34 6 Q0 12 34 4" fill="none" stroke={tiza} strokeWidth=".9" strokeLinecap="round" />
          </g>

          {/* Portería y red */}
          <g ref={red} style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}>
            <g stroke={tiza} strokeWidth=".5" opacity=".28">
              {Array.from({ length: 10 }, (_, i) => (
                <path key={`v${i}`} d={`M${PORTERIA.x0 + 2 + i * 6} 24 V${PORTERIA.y}`} />
              ))}
              {[28, 32, 36].map((y) => (
                <path key={y} d={`M${PORTERIA.x0} ${y} H${PORTERIA.x1}`} />
              ))}
            </g>
          </g>
          <path d={`M${PORTERIA.x0} ${PORTERIA.y} V24 H${PORTERIA.x1} V${PORTERIA.y}`} fill="none" stroke={tiza} strokeWidth="2" opacity=".75" />

          {/* Portero rival */}
          <g ref={portero} transform={`translate(150 ${LINEA_PORTERO})`}>
            <path d="M-6 -6 L6 6 M6 -6 L-6 6" stroke="#FF4A1C" strokeWidth="2.2" strokeLinecap="round" />
          </g>

          {/* Defensa rival: X a tiza */}
          {rivales.map((r, i) => (
            <g
              key={i}
              ref={(el) => {
                marcas.current[i] = el;
              }}
              style={{
                transform: `translate(${r.x}px, ${r.y}px)`,
                transition: "transform 600ms cubic-bezier(0.23,1,0.32,1)",
                transformBox: "fill-box",
              }}
            >
              <path d="M-6 -6 L6 6 M6 -6 L-6 6" stroke={tiza} strokeWidth="2" strokeLinecap="round" opacity=".85" />
            </g>
          ))}

          {/* Compañeros: círculos blancos con dorsal */}
          {COMPANEROS.map((c) => (
            <g key={c.n} transform={`translate(${c.x} ${c.y})`}>
              <circle r="9" fill="#f4f1ea" />
              <text y="3.2" textAnchor="middle" fontSize="8.5" className="font-mono" fill="#0b110d" fontWeight="700">
                {c.n}
              </text>
            </g>
          ))}

          {/* Pista para la primera vez */}
          {!jugado && (
            <path
              d={`M${BALON.x} ${BALON.y} Q 40 220 ${PORTERIA.x0 + 12} ${PORTERIA.y - 4}`}
              fill="none"
              stroke={tiza}
              strokeWidth="1.4"
              strokeDasharray="3 6"
              opacity=".45"
              className="pizarra-pista"
            />
          )}

          {/* El trazo de la jugada */}
          <path
            ref={trazo}
            d=""
            fill="none"
            stroke={tiza}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity=".9"
            style={{ transition: "opacity 400ms ease-out" }}
          />

          {/* Balón */}
          <g ref={balon} transform={`translate(${BALON.x} ${BALON.y})`}>
            <circle r="6" fill="#f7f5ef" stroke="#0b110d" strokeWidth=".7" />
            <path d="M0 -2.4 L2.3 -0.7 L1.4 2 L-1.4 2 L-2.3 -0.7Z" fill="#0b110d" />
          </g>
        </svg>

        {/* Zona para agarrar el balón (bloquea el scroll solo aquí, para poder dibujar en el móvil) */}
        <div
          onPointerDown={empezar}
          onPointerMove={seguir}
          onPointerUp={soltar}
          onPointerCancel={soltar}
          className="absolute size-16 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full [touch-action:none] active:cursor-grabbing"
          style={{ left: `${(BALON.x / W) * 100}%`, top: `${(BALON.y / H) * 100}%` }}
          aria-hidden="true"
        />

        <span
          ref={rotulo}
          className="pointer-events-none absolute left-1/2 top-[38%] font-display text-7xl italic text-marfil opacity-0 [text-shadow:0_6px_30px_rgb(0_0_0/0.6)]"
          aria-hidden="true"
        >
          ¡Gol!
        </span>
      </div>

      <div className="mt-3">
        <p role="status" className="min-h-12 text-suave">
          {mensaje}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={automatica}
            className="rounded-full border border-marfil/15 px-3 py-1.5 text-xs text-suave transition-colors duration-200 hover:border-marfil/40 hover:text-marfil"
          >
            Jugada automática
          </button>
          {goles > 1 && (
            <button
              type="button"
              onClick={reiniciar}
              className="rounded-full border border-marfil/15 px-3 py-1.5 text-xs text-suave transition-colors duration-200 hover:border-marfil/40 hover:text-marfil"
            >
              Reiniciar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
