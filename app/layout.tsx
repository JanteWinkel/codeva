import type { Metadata } from "next";
import { Fraunces, Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// Títulos: serif variable con carácter (los ejes se animan en el titular del inicio)
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["SOFT", "WONK", "opsz"],
});

// Texto: grotesca limpia
const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
});

// Datos: fechas, índices, cifras
const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "Jan te Winkel, desarrollador full stack",
  description:
    "Desarrollador full stack desde la Isla de Margarita. Apps web y móviles de punta a punta: interfaz, API, base de datos y despliegue.",
  openGraph: {
    title: "Jan te Winkel, desarrollador full stack",
    description: "Apps web y móviles de punta a punta, desde la Isla de Margarita.",
    locale: "es_VE",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${fraunces.variable} ${hanken.variable} ${mono.variable}`}>{children}</body>
    </html>
  );
}
