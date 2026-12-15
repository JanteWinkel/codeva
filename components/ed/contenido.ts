// Fuente de verdad: CV de diciembre 2026 y lo que contó Jan.
// TR4 LLC terminó en octubre de 2026; allí trabajó en elPlan.
// Los cuatro proyectos usan el mismo formato: ninguno pesa más que otro.

import type { StaticImageData } from "next/image";
import capCuota from "@/public/projects/cuota-clara.png";
import capElPlan from "@/public/projects/elplan.png";
import capSochi from "@/public/projects/ecommerce-sochi.png";
import capTerrazas from "@/public/projects/portal-terrazas.png";

export const secciones = [
  { href: "#trabajo", n: "01", texto: "Trabajo" },
  { href: "#trayectoria", n: "02", texto: "Trayectoria" },
  { href: "#fuera", n: "03", texto: "Fuera del código" },
  { href: "#contacto", n: "04", texto: "Contacto" },
];

export type Proyecto = {
  nombre: string;
  rol: string;
  anios: string;
  imagen: StaticImageData;
  alt: string;
  problema: string;
  ejecucion: string;
  arquitectura: string[];
  resultado: { cifra: string; texto: string }[];
  stack: string[];
  url: string;
  dominio: string;
};

export const proyectos: Proyecto[] = [
  {
    nombre: "Cuota Clara",
    rol: "Proyecto propio",
    anios: "2026 – hoy",
    imagen: capCuota,
    alt: "Página de inicio de Cuota Clara con el panel de administración y la app del propietario",
    problema:
      "Administrar un condominio en Venezuela es llevar cuentas en dos monedas: cierre de mes, cobranza y recibos en USD y en Bs a la tasa BCV de cada día.",
    ejecucion:
      "Lo construí entero: la app instalable, la API, la base de datos, el despliegue, la seguridad y los respaldos.",
    arquitectura: [
      "App instalable (PWA) con React Native y Expo",
      "API REST en Node.js y Express, con JWT por roles",
      "PostgreSQL con Prisma: cada movimiento guarda la tasa BCV de su fecha",
      "Docker y Coolify; respaldo cada 6 horas, restauración probada en 17 s",
    ],
    resultado: [
      { cifra: "2", texto: "condominios cierran su mes con Cuota Clara" },
      { cifra: "388", texto: "inmuebles con su recibo mensual" },
      { cifra: "95.000+", texto: "movimientos en USD y Bs" },
    ],
    stack: ["React Native", "Expo", "Node.js", "Express", "Prisma", "PostgreSQL", "Docker"],
    url: "https://cuotaclara.app",
    dominio: "cuotaclara.app",
  },
  {
    nombre: "elPlan",
    rol: "En TR4 LLC",
    anios: "abr – oct 2026",
    imagen: capElPlan,
    alt: "Página de elPlan con la app mostrando comercios de Margarita",
    problema:
      "Conectar a la gente de la Isla de Margarita con sus comercios, emprendedores y servicios, en una sola app.",
    ejecucion:
      "Como desarrollador frontend del equipo, hice pantallas, componentes y nuevas funcionalidades de la app.",
    arquitectura: [
      "App móvil publicada en App Store y Google Play",
      "Trabajo por ciclos de entrega junto al equipo",
      "Revisiones de código con Git y GitHub",
    ],
    resultado: [
      { cifra: "1.000+", texto: "comercios registrados" },
      { cifra: "Miles", texto: "de usuarios en la app" },
    ],
    stack: ["App móvil", "Git / GitHub", "Code review"],
    url: "https://elplan.app",
    dominio: "elplan.app",
  },
  {
    nombre: "SochibyF&J",
    rol: "Freelance",
    anios: "2024 – 2025",
    imagen: capSochi,
    alt: "Carrito de compras de la tienda muySochi",
    problema: "Una marca de accesorios necesitaba su propia tienda en línea.",
    ejecucion:
      "La desarrollé y la mantuve. También diseñé el material digital e impreso de la marca.",
    arquitectura: [
      "Next.js para la tienda",
      "Strapi como CMS sobre PostgreSQL, para que la marca cargue sus productos",
      "Catálogo por categorías y favoritos",
      "El carrito envía el pedido armado por WhatsApp",
    ],
    resultado: [{ cifra: "En línea", texto: "tienda publicada y mantenida de 2024 a 2025" }],
    stack: ["Next.js", "Strapi", "PostgreSQL"],
    url: "https://ecommerce-sochi.vercel.app/",
    dominio: "ecommerce-sochi.vercel.app",
  },
  {
    nombre: "Terrazas de Vista Azul",
    rol: "Freelance",
    anios: "2024",
    imagen: capTerrazas,
    alt: "Portada del portal de Terrazas de Vista Azul con una foto del conjunto y las montañas de fondo",
    problema:
      "Conectar a los propietarios de un condominio con su administración en un solo sitio.",
    ejecucion:
      "Construí el portal: contactos, horarios, calendario, normativas, finanzas, informes y campañas de recaudación.",
    arquitectura: [
      "Next.js",
      "Formularios con Formspree",
      "Clima de la zona con OpenWeatherMap",
      "Campañas con el monto exacto y cómo pagarlo",
    ],
    resultado: [{ cifra: "En línea", texto: "portal del condominio publicado en 2024" }],
    stack: ["Next.js", "Formspree", "OpenWeatherMap"],
    url: "https://www.terrazasdevistaazul.com/",
    dominio: "terrazasdevistaazul.com",
  },
];

export const etapas = [
  {
    lugar: "Universidad de Margarita",
    corto: "Universidad",
    rol: "Ingeniería de Sistemas",
    fechas: "2019 – 2024",
    desde: 2019,
    hasta: 2025 as number | null,
    texto: "Ingeniería de Sistemas. Aquí empezó todo.",
  },
  {
    lugar: "Freelance",
    corto: "Freelance",
    rol: "Desarrollador web",
    fechas: "2024 – hoy",
    desde: 2024,
    hasta: null,
    texto: "La tienda en línea de SochibyF&J (2024 – 2025) y el portal del condominio Terrazas de Vista Azul (2024).",
  },
  {
    lugar: "TR4 LLC",
    corto: "TR4 LLC",
    rol: "Desarrollador frontend junior",
    fechas: "abr – oct 2026",
    desde: 2026 + 3 / 12,
    hasta: 2026 + 10 / 12,
    texto:
      "Trabajé en elPlan, una app ya lanzada con más de 1.000 comercios y miles de usuarios: pantallas, componentes y nuevas funcionalidades, con revisiones de código y entregas por ciclo.",
  },
  {
    lugar: "Cuota Clara",
    corto: "Cuota Clara",
    rol: "Fundador y desarrollador full stack",
    fechas: "2026 – hoy",
    desde: 2026,
    hasta: null,
    texto: "Creé y opero cuotaclara.app, un sistema para administrar condominios con recibos en USD y Bs.",
  },
];

export const herramientas = [
  { grupo: "Interfaz", items: ["React", "Next.js", "Tailwind CSS", "JavaScript"] },
  { grupo: "Móvil", items: ["React Native", "Expo", "PWA"] },
  { grupo: "Servidor", items: ["Node.js", "Express", "Prisma", "Strapi", "JWT"] },
  { grupo: "Datos", items: ["PostgreSQL", "MongoDB"] },
  { grupo: "Despliegue", items: ["Docker", "Coolify", "Linux", "Cloudflare", "Git / GitHub"] },
];
