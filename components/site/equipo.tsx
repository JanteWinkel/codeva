"use client";

import { useState } from "react";
import { Database, Monitor, Rocket, Server, Smartphone, Wrench, type LucideIcon } from "lucide-react";
import { PRESUPUESTO, categorias, dinero, loDeSiempre, quePuedoArmar, type Item } from "./arsenal";
import { usePartida } from "./partida";

const iconos: LucideIcon[] = [Monitor, Smartphone, Server, Database, Rocket, Wrench];

export default function Equipo() {
  const { compradas, setCompradas, queda } = usePartida();
  const [cat, setCat] = useState(0);
  // Como en el juego: primero eliges categoría, luego el arma
  const [nivel, setNivel] = useState<"categoria" | "arma">("categoria");
  const [aviso, setAviso] = useState("");
  const [cambio, setCambio] = useState<{ id: number; monto: number } | null>(null);

  const armo = quePuedoArmar(compradas);

  function alternar(item: Item) {
    const nueva = new Set(compradas);
    if (nueva.has(item.nombre)) {
      nueva.delete(item.nombre);
      setCambio({ id: Date.now(), monto: item.precio });
      setAviso(`Vendiste ${item.nombre}.`);
    } else if (item.precio > queda) {
      setAviso(`No alcanza: ${item.nombre} cuesta ${dinero(item.precio)} y te quedan ${dinero(queda)}.`);
      return;
    } else {
      nueva.add(item.nombre);
      setCambio({ id: Date.now(), monto: -item.precio });
      setAviso(`Compraste ${item.nombre}.`);
    }
    setCompradas(nueva);
  }

  function teclado(e: React.KeyboardEvent) {
    if (e.key === "Escape" || e.key === "0") {
      if (nivel === "arma") {
        e.preventDefault();
        setNivel("categoria");
      }
      return;
    }
    const n = Number(e.key);
    if (!Number.isInteger(n) || n < 1) return;
    if (nivel === "categoria" && n <= categorias.length) {
      e.preventDefault();
      setCat(n - 1);
      setNivel("arma");
    } else if (nivel === "arma" && n <= categorias[cat].items.length) {
      e.preventDefault();
      alternar(categorias[cat].items[n - 1]);
      setNivel("categoria");
    }
  }

  return (
    <section id="equipo" className="border-t bg-[radial-gradient(ellipse_at_50%_0%,rgb(var(--panel-alto)/0.6),transparent_60%)]">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <h2 className="titulo text-6xl sm:text-7xl">Arma mi equipo</h2>
        <p className="mt-4 max-w-[40rem] text-lg text-texto-suave">
          Las herramientas con las que trabajo, como en un menú de compra. Tienes {dinero(PRESUPUESTO)}: compra y mira
          qué se puede construir. Los precios son inventados; las herramientas, no.
        </p>

        <div onKeyDown={teclado} className="hud chaflan mt-12">
          {/* Barra superior */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3 font-hud text-sm font-semibold">
            <span className="uppercase tracking-[0.18em] text-texto-suave">Menú de compra</span>
            <span className="hidden items-center gap-2 text-texto-suave sm:flex">
              Con el teclado: <span className="tecla">1</span>–<span className="tecla">6</span> categoría, luego el número
              del arma · <span className="tecla">Esc</span> volver
            </span>
          </div>

          <div className="grid lg:grid-cols-[14rem_1fr_19rem]">
            {/* Categorías */}
            <div
              role="tablist"
              aria-label="Categorías"
              className="flex overflow-x-auto border-b border-white/10 lg:flex-col lg:border-b-0 lg:border-r"
            >
              {categorias.map((c, i) => {
                const Icono = iconos[i];
                const activa = cat === i;
                const cuantas = c.items.filter((it) => compradas.has(it.nombre)).length;
                return (
                  <button
                    key={c.nombre}
                    role="tab"
                    aria-selected={activa}
                    aria-controls="tienda"
                    onClick={() => {
                      setCat(i);
                      setNivel("arma");
                    }}
                    className={`relative flex shrink-0 items-center gap-3 px-4 py-3.5 text-left font-hud font-semibold transition-colors duration-150 ${
                      activa ? "bg-amarillo/[0.12] text-amarillo" : "text-texto-suave hover:bg-white/[0.04] hover:text-texto"
                    }`}
                  >
                    {activa && <span className="absolute inset-y-0 left-0 w-1 bg-amarillo" aria-hidden="true" />}
                    <span className={`tecla ${nivel === "categoria" ? "text-texto" : "opacity-50"}`}>{i + 1}</span>
                    <Icono className="size-4" aria-hidden="true" />
                    {c.nombre}
                    {cuantas > 0 && (
                      <span className="ml-auto text-xs tabular-nums text-amarillo" aria-label={`${cuantas} compradas`}>
                        ×{cuantas}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Armas de la categoría */}
            <div id="tienda" role="tabpanel" aria-label={categorias[cat].nombre} className="p-4 sm:p-5">
              <ul className="grid gap-2 sm:grid-cols-2">
                {categorias[cat].items.map((item, i) => {
                  const comprada = compradas.has(item.nombre);
                  const caro = !comprada && item.precio > queda;
                  return (
                    <li key={item.nombre}>
                      <button
                        type="button"
                        onClick={() => alternar(item)}
                        aria-pressed={comprada}
                        className={`chaflan-sm flex w-full items-center gap-3 px-3.5 py-3.5 text-left transition-[background-color,box-shadow,transform] duration-150 active:scale-[0.98] ${
                          comprada
                            ? "bg-amarillo/[0.14] shadow-[inset_0_0_0_1px_rgb(var(--amarillo)/0.8)]"
                            : caro
                              ? "bg-white/[0.02] opacity-45 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]"
                              : "bg-white/[0.04] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1)] hover:bg-white/[0.07] hover:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.3)]"
                        }`}
                      >
                        <span className={`tecla ${nivel === "arma" ? "text-texto" : "opacity-50"}`}>{i + 1}</span>
                        <span className="flex-1">
                          <span className="block font-semibold">{item.nombre}</span>
                          {item.nota && <span className="block font-hud text-xs font-semibold text-amarillo">{item.nota}</span>}
                        </span>
                        <span
                          className={`font-hud text-sm font-semibold tabular-nums ${comprada ? "text-amarillo" : caro ? "text-rojo" : "text-[#7CDB6B]"}`}
                        >
                          {comprada ? "En mano" : dinero(item.precio)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p role="status" className="mt-3 min-h-6 font-hud text-sm text-texto-suave">
                {aviso}
              </p>
            </div>

            {/* Inventario */}
            <aside className="border-t border-white/10 bg-black/25 p-5 lg:border-l lg:border-t-0">
              <p className="font-hud text-xs font-semibold uppercase tracking-[0.18em] text-texto-suave">Te queda</p>
              <p className="relative font-hud text-5xl font-bold tabular-nums text-amarillo">
                {dinero(queda)}
                {cambio && (
                  <span
                    key={cambio.id}
                    className={`anim-dinero absolute -top-3 right-0 text-lg ${cambio.monto < 0 ? "text-rojo" : "text-[#7CDB6B]"}`}
                    aria-hidden="true"
                  >
                    {cambio.monto < 0 ? "−" : "+"}
                    {dinero(Math.abs(cambio.monto))}
                  </span>
                )}
              </p>
              <div className="mt-3 flex gap-[3px]" aria-hidden="true">
                {Array.from({ length: 16 }, (_, i) => (
                  <span
                    key={i}
                    className={`h-2 flex-1 transition-colors duration-200 ${i < Math.round((queda / PRESUPUESTO) * 16) ? "bg-amarillo" : "bg-white/10"}`}
                  />
                ))}
              </div>

              <p className="mt-6 font-hud text-xs font-semibold uppercase tracking-[0.18em] text-texto-suave">Con esto armo</p>
              {armo.length ? (
                <ul className="mt-2 space-y-1.5" aria-live="polite">
                  {armo.map((a) => (
                    <li key={a} className="flex gap-2">
                      <span className="mt-2.5 h-0.5 w-2.5 shrink-0 bg-amarillo" aria-hidden="true" />
                      {a}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-texto-suave">Compra algo para ver qué se puede construir.</p>
              )}

              <div className="mt-6 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCompradas(new Set(loDeSiempre));
                    setCambio(null);
                    setAviso("Compraste lo de siempre.");
                  }}
                  className="chaflan-sm bg-rojo px-4 py-2.5 font-hud font-bold text-white transition-[transform,filter] duration-150 hover:brightness-110 active:scale-[0.97]"
                >
                  Lo de siempre
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCompradas(new Set());
                    setCambio(null);
                    setAviso("Vendiste todo.");
                  }}
                  disabled={compradas.size === 0}
                  className="px-3 py-2.5 font-hud font-semibold text-texto-suave transition-colors duration-150 hover:text-texto disabled:opacity-40"
                >
                  Vender todo
                </button>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
