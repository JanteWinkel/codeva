"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { PRESUPUESTO, precioDe } from "./arsenal";

type Partida = {
  compradas: Set<string>;
  setCompradas: (s: Set<string>) => void;
  queda: number;
  bajas: number;
  sumarBaja: () => void;
};

const Contexto = createContext<Partida | null>(null);

/** Estado de la "partida": lo comprado en el menú y las bajas con la AWP. Lo lee el HUD. */
export function ProveedorPartida({ children }: { children: React.ReactNode }) {
  const [compradas, setCompradas] = useState<Set<string>>(new Set());
  const [bajas, setBajas] = useState(0);

  const valor = useMemo(() => {
    const gastado = [...compradas].reduce((s, n) => s + (precioDe.get(n) ?? 0), 0);
    return {
      compradas,
      setCompradas,
      queda: PRESUPUESTO - gastado,
      bajas,
      sumarBaja: () => setBajas((b) => b + 1),
    };
  }, [compradas, bajas]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function usePartida() {
  const c = useContext(Contexto);
  if (!c) throw new Error("usePartida va dentro de <ProveedorPartida>");
  return c;
}
