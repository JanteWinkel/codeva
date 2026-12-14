"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { enlacesNav } from "./datos";
import Hud from "./hud";

export default function Encabezado() {
  const [abierto, setAbierto] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b bg-noche/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <a href="#inicio" className="font-display text-2xl font-extrabold" onClick={() => setAbierto(false)}>
          Jan te Winkel
        </a>

        <Hud />

        <nav aria-label="Secciones" className="hidden items-center gap-1 lg:flex">
          {enlacesNav.map((e) => (
            <a
              key={e.href}
              href={e.href}
              className="rounded-md px-3 py-2 text-[15px] font-medium text-texto-suave transition-colors duration-150 hover:text-texto"
            >
              {e.texto}
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setAbierto((v) => !v)}
          className="grid size-10 place-items-center rounded-md lg:hidden"
          aria-expanded={abierto}
          aria-controls="menu-movil"
          aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
        >
          {abierto ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <nav
        id="menu-movil"
        aria-label="Secciones"
        className={`grid transition-[grid-template-rows] duration-200 ease-out lg:hidden ${
          abierto ? "grid-rows-[1fr] border-t" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <ul className="px-5 py-2">
            {enlacesNav.map((e) => (
              <li key={e.href}>
                <a
                  href={e.href}
                  tabIndex={abierto ? 0 : -1}
                  onClick={() => setAbierto(false)}
                  className="block py-3 font-display text-2xl font-bold"
                >
                  {e.texto}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  );
}
