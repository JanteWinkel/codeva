"use client";

import { useEffect, useState } from "react";
import { Crosshair } from "lucide-react";

/** Kill feed del inicio: lo que "eliminé" programando. Entra una línea tras otra al cargar. */
const bajas = [
  { arma: "AWP", victima: "bug_en_producción", tiro: true },
  { arma: "React", victima: "diseño_genérico", tiro: false },
  { arma: "Docker", victima: "deploy_del_viernes", tiro: true },
];

export default function KillFeed() {
  const [visibles, setVisibles] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setVisibles(bajas.length);
    const timers = bajas.map((_, i) => window.setTimeout(() => setVisibles(i + 1), 900 + i * 650));
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <ul className="flex min-h-[5.5rem] flex-col items-start gap-1.5 font-hud lg:items-end text-[13px] font-semibold" aria-label="Kill feed">
      {bajas.slice(0, visibles).map((b) => (
        <li
          key={b.victima}
          className="anim-baja flex items-center gap-2 rounded-[3px] bg-black/55 px-2.5 py-1 shadow-[inset_0_0_0_1px_rgb(var(--rojo)/0.55)]"
        >
          <span className="text-[#8FB8FF]">Jan</span>
          <span className="flex items-center gap-1 text-texto-suave">
            <Crosshair className="size-3.5" aria-hidden="true" />
            <span className="text-[11px] uppercase tracking-wide">{b.arma}</span>
            {b.tiro && <span className="sr-only">, tiro limpio</span>}
            {b.tiro && (
              <span className="text-[11px] text-amarillo" aria-hidden="true">
                ◎
              </span>
            )}
          </span>
          <span className="text-[#FF8F8F]">{b.victima}</span>
        </li>
      ))}
    </ul>
  );
}
