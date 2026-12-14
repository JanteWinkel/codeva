"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

type Fase = "lista" | "secuencia" | "fuera" | "resultado" | "falsa";

const COLUMNAS = 5;
const PASO = 850; // ms entre columna y columna
const CLAVE = "semaforo-mejor";

function veredicto(ms: number) {
  if (ms < 100) return "Menos de 100 ms. Eso huele a salida anticipada.";
  if (ms < 200) return "Reacción de pole position.";
  if (ms < 250) return "Salida limpia: llegas primero a la curva 1.";
  if (ms < 300) return "Buena, pero te pasan por el interior.";
  if (ms < 400) return "Medio pelotón te adelantó en la recta.";
  return "¿Seguías en el box?";
}

/** Prueba de reflejos con el semáforo de salida, con pantalla de telemetría. */
export default function Semaforo() {
  const [fase, setFase] = useState<Fase>("lista");
  const [tiempo, setTiempo] = useState<number | null>(null);
  const [mostrado, setMostrado] = useState<number | null>(null);
  const [mejor, setMejor] = useState<number | null>(null);
  const [record, setRecord] = useState(false);
  const [delta, setDelta] = useState<number | null>(null);
  const [ultimas, setUltimas] = useState<number[]>([]);
  const [sonido, setSonido] = useState(false);

  const columnas = useRef<(HTMLSpanElement | null)[]>([]);
  const ambiente = useRef<HTMLSpanElement>(null);
  const timers = useRef<number[]>([]);
  const apagado = useRef(0);
  const audio = useRef<AudioContext | null>(null);
  const sonidoRef = useRef(false);
  sonidoRef.current = sonido;

  useEffect(() => {
    const guardado = Number(localStorage.getItem(CLAVE));
    // Se lee después de montar para que el HTML del servidor y del navegador coincidan
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (guardado > 0) setMejor(guardado);
    return limpiar;
  }, []);

  function limpiar() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }

  // Encender o apagar columnas directamente en el DOM: así el tiempo no depende del render de React
  function encender(n: number) {
    columnas.current.forEach((c, i) => c && (c.dataset.on = String(i < n)));
    if (ambiente.current) ambiente.current.style.opacity = String(n / COLUMNAS);
  }

  function pitido(frecuencia: number, duracion: number) {
    if (!sonidoRef.current) return;
    const ctx = (audio.current ??= new AudioContext());
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();
    osc.type = "square";
    osc.frequency.value = frecuencia;
    vol.gain.setValueAtTime(0.0001, t);
    vol.gain.exponentialRampToValueAtTime(0.05, t + 0.005);
    vol.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
    osc.connect(vol).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duracion + 0.02);
  }

  function arrancar() {
    limpiar();
    encender(0);
    setTiempo(null);
    setMostrado(null);
    setDelta(null);
    setRecord(false);
    setFase("secuencia");
    for (let i = 1; i <= COLUMNAS; i++) {
      timers.current.push(
        window.setTimeout(() => {
          encender(i);
          pitido(520, 0.09);
        }, i * PASO),
      );
    }
    const espera = COLUMNAS * PASO + 300 + Math.random() * 2600;
    timers.current.push(
      window.setTimeout(() => {
        encender(0);
        // El reloj arranca en el fotograma en que se apagan las luces
        requestAnimationFrame(() => {
          apagado.current = performance.now();
          setFase("fuera");
        });
      }, espera),
    );
  }

  function contar(hasta: number) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setMostrado(hasta);
    const inicio = performance.now();
    const paso = (t: number) => {
      const k = Math.min((t - inicio) / 480, 1);
      setMostrado(Math.round(hasta * (1 - Math.pow(1 - k, 4))));
      if (k < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }

  function pulsar() {
    if (fase === "lista" || fase === "resultado" || fase === "falsa") return arrancar();
    if (fase === "secuencia") {
      limpiar();
      encender(0);
      pitido(180, 0.25);
      setFase("falsa");
      return;
    }
    const ms = Math.round(performance.now() - apagado.current);
    pitido(1320, 0.05);
    const nuevo = mejor === null || ms < mejor;
    setDelta(mejor === null ? null : ms - mejor);
    setRecord(nuevo);
    if (nuevo) {
      setMejor(ms);
      localStorage.setItem(CLAVE, String(ms));
    }
    setTiempo(ms);
    setUltimas((u) => [ms, ...u].slice(0, 5));
    setFase("resultado");
    contar(ms);
  }

  const mensaje = {
    lista: "Pulsa para empezar. Cuando se apaguen las luces, pulsa lo más rápido que puedas.",
    secuencia: "Atento a las luces…",
    fuera: "¡Ya!",
    resultado: tiempo !== null ? veredicto(tiempo) : "",
    falsa: "Salida en falso. Drive-through para ti.",
  }[fase];

  return (
    <div>
      <button
        type="button"
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.preventDefault();
          pulsar();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (!e.repeat) pulsar();
          }
        }}
        className="group relative block w-full select-none rounded-sm text-left outline-none [touch-action:manipulation] focus-visible:ring-2 focus-visible:ring-acento/70"
        aria-describedby="semaforo-estado"
      >
        {/* Resplandor rojo que crece con cada columna */}
        <span
          ref={ambiente}
          className="pointer-events-none absolute -inset-x-6 -top-10 h-48 opacity-0 transition-opacity duration-150 [background:radial-gradient(ellipse_at_50%_45%,rgb(255_30_10/0.16),transparent_70%)]"
          aria-hidden="true"
        />

        {/* Viga y columnas */}
        <span className="relative block" aria-hidden="true">
          <span className="block h-2.5 rounded-[2px] bg-[linear-gradient(to_bottom,#34373d,#141518_70%)] shadow-[0_8px_14px_rgb(0_0_0/0.7)]" />
          <span className="flex justify-between gap-2 px-1.5 sm:gap-3 sm:px-3">
            {Array.from({ length: COLUMNAS }, (_, i) => (
              <span
                key={i}
                ref={(el) => {
                  columnas.current[i] = el;
                }}
                data-on="false"
                className="semaforo-col relative flex flex-1 flex-col gap-1.5 rounded-b-md bg-[linear-gradient(to_right,#08090a,#16171a_50%,#08090a)] p-1.5 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.05),0_12px_20px_rgb(0_0_0/0.65)] sm:gap-2 sm:p-2"
              >
                {[0, 1, 2, 3].map((f) => (
                  <span key={f} className={`lampara w-full ${f >= 2 ? "lampara-roja" : ""}`}>
                    <span className="lampara-luz" />
                  </span>
                ))}
              </span>
            ))}
          </span>
        </span>

        {/* Pantalla de telemetría */}
        <span className="relative mt-6 block rounded-sm bg-black px-4 py-4 font-mono ring-1 ring-marfil/10 sm:px-5">
          <span className="flex items-start justify-between gap-4">
            <span>
              <span className="dato block">Reacción</span>
              <span className="mt-1 flex items-baseline gap-1.5">
                {fase === "falsa" ? (
                  <span className="text-3xl font-medium tracking-tight text-acento sm:text-4xl">FALSA</span>
                ) : (
                  <span
                    className={`text-4xl font-medium tabular-nums tracking-tight sm:text-5xl ${
                      fase === "resultado" ? (record ? "text-[#C77DFF]" : "text-marfil") : "text-marfil/25"
                    }`}
                  >
                    {mostrado ?? "---"}
                  </span>
                )}
                <span className="text-sm text-suave">ms</span>
              </span>
            </span>
            <span className="text-right">
              <span className="dato block">Mejor</span>
              <span className="mt-1 block text-xl tabular-nums text-[#C77DFF]">{mejor ?? "---"}</span>
              <span
                className={`block h-4 text-[11px] tabular-nums ${
                  delta === null ? "text-transparent" : delta <= 0 ? "text-[#C77DFF]" : "text-[#F0C860]"
                }`}
              >
                {delta === null ? "·" : `${delta <= 0 ? "−" : "+"}${Math.abs(delta)} ms`}
              </span>
            </span>
          </span>
          <span className="mt-3 flex items-center gap-2 border-t border-marfil/10 pt-3 text-[11px] text-suave">
            <span className="uppercase tracking-[0.14em]">Últimas</span>
            {ultimas.length === 0 ? (
              <span className="text-marfil/25">—</span>
            ) : (
              ultimas.map((u, i) => (
                <span
                  key={`${u}-${i}-${ultimas.length}`}
                  className={`tabular-nums ${u === mejor ? "text-[#C77DFF]" : i === 0 ? "text-marfil" : ""}`}
                >
                  {u}
                </span>
              ))
            )}
          </span>
        </span>
      </button>

      <div className="mt-4 flex flex-col items-start gap-3 sm:flex-row sm:justify-between sm:gap-4">
        <p id="semaforo-estado" role="status" className="min-h-14 font-display text-xl italic leading-snug">
          {fase === "resultado" && tiempo !== null && <span className="sr-only">{tiempo} milisegundos. </span>}
          {mensaje}
        </p>
        <button
          type="button"
          onClick={() => setSonido((s) => !s)}
          aria-pressed={sonido}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-marfil/15 px-3 py-1.5 text-xs text-suave transition-colors duration-200 hover:border-marfil/40 hover:text-marfil"
        >
          {sonido ? <Volume2 className="size-3.5" aria-hidden="true" /> : <VolumeX className="size-3.5" aria-hidden="true" />}
          {sonido ? "Sonido" : "Sin sonido"}
        </button>
      </div>
    </div>
  );
}
