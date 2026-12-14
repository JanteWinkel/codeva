"use client";

import { useEffect, useState } from "react";

/** Hora local de la Isla de Margarita (America/Caracas). */
export default function Reloj() {
  const [hora, setHora] = useState<string | null>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("es-VE", {
      timeZone: "America/Caracas",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const tic = () => setHora(fmt.format(new Date()));
    tic();
    const id = setInterval(tic, 15000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="tabular-nums" suppressHydrationWarning>
      Isla de Margarita · {hora ?? "--:--"}
    </span>
  );
}
