"use client";

import { useEffect, useRef, useState } from "react";

type Fase = "lista" | "encendiendo" | "esperando" | "fuera" | "resultado" | "falsa";

const segundos = (ms: number) => (ms / 1000).toFixed(3);

/** Prueba de reflejos con el semáforo de salida: cinco columnas, dos luces rojas por columna. */
export default function LucesSalida() {
  const [fase, setFase] = useState<Fase>("lista");
  const [encendidas, setEncendidas] = useState(0);
  const [tiempo, setTiempo] = useState<number | null>(null);
  const [mejor, setMejor] = useState<number | null>(null);
  const apagado = useRef(0);
  const timers = useRef<number[]>([]);

  const limpiar = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => limpiar, []);

  function arrancar() {
    limpiar();
    setTiempo(null);
    setEncendidas(0);
    setFase("encendiendo");
    for (let i = 1; i <= 5; i++) {
      timers.current.push(window.setTimeout(() => setEncendidas(i), i * 700));
    }
    const espera = 5 * 700 + 400 + Math.random() * 2200;
    timers.current.push(window.setTimeout(() => setFase("esperando"), 5 * 700));
    timers.current.push(
      window.setTimeout(() => {
        setEncendidas(0);
        apagado.current = performance.now();
        setFase("fuera");
      }, espera),
    );
  }

  function pulsar() {
    if (fase === "lista" || fase === "resultado" || fase === "falsa") return arrancar();
    if (fase === "encendiendo" || fase === "esperando") {
      limpiar();
      setEncendidas(0);
      setFase("falsa");
      return;
    }
    const ms = Math.round(performance.now() - apagado.current);
    setTiempo(ms);
    setMejor((m) => (m === null ? ms : Math.min(m, ms)));
    setFase("resultado");
  }

  const mensaje = {
    lista: "Pulsa para empezar. Cuando se apaguen las luces, pulsa otra vez lo más rápido que puedas.",
    encendiendo: "Atento…",
    esperando: "Atento…",
    fuera: "¡Ya!",
    resultado: tiempo !== null && tiempo < 250 ? "Salida de pole. Pulsa para repetir." : "Pulsa para repetir.",
    falsa: "Salida en falso. Pulsa para repetir.",
  }[fase];

  const pantalla = fase === "falsa" ? "JUMP" : tiempo !== null && fase === "resultado" ? segundos(tiempo) : "-.---";

  return (
    <div>
      <button
        type="button"
        onPointerDown={(e) => {
          e.preventDefault();
          pulsar();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            pulsar();
          }
        }}
        className="mx-auto block w-full max-w-[26rem] select-none text-left [touch-action:manipulation]"
        aria-describedby="luces-estado"
      >
        {/* Viga del semáforo */}
        <span className="block h-3 bg-[linear-gradient(to_bottom,#2a2d33,#121316)] shadow-[0_6px_12px_rgb(0_0_0/0.6)]" aria-hidden="true" />
        <span className="flex justify-between gap-2 px-2 sm:gap-3 sm:px-4" aria-hidden="true">
          {Array.from({ length: 5 }, (_, i) => (
            <span
              key={i}
              className="flex flex-1 flex-col gap-1.5 rounded-b-lg bg-[#0a0b0d] p-1.5 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06),0_10px_18px_rgb(0_0_0/0.6)] sm:gap-2 sm:p-2"
            >
              {[0, 1, 2, 3].map((f) => {
                const roja = f >= 2;
                const on = roja && i < encendidas;
                return (
                  <span
                    key={f}
                    className={`aspect-square w-full rounded-full transition-[background,box-shadow] duration-75 ${
                      on
                        ? "bg-[radial-gradient(circle_at_38%_32%,#ffd0d0,#ff2b2b_42%,#9c0010)] shadow-[0_0_18px_4px_rgb(255_40_40/0.55)]"
                        : "bg-[radial-gradient(circle_at_38%_32%,#3b3e45,#111215_68%)]"
                    }`}
                  />
                );
              })}
            </span>
          ))}
        </span>

        {/* Pantalla de tiempos */}
        <span className="mt-5 flex items-end justify-between gap-4 bg-black px-4 py-3 font-hud shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]">
          <span>
            <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-texto-suave">Reacción</span>
            <span
              className={`block text-4xl font-bold tabular-nums ${fase === "falsa" ? "text-rojo" : fase === "resultado" ? "text-[#B678FF]" : "text-texto/40"}`}
            >
              {pantalla}
            </span>
          </span>
          <span className="text-right">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-texto-suave">Tu mejor</span>
            <span className="block text-xl font-bold tabular-nums text-amarillo">{mejor !== null ? segundos(mejor) : "-.---"}</span>
          </span>
        </span>
      </button>
      <p id="luces-estado" role="status" className="mx-auto mt-3 min-h-12 max-w-[26rem] text-texto-suave">
        {fase === "resultado" && tiempo !== null && <span className="sr-only">{tiempo} milisegundos. </span>}
        {mensaje}
      </p>
    </div>
  );
}
