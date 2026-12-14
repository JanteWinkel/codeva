import Cartel from "./cartel";
import KillFeed from "./kill-feed";

export default function Inicio() {
  return (
    <section id="inicio" className="relative overflow-hidden">
      {/* Horizonte nocturno: el mar de la isla */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(to_bottom,transparent,rgb(var(--panel)/0.7))]"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-5 pb-24 pt-14 sm:px-8 lg:grid-cols-[1.2fr_0.8fr] lg:pb-32 lg:pt-28">
        <div className="-mt-8 lg:absolute lg:right-8 lg:top-6 lg:mt-0">
          <KillFeed />
        </div>

        <div className="order-first lg:order-none">
          <p className="flex items-center gap-2 font-hud text-sm font-semibold text-texto-suave">
            <span className="size-2 rounded-full bg-[#7CDB6B] shadow-[0_0_8px_#7CDB6B]" aria-hidden="true" />
            Conectado desde la Isla de Margarita, Venezuela
          </p>
          <h1 className="titulo mt-3 text-[clamp(4.5rem,13vw,10rem)]">
            Jan te
            <br />
            Winkel
          </h1>
          <p className="mt-6 max-w-[33rem] text-xl leading-relaxed text-texto sm:text-2xl sm:leading-snug">
            Desarrollador full stack. Hago apps web y móviles de punta a punta: la interfaz, la API, la base de datos y
            el despliegue.
          </p>
          <p className="mt-4 max-w-[33rem] text-texto-suave">
            Cuando no estoy programando, estoy viendo a Max en la F1, jugando CS con la AWP o viendo anime.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href="#proyectos"
              className="chaflan-sm bg-rojo px-6 py-3.5 text-lg font-semibold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.2)] transition-[transform,filter] duration-150 ease-out hover:brightness-110 active:scale-[0.97]"
            >
              Ver proyectos
            </a>
            <a
              href="#contacto"
              className="hud chaflan-sm px-6 py-3.5 text-lg font-semibold transition-transform duration-150 ease-out active:scale-[0.97]"
            >
              Escribirme
            </a>
          </div>
        </div>

        <div className="lg:pt-16">
          <Cartel />
        </div>
      </div>
    </section>
  );
}
