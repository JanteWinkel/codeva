"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { proyectos } from "./contenido";
import EncabezadoSeccion from "./encabezado-seccion";
import Revelar from "./revelar";

/** Vista previa que sigue al cursor con un muelle (solo con ratón). */
function VistaPrevia({ activa }: { activa: number | null }) {
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const objetivo = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    const vel = { x: 0, y: 0 };
    let id = 0;
    let primero = true;

    const mover = (e: PointerEvent) => {
      objetivo.x = e.clientX;
      objetivo.y = e.clientY;
      if (primero || reducido) {
        pos.x = objetivo.x;
        pos.y = objetivo.y;
        primero = false;
      }
    };
    const paso = () => {
      // Muelle críticamente amortiguado: llega sin rebotar de más
      const k = 0.12;
      const amort = 0.72;
      vel.x = (vel.x + (objetivo.x - pos.x) * k) * amort;
      vel.y = (vel.y + (objetivo.y - pos.y) * k) * amort;
      pos.x += vel.x;
      pos.y += vel.y;
      const giro = Math.max(-8, Math.min(8, vel.x * 0.35));
      if (caja.current) {
        caja.current.style.transform = `translate3d(${pos.x + 28}px, ${pos.y - 110}px, 0) rotate(${giro}deg)`;
      }
      id = requestAnimationFrame(paso);
    };
    window.addEventListener("pointermove", mover, { passive: true });
    id = requestAnimationFrame(paso);
    return () => {
      window.removeEventListener("pointermove", mover);
      cancelAnimationFrame(id);
    };
  }, []);

  return (
    <div ref={caja} className="pointer-events-none fixed left-0 top-0 z-30 hidden [@media(pointer:fine)]:block" aria-hidden="true">
      <div
        className={`relative h-[13.5rem] w-[21.5rem] overflow-hidden rounded-sm shadow-[0_30px_60px_-20px_rgb(0_0_0/0.8)] transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          activa === null ? "scale-90 opacity-0" : "scale-100 opacity-100"
        }`}
      >
        {proyectos.map((p, i) => (
          <Image
            key={p.nombre}
            src={p.imagen}
            alt=""
            sizes="344px"
            className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-200 ${
              activa === i ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default function Trabajo() {
  const [abierto, setAbierto] = useState<number | null>(null);
  const [encima, setEncima] = useState<number | null>(null);

  return (
    <section id="trabajo" className="px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
      <div className="mx-auto max-w-[88rem]">
        <EncabezadoSeccion
          n="01"
          nombre="Trabajo"
          titular={
            <>
              Cuatro problemas, <em className="italic">resueltos</em>.
            </>
          }
          bajada="Cada proyecto, contado desde el problema: qué hice, cómo está construido y qué pasó después."
        />

        <ul className="mt-16 border-t border-marfil/15 lg:mt-24" onPointerLeave={() => setEncima(null)}>
          {proyectos.map((p, i) => {
            const abiertoEste = abierto === i;
            const n = String(i + 1).padStart(2, "0");
            return (
              <Revelar como="li" key={p.nombre} retraso={i} className="border-b border-marfil/15">
                <button
                  type="button"
                  onClick={() => setAbierto(abiertoEste ? null : i)}
                  onPointerEnter={() => setEncima(abiertoEste ? null : i)}
                  aria-expanded={abiertoEste}
                  aria-controls={`caso-${i}`}
                  className="group grid w-full grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 gap-y-1 py-7 text-left md:grid-cols-12 md:py-9"
                >
                  <span
                    className={`font-mono text-xs transition-colors duration-200 md:col-span-1 ${
                      abiertoEste ? "text-acento" : "text-suave group-hover:text-acento"
                    }`}
                  >
                    {n}
                  </span>
                  <span
                    className={`font-display text-[clamp(2.1rem,5vw,4.6rem)] leading-[0.95] tracking-[-0.03em] transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] md:col-span-7 ${
                      abiertoEste ? "translate-x-0 italic" : "group-hover:translate-x-3"
                    }`}
                  >
                    {p.nombre}
                  </span>
                  <span
                    className={`col-start-3 row-start-1 grid size-9 place-items-center self-center rounded-full border border-marfil/20 text-lg transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] md:col-span-1 md:col-start-12 md:justify-self-end ${
                      abiertoEste ? "rotate-45 bg-acento text-fondo" : "group-hover:bg-marfil group-hover:text-fondo"
                    }`}
                    aria-hidden="true"
                  >
                    +
                  </span>
                  <span className="col-start-2 font-mono text-xs uppercase tracking-[0.12em] text-suave md:col-span-2 md:col-start-9 md:row-start-1">
                    {p.rol}
                  </span>
                  <span className="col-start-2 font-mono text-xs tabular-nums text-suave md:col-span-1 md:col-start-11 md:row-start-1 md:whitespace-nowrap">
                    {p.anios}
                  </span>
                </button>

                {/* Caso de estudio */}
                <div
                  id={`caso-${i}`}
                  className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                    abiertoEste ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden" inert={!abiertoEste}>
                    <div className="grid gap-10 pb-14 pt-2 lg:grid-cols-12">
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group/img block lg:col-span-7"
                      >
                        <span className="block overflow-hidden rounded-sm bg-superficie">
                          <Image
                            src={p.imagen}
                            alt={p.alt}
                            sizes="(min-width: 1024px) 760px, 100vw"
                            placeholder="blur"
                            className="aspect-[16/10] w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/img:scale-[1.025]"
                          />
                        </span>
                        <span className="dato mt-3 flex items-center gap-1.5 group-hover/img:text-marfil">
                          {p.dominio}
                          <ArrowUpRight className="size-3.5" aria-hidden="true" />
                          <span className="sr-only">(abre en otra pestaña)</span>
                        </span>
                      </a>

                      <div className="space-y-8 lg:col-span-5">
                        <div>
                          <p className="dato">Problema</p>
                          <p className="mt-2 font-display text-2xl leading-snug">{p.problema}</p>
                        </div>
                        <div>
                          <p className="dato">Ejecución</p>
                          <p className="mt-2 text-suave">{p.ejecucion}</p>
                        </div>
                        <div>
                          <p className="dato">Arquitectura</p>
                          <ul className="mt-2 border-t border-marfil/10">
                            {p.arquitectura.map((a) => (
                              <li key={a} className="border-b border-marfil/10 py-2 text-[15px]">
                                {a}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="dato">Resultado</p>
                          <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
                            {p.resultado.map((r) => (
                              <div key={r.texto}>
                                <dt className="font-display text-4xl tracking-tight">{r.cifra}</dt>
                                <dd className="mt-1 text-sm text-suave">{r.texto}</dd>
                              </div>
                            ))}
                          </dl>
                        </div>
                        <p className="font-mono text-xs text-suave">{p.stack.join(" · ")}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </Revelar>
            );
          })}
        </ul>
      </div>

      <VistaPrevia activa={encima} />
    </section>
  );
}
