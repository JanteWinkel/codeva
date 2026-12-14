"use client";

import { useRef } from "react";
import Image from "next/image";
import cartel from "@/public/arte/se-busca.png";

/** Cartel de "Se busca" que se inclina en 3D siguiendo el puntero. */
export default function Cartel() {
  const caja = useRef<HTMLDivElement>(null);
  const hoja = useRef<HTMLDivElement>(null);

  function mover(e: React.PointerEvent) {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = caja.current!.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    const h = hoja.current!;
    h.style.transition = "transform 120ms ease-out";
    h.style.transform = `perspective(900px) rotateY(${x * 16}deg) rotateX(${-y * 12}deg)`;
    h.style.setProperty("--brillo-x", `${(x + 0.5) * 100}%`);
    h.style.setProperty("--brillo-y", `${(y + 0.5) * 100}%`);
  }

  function soltar() {
    const h = hoja.current!;
    h.style.transition = "transform 500ms cubic-bezier(0.22, 1, 0.36, 1)";
    h.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg)";
  }

  return (
    <div ref={caja} onPointerMove={mover} onPointerLeave={soltar} className="mx-auto w-full max-w-[22rem]">
      <div className="anim-cartel [filter:drop-shadow(0_28px_28px_rgb(0_0_0/0.55))_drop-shadow(0_2px_2px_rgb(0_0_0/0.4))]">
        <div ref={hoja} className="relative">
          <Image
            src={cartel}
            alt="Cartel de se busca al estilo anime: Jan te Winkel sonriendo con sombrero de paja y una recompensa de 400.000.000"
            priority
            placeholder="blur"
            sizes="(min-width: 1024px) 352px, 90vw"
            className="block h-auto w-full"
          />
          {/* Chincheta */}
          <span
            className="absolute left-1/2 top-2 size-4 -translate-x-1/2 rounded-full bg-rojo shadow-[inset_-2px_-2px_0_rgb(0_0_0/0.3),0_3px_4px_rgb(0_0_0/0.4)]"
            aria-hidden="true"
          />
          {/* Brillo que sigue al puntero */}
          <span
            className="pointer-events-none absolute inset-0 opacity-50 mix-blend-soft-light"
            style={{
              background: "radial-gradient(circle at var(--brillo-x, 50%) var(--brillo-y, 30%), white, transparent 55%)",
            }}
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
}
