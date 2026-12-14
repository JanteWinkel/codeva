"use client";

import { useState } from "react";
import Reloj from "./reloj";
import { secciones } from "./contenido";


export default function Cabecera() {
  const [abierto, setAbierto] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-marfil/[0.07] bg-fondo/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[88rem] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
        <a href="#inicio" className="font-display text-xl italic tracking-tight" onClick={() => setAbierto(false)}>
          Jan te Winkel
        </a>

        <p className="dato hidden md:block">
          <Reloj />
        </p>

        <nav aria-label="Secciones" className="hidden items-center gap-7 lg:flex">
          {secciones.map((s) => (
            <a key={s.href} href={s.href} className="group flex items-baseline gap-1.5 text-[15px]">
              <span className="font-mono text-[10px] text-suave transition-colors duration-200 group-hover:text-acento">
                {s.n}
              </span>
              <span className="enlace">{s.texto}</span>
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setAbierto((v) => !v)}
          className="font-mono text-xs uppercase tracking-[0.14em] lg:hidden"
          aria-expanded={abierto}
          aria-controls="menu-movil"
        >
          {abierto ? "Cerrar" : "Menú"}
        </button>
      </div>

      <nav
        id="menu-movil"
        aria-label="Secciones"
        className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] lg:hidden ${
          abierto ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <ul className="border-t border-marfil/[0.07] px-5 pb-6 pt-2 sm:px-8">
            {secciones.map((s) => (
              <li key={s.href}>
                <a
                  href={s.href}
                  tabIndex={abierto ? 0 : -1}
                  onClick={() => setAbierto(false)}
                  className="flex items-baseline gap-3 border-b border-marfil/[0.07] py-4"
                >
                  <span className="font-mono text-xs text-acento">{s.n}</span>
                  <span className="font-display text-3xl">{s.texto}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  );
}
