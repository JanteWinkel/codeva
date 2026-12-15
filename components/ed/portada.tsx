import { ArrowDownRight } from "lucide-react";
import TitularVivo from "./titular-vivo";
import { secciones } from "./contenido";

const resumenes: Record<string, string> = {
  "#trabajo": "Cuatro proyectos, del problema al resultado",
  "#trayectoria": "De 2019 a hoy, isla por isla",
  "#fuera": "El Madrid, Max, la AWP y One Piece",
  "#contacto": "Correo, WhatsApp o un mensaje aquí",
};

export default function Portada() {
  const mes = new Intl.DateTimeFormat("es-VE", { month: "long", year: "numeric", timeZone: "America/Caracas" }).format(
    new Date(),
  );

  return (
    <section id="inicio" className="relative flex min-h-[100svh] flex-col px-5 pb-12 pt-24 sm:px-8 lg:px-12">
      <div className="mx-auto flex w-full max-w-[88rem] flex-1 flex-col">
        {/* Cabecera de la edición */}
        <div className="dato grid grid-cols-2 gap-y-2 border-t border-marfil/15 pt-3 md:grid-cols-4">
          <span>Portfolio · edición {mes}</span>
          <span className="text-right md:text-left">Desarrollador full stack</span>
          <span className="hidden md:block">Web · móvil · servidor</span>
          <span className="hidden text-right md:block">Isla de Margarita, VE</span>
        </div>

        <TitularVivo
          className="titular mt-[8vh] text-[clamp(3.6rem,10.2vw,10.4rem)]"
          lineas={[
            [{ texto: "Del primer píxel" }],
            [{ texto: "al último " }, { texto: "servidor", cursiva: true }, { texto: ".", acento: true }],
          ]}
        />

        <div className="mt-auto grid gap-12 pt-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xl leading-snug sm:text-2xl">
              Soy Jan te Winkel. Hago apps web y móviles de punta a punta: la interfaz, la API, la base de datos y el
              despliegue.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <a
                href="#trabajo"
                className="group inline-flex items-center gap-2 rounded-full bg-marfil px-6 py-3 font-medium text-fondo transition-transform duration-150 ease-out active:scale-[0.97]"
              >
                Ver el trabajo
                <ArrowDownRight
                  className="size-4 transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
              <a href="#contacto" className="enlace font-medium">
                Escribirme
              </a>
            </div>
          </div>

          <nav aria-label="Índice" className="lg:col-span-5 lg:col-start-8">
            <p className="dato">Índice</p>
            <ol className="mt-3 border-t border-marfil/15">
              {secciones.map((s) => (
                <li key={s.href} className="border-b border-marfil/15">
                  <a href={s.href} className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-3 py-3.5">
                    <span className="font-mono text-xs text-suave transition-colors duration-200 group-hover:text-acento">
                      {s.n}
                    </span>
                    <span>
                      <span className="font-display text-2xl transition-[font-variation-settings] duration-300 group-hover:italic">
                        {s.texto}
                      </span>
                      <span className="mt-0.5 block text-sm text-suave">{resumenes[s.href]}</span>
                    </span>
                    <span
                      className="text-suave transition-[transform,color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-1 group-hover:text-acento"
                      aria-hidden="true"
                    >
                      →
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </div>
    </section>
  );
}
