import LucesSalida from "./luces-salida";
import MiraAwp from "./mira-awp";
import TresCortes from "./tres-cortes";

export default function Fuera() {
  return (
    <section id="fuera" className="border-t bg-[#090d18]">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <h2 className="titulo text-6xl sm:text-7xl">Fuera del código</h2>
        <p className="mt-4 max-w-[38rem] text-lg text-texto-suave">
          Lo que veo y juego cuando cierro el editor. Cada uno trae su prueba.
        </p>

        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          {/* F1: a lo ancho, como la parrilla */}
          <article className="carbono chaflan grid gap-8 p-6 sm:p-8 lg:col-span-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <div>
              <p className="flex items-center gap-2 font-hud text-sm font-bold uppercase tracking-[0.15em] text-rojo">
                <span className="h-3 w-1 bg-rojo" aria-hidden="true" />
                Fórmula 1
              </p>
              <h3 className="titulo mt-2 text-5xl sm:text-6xl">Le voy a Max</h3>
              <p className="mt-3 max-w-[26rem] text-lg text-texto-suave">
                Domingo de carrera es domingo de carrera. ¿Qué tal tus reflejos en la salida?
              </p>
            </div>
            <LucesSalida />
          </article>

          {/* Counter-Strike */}
          <article className="hud chaflan p-6 sm:p-8 lg:col-span-7">
            <p className="flex items-center gap-2 font-hud text-sm font-bold uppercase tracking-[0.15em] text-amarillo">
              <span className="h-3 w-1 bg-amarillo" aria-hidden="true" />
              Counter-Strike
            </p>
            <h3 className="titulo mt-2 text-5xl">Uno AWP</h3>
            <p className="mb-5 mt-3 text-texto-suave">Paciencia, buena posición y un solo tiro. Lo mismo que pide un bug difícil.</p>
            <MiraAwp />
          </article>

          {/* Anime */}
          <article className="chaflan bg-[linear-gradient(160deg,#12241b,#0a120e)] p-6 shadow-[inset_0_0_0_1px_rgb(93_255_155/0.12)] sm:p-8 lg:col-span-5">
            <p className="flex items-center gap-2 font-hud text-sm font-bold uppercase tracking-[0.15em] text-[#7fe0a3]">
              <span className="h-3 w-1 bg-[#7fe0a3]" aria-hidden="true" />
              Anime
            </p>
            <h3 className="titulo mt-2 text-5xl">Zoro, de One Piece</h3>
            <p className="mb-5 mt-3 text-texto-suave">Aunque soy fan de todo el anime en general.</p>
            <TresCortes />
          </article>
        </div>
      </div>
    </section>
  );
}
