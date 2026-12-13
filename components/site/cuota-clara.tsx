import { ArrowUpRight } from "lucide-react";
import CuadreDemo from "./cuadre-demo";
import FlujoPago from "./flujo-pago";
import { contacto } from "./datos";

const construido = [
  {
    titulo: "Cierre de mes automatizado",
    puntos: [
      "Alícuotas, fondo de reserva y precierre auditado antes de cerrar.",
      "Recibos en PDF enviados por correo y notificación push.",
    ],
  },
  {
    titulo: "Dinero en dos monedas",
    puntos: [
      "Cada movimiento guarda la tasa BCV de su fecha.",
      "Pagos, conciliación y cobranza, con aviso de pagos duplicados.",
      "Convenios de pago y cartas de solvencia.",
    ],
  },
  {
    titulo: "Seguridad",
    puntos: [
      "Datos aislados por condominio.",
      "JWT con roles y límite de intentos.",
      "Cifrado AES-256-GCM.",
    ],
  },
  {
    titulo: "Infraestructura",
    puntos: [
      "Docker y Coolify, con despliegue desde GitHub en unos 3 minutos.",
      "Respaldos cada 6 horas y monitoreo 24/7.",
    ],
  },
];

export default function CuotaClara() {
  return (
    <section id="cuota-clara" className="border-t bg-recibo/60">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">Cuota Clara</h2>
            <p className="mt-4 max-w-[40rem] text-lg leading-relaxed text-tinta-suave">
              Un sistema para administrar condominios en Venezuela: cierre de mes, cobranza y recibos en USD y Bs a tasa
              BCV. Lo diseñé, lo construí y lo opero en producción desde 2026, de la interfaz a la base de datos.
            </p>
          </div>
          <a
            href={contacto.cuotaClara}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 self-start font-medium text-verde underline decoration-verde/30 underline-offset-4 transition-colors duration-150 hover:decoration-verde lg:self-end"
          >
            cuotaclara.app
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-16">
          <CuadreDemo />
        </div>

        <div className="mt-24">
          <FlujoPago />
        </div>

        <div className="mt-24">
          <h3 className="text-2xl font-semibold tracking-tight">Lo que construí</h3>
          <div className="mt-8 grid gap-x-12 gap-y-10 sm:grid-cols-2">
            {construido.map((g) => (
              <div key={g.titulo}>
                <p className="font-semibold">{g.titulo}</p>
                <ul className="mt-3 space-y-2 text-tinta-suave">
                  {g.puntos.map((p) => (
                    <li key={p} className="flex gap-3">
                      <span className="mt-[0.7em] h-px w-3 shrink-0 bg-verde" aria-hidden="true" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-10 font-mono text-sm text-tinta-suave">
            React Native, Expo, Node.js, Express, Prisma, PostgreSQL, Docker, Cloudflare
          </p>
        </div>
      </div>
    </section>
  );
}
