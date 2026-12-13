"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";

const lineas = [
  {
    concepto: "Condominios",
    valor: "2",
    detalle: "Los dos que hoy cierran su mes con Cuota Clara.",
  },
  {
    concepto: "Inmuebles",
    valor: "388",
    detalle: "Cada uno con su alícuota, su estado de cuenta y su recibo mensual.",
  },
  {
    concepto: "Usuarios",
    valor: "378",
    detalle: "Repartidos en 3 roles. Cada rol ve y hace solo lo que le toca.",
  },
  {
    concepto: "Movimientos",
    valor: "95.000+",
    detalle: "Pagos y cargos en USD y Bs, cada uno con la tasa BCV de su fecha.",
  },
  {
    concepto: "Restaurar respaldo",
    valor: "17 s",
    detalle: "Respaldos cada 6 horas. La restauración está probada, no solo programada.",
  },
  {
    concepto: "Desplegar",
    valor: "~3 min",
    detalle: "De un push en GitHub a producción, con Docker y Coolify.",
  },
];

export default function Recibo() {
  const [abierta, setAbierta] = useState<number | null>(null);
  const [impresion, setImpresion] = useState(0);

  return (
    <div className="mx-auto w-full max-w-[23rem]">
      {/* Ranura de la impresora */}
      <div className="ranura relative z-10 h-3.5 rounded-full" aria-hidden="true" />

      <div className="-mt-2 px-3 pb-3">
        <section
          key={impresion}
          aria-label="Resumen de Cuota Clara en producción"
          className="recibo anim-recibo px-5 pb-6 pt-7 font-mono text-[13px] leading-relaxed"
        >
          <header className="anim-linea text-center" style={{ "--i": 0 } as React.CSSProperties}>
            <p className="text-base font-semibold tracking-wide">CUOTA CLARA</p>
            <p className="text-tinta-suave">Resumen de producción</p>
            <p className="text-tinta-suave">Datos a diciembre 2026</p>
          </header>

          <div className="my-4 border-t border-dashed border-tinta-suave/50" />

          <ul>
            {lineas.map((l, i) => {
              const activa = abierta === i;
              return (
                <li key={l.concepto} className="anim-linea" style={{ "--i": i + 1 } as React.CSSProperties}>
                  <button
                    type="button"
                    onClick={() => setAbierta(activa ? null : i)}
                    aria-expanded={activa}
                    className={`-mx-2 flex w-[calc(100%+1rem)] items-end rounded-sm px-2 py-1 text-left transition-colors duration-150 ${
                      activa ? "bg-verde/10" : "hover:bg-tinta/5"
                    }`}
                  >
                    <span>{l.concepto}</span>
                    <span className="puntos" aria-hidden="true" />
                    <span className="font-semibold tabular-nums">{l.valor}</span>
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                      activa ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <p className="overflow-hidden font-sans text-sm leading-snug text-tinta-suave">
                      <span className="block pb-2 pt-1">{l.detalle}</span>
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="my-4 border-t border-dashed border-tinta-suave/50" />

          <div
            className="anim-linea relative flex items-center justify-between"
            style={{ "--i": lineas.length + 1 } as React.CSSProperties}
          >
            <span className="font-semibold">ESTADO</span>
            <span
              className="sello anim-sello rounded-sm px-2.5 py-1 text-sm font-semibold tracking-wider"
              role="img"
              aria-label="En producción"
            >
              EN PRODUCCIÓN
            </span>
          </div>

          <p
            className="anim-linea mt-6 text-center text-xs text-tinta-suave"
            style={{ "--i": lineas.length + 2 } as React.CSSProperties}
          >
            Toca una línea para ver el detalle
          </p>
        </section>
      </div>

      <div className="mt-3 flex justify-center">
        <button
          type="button"
          onClick={() => {
            setAbierta(null);
            setImpresion((n) => n + 1);
          }}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm text-tinta-suave transition-colors duration-150 hover:text-tinta"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Imprimir de nuevo
        </button>
      </div>
    </div>
  );
}
