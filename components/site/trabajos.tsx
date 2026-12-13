import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import capturaSochi from "@/public/projects/ecommerce-sochi.png";
import capturaTerrazas from "@/public/projects/portal-terrazas.png";

const trabajos = [
  {
    nombre: "Tienda en línea de SochibyF&J",
    anios: "2024 – 2025",
    texto:
      "Tienda de accesorios con catálogo por categorías, favoritos y un carrito que envía el pedido por WhatsApp para cerrar la venta. La desarrollé, la mantuve y también diseñé el material digital e impreso de la marca.",
    stack: "Next.js, Strapi, PostgreSQL",
    url: "https://ecommerce-sochi.vercel.app/",
    dominio: "ecommerce-sochi.vercel.app",
    imagen: capturaSochi,
    alt: "Carrito de compras de la tienda muySochi con dos accesorios y el total del pedido",
  },
  {
    nombre: "Portal del condominio Terrazas de Vista Azul",
    anios: "2024",
    texto:
      "Conecta a los propietarios con la administración: contactos, horarios, calendario, normativas, finanzas e informes, además de campañas de recaudación con el monto exacto y cómo pagarlo.",
    stack: "Next.js, Formspree, OpenWeatherMap",
    url: "https://www.terrazasdevistaazul.com/",
    dominio: "terrazasdevistaazul.com",
    imagen: capturaTerrazas,
    alt: "Inicio del portal de Terrazas de Vista Azul con una campaña de recaudación para perforar un pozo",
  },
];

export default function Trabajos() {
  return (
    <section id="trabajos" className="border-t">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
        <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">Otros trabajos</h2>
        <p className="mt-4 max-w-[40rem] text-lg text-tinta-suave">Proyectos freelance que siguen publicados.</p>

        <ul className="mt-14 space-y-16">
          {trabajos.map((t) => (
            <li key={t.nombre} className="grid gap-6 md:grid-cols-[1.1fr_0.9fr] md:gap-10">
              <a
                href={t.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block overflow-hidden rounded-md border bg-recibo"
                tabIndex={-1}
                aria-hidden="true"
              >
                <Image
                  src={t.imagen}
                  alt=""
                  sizes="(min-width: 768px) 560px, 100vw"
                  className="aspect-[12/5] w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                  placeholder="blur"
                />
              </a>
              <div className="flex flex-col">
                <p className="font-mono text-sm text-tinta-suave">{t.anios}</p>
                <h3 className="mt-1 text-2xl font-semibold tracking-tight">{t.nombre}</h3>
                <p className="mt-3 text-tinta-suave">{t.texto}</p>
                <p className="mt-4 font-mono text-sm">{t.stack}</p>
                <a
                  href={t.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-1 self-start font-medium text-verde underline decoration-verde/30 underline-offset-4 transition-colors duration-150 hover:decoration-verde"
                >
                  {t.dominio}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                  <span className="sr-only">(abre en otra pestaña; {t.alt})</span>
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
