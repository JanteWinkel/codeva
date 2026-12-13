"use client";

import { useMemo, useState } from "react";
import { Shuffle } from "lucide-react";

const inmuebles = [
  { nombre: "Apto 1-A", alicuota: 18.125 },
  { nombre: "Apto 1-B", alicuota: 15.5 },
  { nombre: "Apto 2-A", alicuota: 14.375 },
  { nombre: "Apto 2-B", alicuota: 14 },
  { nombre: "Apto 3-A", alicuota: 13.25 },
  { nombre: "Apto 3-B", alicuota: 12.5 },
  { nombre: "PH", alicuota: 12.25 },
];

const bs = new Intl.NumberFormat("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pct = new Intl.NumberFormat("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 3 });

function leerNumero(texto: string) {
  // "1.234,56" (formato venezolano) o "1234.56"
  const limpio = texto.includes(",") ? texto.replace(/\./g, "").replace(",", ".") : texto;
  const n = Number(limpio.trim());
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Reparte un total (en céntimos) por alícuota, de dos formas. */
function repartir(totalCentimos: number) {
  const exactos = inmuebles.map((i) => (totalCentimos * i.alicuota) / 100);
  const simple = exactos.map((x) => Math.round(x));

  // Mayor residuo: truncar y dar los céntimos que faltan a las fracciones más altas
  const cuadrado = exactos.map((x) => Math.floor(x));
  const faltan = totalCentimos - cuadrado.reduce((s, x) => s + x, 0);
  exactos
    .map((x, i) => ({ fraccion: x - Math.floor(x), i }))
    .sort((a, b) => b.fraccion - a.fraccion)
    .slice(0, faltan)
    .forEach(({ i }) => cuadrado[i]++);

  const suma = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
  return { simple, cuadrado, difSimple: suma(simple) - totalCentimos, difCuadrado: suma(cuadrado) - totalCentimos };
}

function aTexto(n: number) {
  return n.toFixed(2).replace(".", ",");
}

export default function CuadreDemo() {
  const [usdTexto, setUsdTexto] = useState("987,65");
  const [tasaTexto, setTasaTexto] = useState("254,37");

  const usd = leerNumero(usdTexto);
  const tasa = leerNumero(tasaTexto);

  const resultado = useMemo(() => {
    if (!usd || !tasa) return null;
    const total = Math.round(usd * tasa * 100);
    return { total, ...repartir(total) };
  }, [usd, tasa]);

  function probarOtro() {
    const t = tasa ?? 254.37;
    for (let intento = 0; intento < 200; intento++) {
      const candidato = Math.round((200 + Math.random() * 3800) * 100) / 100;
      if (repartir(Math.round(candidato * t * 100)).difSimple !== 0) {
        setUsdTexto(aTexto(candidato));
        if (!tasa) setTasaTexto(aTexto(t));
        return;
      }
    }
  }

  const campo =
    "mt-1.5 w-full rounded-md border border-linea bg-recibo px-3 py-2.5 font-mono tabular-nums outline-none transition-colors duration-150 focus:border-verde";

  return (
    <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
      <div>
        <h3 className="text-2xl font-semibold tracking-tight">Cada recibo cuadra al céntimo</h3>
        <p className="mt-3 max-w-prose text-tinta-suave">
          Un gasto común se reparte entre los inmuebles según su alícuota. Si cada parte se redondea por separado, la
          suma puede no dar el total: sobra o falta un céntimo y el recibo ya no cuadra con el banco. Prueba con tus
          propios números.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <label className="text-sm font-medium">
            Gasto del mes (USD)
            <input
              inputMode="decimal"
              value={usdTexto}
              onChange={(e) => setUsdTexto(e.target.value)}
              className={campo}
              aria-invalid={!usd}
            />
          </label>
          <label className="text-sm font-medium">
            Tasa de ejemplo (Bs/USD)
            <input
              inputMode="decimal"
              value={tasaTexto}
              onChange={(e) => setTasaTexto(e.target.value)}
              className={campo}
              aria-invalid={!tasa}
            />
          </label>
        </div>

        <button
          type="button"
          onClick={probarOtro}
          className="mt-3 inline-flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-verde transition-colors duration-150 hover:bg-verde/10"
        >
          <Shuffle className="size-4" aria-hidden="true" />
          Probar un gasto que descuadra
        </button>

        <p className="mt-6 max-w-prose text-sm text-tinta-suave">
          Montos y tasa de ejemplo. El reparto de la derecha usa el método del mayor residuo: primero trunca cada parte
          y luego da los céntimos que faltan a los inmuebles con la fracción más alta.
        </p>
      </div>

      <div className="overflow-x-auto rounded-md border bg-recibo">
        {resultado ? (
          <table className="w-full min-w-[30rem] font-mono text-sm tabular-nums">
            <caption className="border-b px-4 py-3 text-left font-sans text-sm text-tinta-suave">
              {bs.format(usd!)} USD × {bs.format(tasa!)} ={" "}
              <span className="font-semibold text-tinta">{bs.format(resultado.total / 100)} Bs</span> a repartir
            </caption>
            <thead>
              <tr className="border-b text-left font-sans text-xs text-tinta-suave">
                <th scope="col" className="px-4 py-2.5 font-medium">Inmueble</th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">Alícuota</th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">Redondeo simple</th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">Al céntimo</th>
              </tr>
            </thead>
            <tbody>
              {inmuebles.map((inm, i) => {
                const distinto = resultado.simple[i] !== resultado.cuadrado[i];
                return (
                  <tr key={inm.nombre} className="border-b border-linea/60">
                    <th scope="row" className="px-4 py-2 text-left font-normal">{inm.nombre}</th>
                    <td className="px-4 py-2 text-right text-tinta-suave">{pct.format(inm.alicuota)} %</td>
                    <td className={`px-4 py-2 text-right ${distinto ? "text-alerta" : ""}`}>
                      {bs.format(resultado.simple[i] / 100)}
                    </td>
                    <td className={`px-4 py-2 text-right ${distinto ? "bg-verde/10 font-semibold text-verde" : ""}`}>
                      {bs.format(resultado.cuadrado[i] / 100)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-b">
                <th scope="row" className="px-4 py-2.5 text-left font-sans font-medium" colSpan={2}>
                  Diferencia con el total
                </th>
                <td className={`px-4 py-2.5 text-right font-semibold ${resultado.difSimple ? "text-alerta" : ""}`}>
                  {resultado.difSimple > 0 ? "+" : resultado.difSimple < 0 ? "−" : ""}
                  {bs.format(Math.abs(resultado.difSimple) / 100)}
                </td>
                <td className="px-4 py-2.5 text-right font-semibold text-verde">
                  {bs.format(Math.abs(resultado.difCuadrado) / 100)}
                </td>
              </tr>
            </tfoot>
          </table>
        ) : (
          <p className="p-6 text-sm text-tinta-suave">
            Escribe un gasto y una tasa mayores que cero, por ejemplo 987,65 y 254,37.
          </p>
        )}
        <p className="sr-only" aria-live="polite">
          {resultado
            ? resultado.difSimple
              ? `El redondeo simple descuadra por ${bs.format(Math.abs(resultado.difSimple) / 100)} bolívares. El reparto al céntimo cuadra.`
              : "Con este monto ambos repartos cuadran."
            : ""}
        </p>
      </div>
    </div>
  );
}
