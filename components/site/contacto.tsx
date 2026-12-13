"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { contacto } from "./datos";

type Estado = { tipo: "listo" } | { tipo: "enviando" } | { tipo: "enviado"; correo: string } | { tipo: "error" };

function CopiarCorreo() {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(contacto.correo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      window.location.href = `mailto:${contacto.correo}`;
    }
  }

  return (
    <button
      type="button"
      onClick={copiar}
      className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-tinta-suave transition-colors duration-150 hover:bg-tinta/5 hover:text-tinta"
    >
      {copiado ? <Check className="size-4 text-verde" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
      <span aria-live="polite">{copiado ? "Copiado" : "Copiar"}</span>
    </button>
  );
}

export default function Contacto() {
  const [correo, setCorreo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [estado, setEstado] = useState<Estado>({ tipo: "listo" });

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEstado({ tipo: "enviando" });

    const datos = new FormData();
    datos.append("email", correo);
    datos.append("message", mensaje);
    datos.append("_subject", "Mensaje desde el portfolio");

    try {
      const r = await fetch(contacto.formspree, {
        method: "POST",
        body: datos,
        headers: { Accept: "application/json" },
      });
      if (!r.ok) throw new Error(String(r.status));
      setEstado({ tipo: "enviado", correo });
      setCorreo("");
      setMensaje("");
    } catch {
      setEstado({ tipo: "error" });
    }
  }

  const campo =
    "mt-1.5 w-full rounded-md border border-linea bg-recibo px-3 py-2.5 outline-none transition-colors duration-150 focus:border-verde";

  const directos = [
    { nombre: "WhatsApp", valor: contacto.telefono, href: contacto.whatsapp },
    { nombre: "LinkedIn", valor: "Jan Paul te Winkel", href: contacto.linkedin },
    { nombre: "GitHub", valor: "JanteWinkel", href: contacto.github },
  ];

  return (
    <section id="contacto" className="border-t bg-recibo/60">
      <div className="mx-auto grid max-w-6xl gap-14 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:py-28">
        <div>
          <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">Escríbeme</h2>
          <p className="mt-4 max-w-[30rem] text-lg text-tinta-suave">
            Si tienes un proyecto o una vacante, cuéntame. Respondo por correo y por WhatsApp.
          </p>

          <dl className="mt-10 divide-y border-y">
            <div className="flex flex-wrap items-center justify-between gap-2 py-4">
              <dt className="w-24 text-sm text-tinta-suave">Correo</dt>
              <dd className="flex flex-1 flex-wrap items-center justify-between gap-2">
                <a href={`mailto:${contacto.correo}`} className="font-medium underline decoration-linea underline-offset-4 hover:decoration-tinta">
                  {contacto.correo}
                </a>
                <CopiarCorreo />
              </dd>
            </div>
            {directos.map((d) => (
              <div key={d.nombre} className="flex flex-wrap items-center gap-2 py-4">
                <dt className="w-24 text-sm text-tinta-suave">{d.nombre}</dt>
                <dd>
                  <a
                    href={d.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium underline decoration-linea underline-offset-4 hover:decoration-tinta"
                  >
                    {d.valor}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <form onSubmit={enviar} className="self-start rounded-md border bg-recibo p-6 sm:p-8">
          <p className="text-lg font-semibold">Mándame un mensaje</p>

          <label className="mt-6 block text-sm font-medium">
            Tu correo
            <input
              type="email"
              required
              autoComplete="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              className={campo}
            />
          </label>

          <label className="mt-4 block text-sm font-medium">
            Mensaje
            <textarea
              required
              rows={5}
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              className={`${campo} resize-y`}
              placeholder="Qué quieres construir, o el puesto que buscas cubrir"
            />
          </label>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={estado.tipo === "enviando"}
              className="rounded-md bg-tinta px-5 py-3 font-medium text-papel transition-transform duration-150 ease-out active:scale-[0.97] disabled:opacity-60"
            >
              {estado.tipo === "enviando" ? "Enviando…" : "Enviar mensaje"}
            </button>

            <p role="status" className="text-sm">
              {estado.tipo === "enviado" && (
                <span className="text-verde">Mensaje enviado. Te respondo a {estado.correo}.</span>
              )}
              {estado.tipo === "error" && (
                <span className="text-alerta">
                  No se pudo enviar. Revisa tu conexión o escríbeme a {contacto.correo}.
                </span>
              )}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
