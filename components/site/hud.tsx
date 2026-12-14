"use client";

import { useEffect, useState } from "react";
import { Plus, Shield } from "lucide-react";
import { dinero } from "./arsenal";
import { usePartida } from "./partida";

const rondas = [
  { id: "inicio", nombre: "Inicio" },
  { id: "proyectos", nombre: "El garaje" },
  { id: "equipo", nombre: "Arma mi equipo" },
  { id: "travesia", nombre: "La travesía" },
  { id: "fuera", nombre: "Fuera del código" },
  { id: "contacto", nombre: "Escríbeme" },
];

/** HUD de la partida en el encabezado: vida, ronda (sección actual), bajas y dinero. Solo en pantallas anchas. */
export default function Hud() {
  const { queda, bajas } = usePartida();
  const [ronda, setRonda] = useState(0);
  const [cambio, setCambio] = useState<{ id: number; monto: number } | null>(null);
  const [previo, setPrevio] = useState(queda);

  // Ronda = la sección que ocupa el centro de la pantalla
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) setRonda(rondas.findIndex((r) => r.id === e.target.id));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    rondas.forEach((r) => {
      const el = document.getElementById(r.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  // Mostrar "+$" o "−$" cuando cambia el dinero
  if (queda !== previo) {
    setCambio({ id: Date.now(), monto: queda - previo });
    setPrevio(queda);
  }

  return (
    <div className="hud chaflan-sm hidden items-center gap-4 px-3 py-1.5 font-hud xl:flex" aria-hidden="true">
      <span className="flex items-center gap-1 text-sm font-bold">
        <Plus className="size-4 stroke-[3.5]" />
        100
        <Shield className="ml-2 size-3.5 fill-texto/20 stroke-[2.5]" />
        100
      </span>
      <span className="h-6 w-px bg-white/10" />
      <span className="min-w-[8.5rem] text-center leading-tight">
        <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-texto-suave">
          Ronda {ronda + 1} / {rondas.length}
        </span>
        <span className="block text-[13px] font-semibold">{rondas[ronda].nombre}</span>
      </span>
      <span className="h-6 w-px bg-white/10" />
      <span className="text-sm font-semibold text-texto-suave">
        Bajas <span className="text-texto">{bajas}</span>
      </span>
      <span className="relative text-base font-bold tabular-nums text-amarillo">
        {dinero(queda)}
        {cambio && cambio.monto !== 0 && (
          <span
            key={cambio.id}
            className={`anim-dinero absolute right-0 top-5 text-xs ${cambio.monto < 0 ? "text-rojo" : "text-[#7CDB6B]"}`}
          >
            {cambio.monto < 0 ? "−" : "+"}
            {dinero(Math.abs(cambio.monto))}
          </span>
        )}
      </span>
    </div>
  );
}
