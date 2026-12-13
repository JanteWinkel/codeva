"use client";

import { useRef, useState } from "react";

const pasos = [
  {
    corto: "Reporta",
    titulo: "El propietario reporta su pago",
    texto:
      "Desde la app instalable (PWA), hecha con React Native y Expo. Funciona en el teléfono sin pasar por una tienda de apps.",
    stack: ["React Native", "Expo", "PWA"],
  },
  {
    corto: "Valida",
    titulo: "La API lo recibe y lo valida",
    texto: "Una API REST con Node.js y Express. JWT con roles y límite de intentos para que nadie haga más de lo que le toca.",
    stack: ["Node.js", "Express", "JWT"],
  },
  {
    corto: "Concilia",
    titulo: "Se concilia con la cuenta",
    texto:
      "El sistema avisa si un pago parece duplicado y lleva los convenios de pago. Con la cuenta al día, emite la carta de solvencia.",
    stack: ["Conciliación", "Cobranza"],
  },
  {
    corto: "Guarda",
    titulo: "Se guarda en dos monedas",
    texto:
      "PostgreSQL con Prisma, 49 tablas. Cada movimiento guarda la tasa BCV de su fecha y los datos de cada condominio quedan aislados. Cifrado AES-256-GCM.",
    stack: ["PostgreSQL", "Prisma"],
  },
  {
    corto: "Notifica",
    titulo: "Sale el recibo",
    texto: "El recibo se genera en PDF con Chrome headless y llega por correo y como notificación push.",
    stack: ["PDF", "Resend / SMTP", "Web Push"],
  },
  {
    corto: "Respalda",
    titulo: "Queda respaldado",
    texto:
      "Respaldo cada 6 horas y restauración probada en 17 segundos. Todo corre en Docker con Coolify, sobre Hetzner y Cloudflare, con monitoreo 24/7.",
    stack: ["Docker", "Coolify", "Cloudflare", "Hetzner"],
  },
];

export default function FlujoPago() {
  const [actual, setActual] = useState(0);
  const botones = useRef<(HTMLButtonElement | null)[]>([]);

  function mover(i: number) {
    const siguiente = (i + pasos.length) % pasos.length;
    setActual(siguiente);
    botones.current[siguiente]?.focus();
  }

  const paso = pasos[actual];

  return (
    <div>
      <h3 className="text-2xl font-semibold tracking-tight">Cómo viaja un pago</h3>
      <p className="mt-3 max-w-prose text-tinta-suave">
        De que el propietario paga hasta que su recibo queda respaldado. Elige un paso para ver qué pasa y con qué está
        hecho.
      </p>

      <div className="mt-8 overflow-x-auto pb-2">
        <div className="relative min-w-[40rem]">
          {/* Recorrido y moneda que avanza hasta el paso elegido */}
          <div className="absolute left-[8.33%] right-[8.33%] top-5 h-px bg-linea" aria-hidden="true" />
          <div
            className="absolute left-[8.33%] top-5 h-px bg-verde transition-[width] duration-300 ease-out"
            style={{ width: `${(actual / (pasos.length - 1)) * 83.33}%` }}
            aria-hidden="true"
          />

          <div role="tablist" aria-label="Pasos de un pago" className="relative grid grid-cols-6">
            {pasos.map((p, i) => {
              const elegido = i === actual;
              const hecho = i < actual;
              return (
                <button
                  key={p.corto}
                  ref={(el) => {
                    botones.current[i] = el;
                  }}
                  role="tab"
                  id={`paso-${i}`}
                  aria-selected={elegido}
                  aria-controls="paso-panel"
                  tabIndex={elegido ? 0 : -1}
                  onClick={() => setActual(i)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight") mover(i + 1);
                    if (e.key === "ArrowLeft") mover(i - 1);
                  }}
                  className="group flex flex-col items-center gap-2.5 rounded-md pb-1"
                >
                  <span
                    className={`grid size-10 place-items-center rounded-full border font-mono text-sm transition-colors duration-200 ${
                      elegido
                        ? "border-verde bg-verde text-papel"
                        : hecho
                          ? "border-verde bg-papel text-verde"
                          : "border-linea bg-papel text-tinta-suave group-hover:border-tinta/40"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className={`text-sm ${elegido ? "font-semibold" : "text-tinta-suave"}`}>{p.corto}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div
        id="paso-panel"
        role="tabpanel"
        aria-labelledby={`paso-${actual}`}
        className="mt-6 grid gap-4 border-l-2 border-verde py-1 pl-5 sm:grid-cols-[1fr_auto] sm:items-start"
      >
        <div key={actual} className="animate-in fade-in duration-200">
          <p className="font-semibold">{paso.titulo}</p>
          <p className="mt-1.5 max-w-prose text-tinta-suave">{paso.texto}</p>
        </div>
        <ul className="flex flex-wrap gap-1.5 sm:max-w-[16rem] sm:justify-end">
          {paso.stack.map((s) => (
            <li key={s} className="rounded-sm bg-tinta/5 px-2 py-1 font-mono text-xs">
              {s}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
