import Revelar from "./revelar";

/** Encabezado de sección: número y nombre en mono, titular grande y una bajada a la derecha. */
export default function EncabezadoSeccion({
  n,
  nombre,
  titular,
  bajada,
}: {
  n: string;
  nombre: string;
  titular: React.ReactNode;
  bajada?: string;
}) {
  return (
    <Revelar className="grid gap-6 border-t border-marfil/15 pt-4 lg:grid-cols-12">
      <p className="dato lg:col-span-3">
        <span className="text-acento">{n}</span> · {nombre}
      </p>
      <div className="lg:col-span-9">
        <h2 className="titular text-[clamp(2.8rem,7vw,6.5rem)]">{titular}</h2>
        {bajada && <p className="mt-6 max-w-[34rem] text-lg text-suave">{bajada}</p>}
      </div>
    </Revelar>
  );
}
