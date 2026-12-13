"use client";

import { useEffect, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "next-themes";
import { enlacesNav } from "./datos";

function CambiarTema() {
  const { resolvedTheme, setTheme } = useTheme();
  const [montado, setMontado] = useState(false);
  useEffect(() => setMontado(true), []);

  const oscuro = montado && resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(oscuro ? "light" : "dark")}
      className="grid size-9 place-items-center rounded-md text-tinta-suave transition-colors duration-150 hover:bg-tinta/5 hover:text-tinta"
      aria-label={oscuro ? "Usar tema claro" : "Usar tema oscuro"}
    >
      {montado ? oscuro ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" /> : <span className="size-[18px]" />}
    </button>
  );
}

export default function Encabezado() {
  const [abierto, setAbierto] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b bg-papel/95 backdrop-saturate-150">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <a href="#inicio" className="font-semibold tracking-tight" onClick={() => setAbierto(false)}>
          Jan te Winkel
        </a>

        <nav aria-label="Secciones" className="hidden items-center gap-1 md:flex">
          {enlacesNav.map((e) => (
            <a
              key={e.href}
              href={e.href}
              className="rounded-md px-3 py-2 text-sm text-tinta-suave transition-colors duration-150 hover:text-tinta"
            >
              {e.texto}
            </a>
          ))}
          <span className="mx-2 h-5 w-px bg-linea" aria-hidden="true" />
          <CambiarTema />
        </nav>

        <div className="flex items-center gap-1 md:hidden">
          <CambiarTema />
          <button
            type="button"
            onClick={() => setAbierto((v) => !v)}
            className="grid size-9 place-items-center rounded-md text-tinta"
            aria-expanded={abierto}
            aria-controls="menu-movil"
            aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
          >
            {abierto ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <nav
        id="menu-movil"
        aria-label="Secciones"
        className={`grid border-t bg-papel transition-[grid-template-rows] duration-200 ease-out md:hidden ${
          abierto ? "grid-rows-[1fr]" : "grid-rows-[0fr] border-transparent"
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
                  className="block py-3 text-lg"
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
