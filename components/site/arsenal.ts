// Las herramientas del menú de compra. Los precios son inventados; las herramientas, no.

export const PRESUPUESTO = 16000;

export type Item = { nombre: string; precio: number; nota?: string };
export type Categoria = { nombre: string; items: Item[] };

export const categorias: Categoria[] = [
  {
    nombre: "Frontend",
    items: [
      { nombre: "React", precio: 2500, nota: "Mi AWP" },
      { nombre: "Next.js", precio: 2000 },
      { nombre: "Tailwind CSS", precio: 500 },
      { nombre: "JavaScript", precio: 1000 },
    ],
  },
  {
    nombre: "Móvil",
    items: [
      { nombre: "React Native", precio: 3000 },
      { nombre: "Expo", precio: 1000 },
      { nombre: "PWA", precio: 700 },
    ],
  },
  {
    nombre: "Backend",
    items: [
      { nombre: "Node.js", precio: 2000 },
      { nombre: "Express", precio: 800 },
      { nombre: "Prisma", precio: 1200 },
      { nombre: "Strapi", precio: 1000 },
      { nombre: "JWT", precio: 400 },
    ],
  },
  {
    nombre: "Datos",
    items: [
      { nombre: "PostgreSQL", precio: 1800 },
      { nombre: "MongoDB", precio: 1200 },
    ],
  },
  {
    nombre: "Despliegue",
    items: [
      { nombre: "Docker", precio: 1500 },
      { nombre: "Coolify", precio: 600 },
      { nombre: "Linux", precio: 600 },
      { nombre: "Cloudflare", precio: 500 },
      { nombre: "Git / GitHub", precio: 300 },
    ],
  },
  {
    nombre: "Utilidades",
    items: [
      { nombre: "Web Push", precio: 400 },
      { nombre: "Resend / SMTP", precio: 300 },
      { nombre: "PDF con Chrome headless", precio: 600 },
    ],
  },
];

export const precioDe = new Map(categorias.flatMap((c) => c.items.map((i) => [i.nombre, i.precio] as const)));

export const loDeSiempre = [
  "React",
  "React Native",
  "Expo",
  "Node.js",
  "Express",
  "Prisma",
  "PostgreSQL",
  "Docker",
  "Git / GitHub",
];

export const dinero = (n: number) => `$${n.toLocaleString("es-VE")}`;

/** Qué se puede construir con lo comprado. */
export function quePuedoArmar(c: Set<string>) {
  const tiene = (...xs: string[]) => xs.some((x) => c.has(x));
  const back = tiene("Node.js", "Strapi");
  const datos = tiene("PostgreSQL", "MongoDB");
  const resultado: string[] = [];

  if (tiene("React Native", "Expo") && back && datos) resultado.push("Una app móvil con su propia API y base de datos");
  else if (tiene("React Native", "Expo")) resultado.push("Una app móvil");
  if (tiene("React", "Next.js") && back && datos) resultado.push("Una web completa, con su API y su base de datos");
  else if (tiene("React", "Next.js")) resultado.push("Una web rápida, solo frontend");
  else if (back && datos) resultado.push("Una API con su base de datos");
  if (tiene("Docker", "Coolify")) resultado.push("Desplegada en servidor propio");
  if (tiene("Web Push", "Resend / SMTP")) resultado.push("Que avisa a sus usuarios");
  if (c.has("PDF con Chrome headless")) resultado.push("Que genera documentos en PDF");
  return resultado;
}
