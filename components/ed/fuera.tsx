import Pizarra from "./juegos/pizarra";
import Semaforo from "./juegos/semaforo";
import Francotirador from "./juegos/francotirador";
import LogPose from "./juegos/log-pose";
import EncabezadoSeccion from "./encabezado-seccion";
import Revelar from "./revelar";

function Pieza({
  etiqueta,
  titulo,
  texto,
  children,
  className = "",
  retraso = 0,
  horizontal = false,
}: {
  etiqueta: string;
  titulo: string;
  texto: string;
  children: React.ReactNode;
  className?: string;
  retraso?: number;
  horizontal?: boolean;
}) {
  return (
    <Revelar
      como="article"
      retraso={retraso}
      className={`rounded-sm border border-marfil/10 bg-superficie p-6 sm:p-8 ${
        horizontal ? "grid gap-8 md:grid-cols-[1fr_1.1fr] md:items-center" : "flex flex-col"
      } ${className}`}
    >
      <div>
        <p className="dato">{etiqueta}</p>
        <h3 className={`mt-3 font-display leading-none tracking-[-0.03em] ${horizontal ? "text-5xl sm:text-6xl" : "text-4xl"}`}>
          {titulo}
        </h3>
        <p className="mb-6 mt-3 max-w-[30rem] text-suave">{texto}</p>
      </div>
      <div className={horizontal ? "" : "mt-auto"}>{children}</div>
    </Revelar>
  );
}

export default function Fuera() {
  return (
    <section id="fuera" className="px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
      <div className="mx-auto max-w-[88rem]">
        <EncabezadoSeccion
          n="03"
          nombre="Fuera del código"
          titular={
            <>
              Lo que pasa cuando <em className="italic">cierro</em> el editor.
            </>
          }
          bajada="Soy del Madrid, le voy a Max, soy main AWP y fan del anime, sobre todo de One Piece. Cada cosa trae su pequeña prueba."
        />

        <div className="mt-16 grid gap-4 lg:mt-24 lg:grid-cols-12 lg:grid-rows-[auto_auto]">
          {/* La pizarra: la pieza vertical del bento */}
          <Pieza
            etiqueta="Fútbol / Real Madrid"
            titulo="Hasta el final"
            texto="Soy del Madrid. Si algo me enseñó es que ningún partido (ni ningún bug) está perdido antes del 90."
            className="lg:col-span-4 lg:row-span-2 lg:row-start-1"
          >
            <Pizarra />
          </Pieza>

          <Pieza
            etiqueta="Fórmula 1"
            titulo="Le voy a Max"
            texto="Los domingos de carrera no se tocan. Cinco luces rojas, se apagan… ¿cuánto tardas en reaccionar?"
            className="lg:col-span-8"
            retraso={1}
            horizontal
          >
            <Semaforo />
          </Pieza>

          <Pieza
            etiqueta="Counter-Strike"
            titulo="Main AWP"
            texto="Paciencia, buen ángulo y un solo disparo. Igual que cazar un bug en producción."
            className="lg:col-span-5"
            retraso={2}
          >
            <Francotirador />
          </Pieza>

          <Pieza
            etiqueta="Anime / One Piece"
            titulo="Log Pose"
            texto="Zoro es mi favorito, aunque veo de todo. Eso sí, en el código tengo mejor orientación que él."
            className="lg:col-span-3"
            retraso={3}
          >
            <LogPose />
          </Pieza>
        </div>
      </div>
    </section>
  );
}
