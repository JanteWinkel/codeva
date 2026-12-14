"use client";

import { useEffect, useRef } from "react";

type Tramo = { texto: string; cursiva?: boolean; acento?: boolean };

const BASE = 330;
const MAX = 720;
const RADIO = 240;

/**
 * Titular cuyas letras ganan peso cuando el cursor se acerca (eje wght de Fraunces).
 * Al cargar, una ola recorre el titular una vez; en táctil es lo único que pasa.
 */
export default function TitularVivo({ lineas, className }: { lineas: Tramo[][]; className?: string }) {
  const caja = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const letras = [...caja.current!.querySelectorAll<HTMLSpanElement>("[data-l]")];
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducido) return;

    let cursor: { x: number; y: number } | null = null;
    let pendiente = 0;

    const pintar = () => {
      pendiente = 0;
      for (const l of letras) {
        let peso = BASE;
        if (cursor) {
          const r = l.getBoundingClientRect();
          const d = Math.hypot(r.left + r.width / 2 - cursor.x, r.top + r.height / 2 - cursor.y);
          const k = Math.max(0, 1 - d / RADIO);
          peso = BASE + (MAX - BASE) * (1 - (1 - k) ** 3);
        }
        l.style.fontVariationSettings = `"wght" ${peso.toFixed(0)}, "opsz" 144, "SOFT" ${cursor ? 50 : 30}`;
      }
    };
    const pedir = () => {
      if (!pendiente) pendiente = requestAnimationFrame(pintar);
    };

    // Ola de entrada: un "cursor" invisible cruza el titular
    const r = caja.current!.getBoundingClientRect();
    const inicio = performance.now() + 350;
    const dur = 1400;
    let ola = 0;
    const paso = (t: number) => {
      const k = (t - inicio) / dur;
      if (k < 0) {
        ola = requestAnimationFrame(paso);
        return;
      }
      if (k >= 1) {
        cursor = null;
        pintar();
        return;
      }
      cursor = { x: r.left - 200 + (r.width + 400) * k, y: r.top + r.height * (0.25 + 0.5 * k) };
      pintar();
      ola = requestAnimationFrame(paso);
    };
    ola = requestAnimationFrame(paso);

    const mover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(ola);
      cursor = { x: e.clientX, y: e.clientY };
      pedir();
    };
    const salir = () => {
      cursor = null;
      pedir();
    };
    window.addEventListener("pointermove", mover, { passive: true });
    document.documentElement.addEventListener("pointerleave", salir);
    return () => {
      cancelAnimationFrame(ola);
      cancelAnimationFrame(pendiente);
      window.removeEventListener("pointermove", mover);
      document.documentElement.removeEventListener("pointerleave", salir);
    };
  }, []);

  const textoPlano = lineas.map((l) => l.map((t) => t.texto).join("")).join(" ");

  return (
    <h1 ref={caja} className={className} aria-label={textoPlano}>
      {lineas.map((linea, i) => (
        <span key={i} className={`block ${i === 1 ? "pl-[9vw] lg:pl-[14vw]" : ""}`} aria-hidden="true">
          {linea.map((tramo, j) =>
            tramo.texto.split(/(\s+)/).map((palabra, k) =>
              /^\s+$/.test(palabra) ? (
                " "
              ) : (
                <span key={`${j}-${k}`} className={`inline-block whitespace-nowrap ${tramo.cursiva ? "italic" : ""} ${tramo.acento ? "text-acento" : ""}`}>
                  {[...palabra].map((c, m) => (
                    <span
                      key={m}
                      data-l
                      className="inline-block transition-[font-variation-settings] duration-200 ease-out"
                    >
                      {c}
                    </span>
                  ))}
                </span>
              ),
            ),
          )}
        </span>
      ))}
    </h1>
  );
}
