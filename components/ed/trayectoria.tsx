"use client";

import { useState } from "react";
import CartaNautica from "./carta-nautica";
import { etapas, herramientas } from "./contenido";
import EncabezadoSeccion from "./encabezado-seccion";
import Revelar from "./revelar";

export default function Trayectoria() {
  const [actual, setActual] = useState(0);

  // Escala de años
  const ahora = new Date();
  const hoy = ahora.getFullYear() + ahora.getMonth() / 12 + ahora.getDate() / 365;
  const desde = 2019;
  const hasta = Math.max(2027, Math.ceil(hoy));
  const pos = (x: number) => ((x - desde) / (hasta - desde)) * 100;
  const anios = Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i);

  const e = etapas[actual];

  return (
    <section id="trayectoria" className="px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
      <div className="mx-auto max-w-[88rem]">
        <EncabezadoSeccion
          n="02"
          nombre="Trayectoria"
          titular={
            <>
              De la universidad a <em className="italic">producción</em>.
            </>
          }
          bajada="Mi recorrido como una travesía, isla por isla. Elige una en el mapa o en la escala de años."
        />

        <div className="mt-16 grid gap-10 lg:mt-24 lg:grid-cols-12 lg:gap-12">
          <Revelar className="lg:col-span-8">
            <CartaNautica actual={actual} elegir={setActual} />
          </Revelar>

          {/* Entrada de la bitácora */}
          <div className="flex flex-col lg:col-span-4">
            <div key={actual} aria-live="polite" className="duration-500 animate-in fade-in slide-in-from-bottom-2">
              <p className="dato">
                <span className="text-acento">{String(actual + 1).padStart(2, "0")}</span> / 04 · {e.fechas}
              </p>
              <h3 className="mt-4 font-display text-5xl leading-[0.95] tracking-[-0.03em]">{e.lugar}</h3>
              <p className="mt-2 font-display text-xl italic text-suave">{e.rol}</p>
              <p className="mt-6 text-lg leading-relaxed">{e.texto}</p>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3 lg:mt-auto">
              <button
                type="button"
                onClick={() => setActual((a) => Math.max(0, a - 1))}
                disabled={actual === 0}
                className="group inline-flex items-center gap-2 rounded-full border border-marfil/20 px-5 py-2.5 text-sm transition-[background-color,color,border-color,transform] duration-200 ease-out hover:border-marfil hover:bg-marfil hover:text-fondo active:scale-[0.96] disabled:pointer-events-none disabled:opacity-30"
              >
                <span className="transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-x-1" aria-hidden="true">
                  ←
                </span>
                Anterior
              </button>
              <button
                type="button"
                onClick={() => setActual((a) => Math.min(etapas.length - 1, a + 1))}
                disabled={actual === etapas.length - 1}
                className="group inline-flex items-center gap-2 rounded-full border border-marfil/20 px-5 py-2.5 text-sm transition-[background-color,color,border-color,transform] duration-200 ease-out hover:border-marfil hover:bg-marfil hover:text-fondo active:scale-[0.96] disabled:pointer-events-none disabled:opacity-30"
              >
                Siguiente
                <span className="transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-1" aria-hidden="true">
                  →
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Escala de años: las barras se solapan como se solapó el trabajo */}
        <Revelar className="mt-16 lg:mt-20">
          <div className="hidden md:grid md:grid-cols-12 md:gap-6">
            <span className="md:col-span-3" />
            <div className="relative h-6 font-mono text-[11px] text-suave md:col-span-9" aria-hidden="true">
              {anios.map((a) => (
                <span
                  key={a}
                  className={`absolute ${a === hasta ? "-translate-x-full" : a === desde ? "" : "-translate-x-1/2"}`}
                  style={{ left: `${pos(a)}%` }}
                >
                  {a}
                </span>
              ))}
            </div>
          </div>
          <ol className="border-t border-marfil/15">
            {etapas.map((et, i) => {
              const activa = i === actual;
              const izq = pos(et.desde);
              const der = pos(et.hasta ?? hoy);
              return (
                <li key={et.corto} className="border-b border-marfil/15">
                  <button
                    type="button"
                    onClick={() => setActual(i)}
                    aria-pressed={activa}
                    className="group grid w-full items-center gap-2 py-4 text-left md:grid-cols-12 md:gap-6"
                  >
                    <span className="flex items-baseline justify-between gap-3 md:col-span-3">
                      <span className={`transition-colors duration-200 ${activa ? "text-marfil" : "text-suave group-hover:text-marfil"}`}>
                        {et.corto}
                      </span>
                      <span className="font-mono text-[11px] text-suave">{et.fechas}</span>
                    </span>
                    <span className="relative h-2 md:col-span-9">
                      <span className="absolute inset-y-[3px] left-0 right-0 bg-marfil/[0.06]" />
                      <span
                        className={`absolute inset-y-0 rounded-full transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                          activa ? "bg-acento" : "bg-marfil/30 group-hover:bg-marfil/60"
                        }`}
                        style={{ left: `${izq}%`, width: `${Math.max(der - izq, 1.2)}%` }}
                      />
                      {et.hasta === null && (
                        <span
                          className={`absolute top-1/2 size-2.5 -translate-y-1/2 rounded-full ${activa ? "bg-acento" : "bg-marfil/50"}`}
                          style={{ left: `calc(${der}% - 5px)` }}
                          aria-hidden="true"
                        />
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <p className="dato mt-3 text-right">Hoy: {ahora.toLocaleDateString("es-VE", { month: "long", year: "numeric" })}</p>
        </Revelar>

        {/* Con qué trabajo */}
        <Revelar className="mt-20 grid gap-6 border-t border-marfil/15 pt-4 lg:grid-cols-12">
          <p className="dato lg:col-span-3">Con qué trabajo</p>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:col-span-9 lg:grid-cols-5">
            {herramientas.map((h) => (
              <div key={h.grupo}>
                <dt className="font-display text-xl italic">{h.grupo}</dt>
                <dd className="mt-2 space-y-1 text-[15px] text-suave">
                  {h.items.map((it) => (
                    <span key={it} className="block">
                      {it}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </Revelar>
      </div>
    </section>
  );
}
