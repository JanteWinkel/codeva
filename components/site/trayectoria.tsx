// Línea de tiempo con barras a escala: se ve que Cuota Clara, TR4 y el trabajo freelance se solapan.

const etapas = [
  {
    lugar: "Cuota Clara",
    rol: "Fundador y desarrollador full stack",
    fechas: "2026 – hoy",
    desde: 2026,
    hasta: null,
    texto: "Diseñé, construí y lancé el producto de punta a punta. Hoy lo usan 2 condominios.",
  },
  {
    lugar: "TR4 LLC",
    rol: "Desarrollador frontend junior",
    fechas: "abr – oct 2026",
    desde: 2026 + 3 / 12,
    hasta: 2026 + 10 / 12,
    texto:
      "Desarrollé pantallas, componentes y nuevas funcionalidades para las apps móviles de la empresa. Revisiones de código con Git y GitHub, y entregas por ciclo con el equipo.",
  },
  {
    lugar: "Freelance",
    rol: "Desarrollador web",
    fechas: "2024 – hoy",
    desde: 2024,
    hasta: null,
    texto: "La tienda en línea de SochibyF&J (2024 – 2025) y el portal del condominio Terrazas de Vista Azul (2024).",
  },
  {
    lugar: "Universidad de Margarita",
    rol: "Ingeniería de Sistemas",
    fechas: "2019 – 2024",
    desde: 2019,
    hasta: 2025,
    texto: "",
  },
];

export default function Trayectoria() {
  const ahora = new Date();
  const hoy = ahora.getFullYear() + ahora.getMonth() / 12 + ahora.getDate() / 365;
  const inicio = 2019;
  const fin = Math.max(2027, Math.ceil(hoy));
  const pos = (x: number) => ((x - inicio) / (fin - inicio)) * 100;
  const anios = Array.from({ length: fin - inicio + 1 }, (_, i) => inicio + i);

  return (
    <section id="trayectoria" className="border-t">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">Trayectoria</h2>

        <div className="mt-14">
          {/* Regla de años (solo en pantallas anchas) */}
          <div className="hidden md:grid md:grid-cols-[17rem_1fr] md:gap-8">
            <span />
            <div className="relative h-6 font-mono text-xs text-tinta-suave" aria-hidden="true">
              {anios.map((a) => (
                <span key={a} className="absolute -translate-x-1/2" style={{ left: `${pos(a)}%` }}>
                  {a}
                </span>
              ))}
            </div>
          </div>

          <ol className="relative">
            {etapas.map((e) => {
              const izq = pos(e.desde);
              const der = pos(e.hasta ?? hoy);
              return (
                <li key={e.lugar} className="grid gap-3 border-t py-6 md:grid-cols-[17rem_1fr] md:gap-8">
                  <div>
                    <p className="font-semibold">{e.lugar}</p>
                    <p className="text-tinta-suave">{e.rol}</p>
                    <p className="mt-1 font-mono text-sm text-tinta-suave">{e.fechas}</p>
                  </div>
                  <div>
                    <div className="relative h-2.5 rounded-full bg-tinta/[0.06]" aria-hidden="true">
                      {anios.map((a) => (
                        <span
                          key={a}
                          className="absolute top-0 hidden h-full w-px bg-papel md:block"
                          style={{ left: `${pos(a)}%` }}
                        />
                      ))}
                      <span
                        className={`absolute top-0 h-full rounded-full ${e.hasta ? "bg-tinta/35" : "bg-verde"}`}
                        style={{ left: `${izq}%`, width: `${der - izq}%` }}
                      />
                    </div>
                    {e.texto && <p className="mt-4 max-w-prose text-tinta-suave">{e.texto}</p>}
                  </div>
                </li>
              );
            })}
          </ol>

          <p className="mt-2 flex items-center gap-2 border-t pt-4 text-sm text-tinta-suave">
            <span className="inline-block h-2.5 w-6 rounded-full bg-verde" aria-hidden="true" />
            En curso
          </p>
        </div>
      </div>
    </section>
  );
}
