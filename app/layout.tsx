import type { Metadata } from "next";
import { Barlow, Big_Shoulders_Display, Chakra_Petch } from "next/font/google";
import "./globals.css";

const shoulders = Big_Shoulders_Display({
  variable: "--font-shoulders",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

// Letra de HUD: marcadores, teclas, dinero y tiempos
const hud = Chakra_Petch({
  variable: "--font-hud",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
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
      <body className={`${shoulders.variable} ${barlow.variable} ${hud.variable}`}>{children}</body>
    </html>
  );
}
