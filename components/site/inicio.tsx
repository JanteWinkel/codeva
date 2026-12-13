import Recibo from "./recibo";

export default function Inicio() {
  return (
    <section id="inicio" className="mx-auto max-w-6xl px-5 pb-20 pt-14 sm:px-8 lg:pb-28 lg:pt-20">
      <div className="grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
        <div>
          <h1 className="text-5xl font-semibold leading-[0.95] tracking-[-0.035em] sm:text-7xl lg:text-[5.5rem]">
            Jan te Winkel
          </h1>
          <p className="mt-7 max-w-[34rem] text-xl leading-relaxed sm:text-2xl sm:leading-snug">
            Desarrollador full stack. Creé Cuota Clara, un sistema de condominios que está en producción, y me
            encargo de todo: la app, la API, la base de datos, el despliegue y la seguridad.
          </p>
          <p className="mt-5 max-w-[34rem] text-tinta-suave">
            Trabajo con React, React Native, Node.js y PostgreSQL desde Nueva Esparta, Venezuela.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href="#cuota-clara"
              className="rounded-md bg-tinta px-5 py-3 font-medium text-papel transition-transform duration-150 ease-out active:scale-[0.97]"
            >
              Ver Cuota Clara por dentro
            </a>
            <a
              href="#contacto"
              className="rounded-md border border-tinta/25 px-5 py-3 font-medium transition-colors duration-150 hover:border-tinta/60 active:scale-[0.97]"
            >
              Escribirme
            </a>
          </div>
        </div>

        <Recibo />
      </div>
    </section>
  );
}
