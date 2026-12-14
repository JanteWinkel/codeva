"use client";

import { useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { contacto } from "./datos";

type Estado = { tipo: "listo" } | { tipo: "enviando" } | { tipo: "enviado"; correo: string } | { tipo: "error" };

const radio = [
  { comando: "Necesito una web", texto: "Hola Jan, necesito una web para " },
  { comando: "Necesito una app", texto: "Hola Jan, quiero una app móvil que " },
  { comando: "Tengo una vacante", texto: "Hola Jan, tenemos una vacante de desarrollador en " },
  { comando: "Solo paso a saludar", texto: "Hola Jan, vi tu portfolio y " },
];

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
      className="chaflan-sm inline-flex items-center gap-1.5 bg-white/[0.05] px-2.5 py-1 font-hud text-sm font-semibold text-texto-suave transition-colors duration-150 hover:bg-white/10 hover:text-texto"
    >
      {copiado ? <Check className="size-4 text-amarillo" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
      <span aria-live="polite">{copiado ? "Copiado" : "Copiar"}</span>
    </button>
  );
}

export default function Contacto() {
  const [correo, setCorreo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [estado, setEstado] = useState<Estado>({ tipo: "listo" });
  const campoMensaje = useRef<HTMLTextAreaElement>(null);

  function usarComando(texto: string) {
    setMensaje(texto);
    requestAnimationFrame(() => {
      const t = campoMensaje.current!;
      t.focus();
      t.setSelectionRange(texto.length, texto.length);
    });
  }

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
    "chaflan-sm mt-1.5 w-full bg-black/40 px-3 py-2.5 font-sans text-base font-normal normal-case tracking-normal text-texto shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)] outline-none transition-shadow duration-150 placeholder:text-texto-suave/60 focus:shadow-[inset_0_0_0_2px_rgb(var(--amarillo))]";

  const directos = [
    { nombre: "WhatsApp", valor: contacto.telefono, href: contacto.whatsapp },
    { nombre: "LinkedIn", valor: "Jan Paul te Winkel", href: contacto.linkedin },
    { nombre: "GitHub", valor: "JanteWinkel", href: contacto.github },
  ];

  return (
    <section id="contacto" className="border-t">
      <div className="mx-auto grid max-w-6xl gap-14 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:py-28">
        <div>
          <h2 className="titulo text-6xl sm:text-7xl">Escríbeme</h2>
          <p className="mt-4 max-w-[30rem] text-lg text-texto-suave">
            Si tienes un proyecto o una vacante, cuéntame. Respondo por correo y por WhatsApp.
          </p>

          <dl className="mt-10 divide-y divide-white/10 border-y border-white/10">
            <div className="flex flex-wrap items-center gap-2 py-4">
              <dt className="w-24 font-hud text-xs font-semibold uppercase tracking-[0.15em] text-texto-suave">Correo</dt>
              <dd className="flex flex-1 flex-wrap items-center justify-between gap-2">
                <a href={`mailto:${contacto.correo}`} className="font-semibold underline decoration-linea underline-offset-4 hover:decoration-amarillo">
                  {contacto.correo}
                </a>
                <CopiarCorreo />
              </dd>
            </div>
            {directos.map((d) => (
              <div key={d.nombre} className="flex flex-wrap items-center gap-2 py-4">
                <dt className="w-24 font-hud text-xs font-semibold uppercase tracking-[0.15em] text-texto-suave">{d.nombre}</dt>
                <dd>
                  <a
                    href={d.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold underline decoration-linea underline-offset-4 hover:decoration-amarillo"
                  >
                    {d.valor}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <form onSubmit={enviar} className="hud chaflan self-start p-6 sm:p-8">
          <fieldset
            onKeyDown={(e) => {
              const n = Number(e.key);
              if (Number.isInteger(n) && n >= 1 && n <= radio.length) {
                e.preventDefault();
                usarComando(radio[n - 1].texto);
              }
            }}
          >
            <legend className="font-hud text-xs font-semibold uppercase tracking-[0.18em] text-texto-suave">Radio · comandos rápidos</legend>
            <ul className="mt-3 border-l-2 border-amarillo/70 bg-black/30 py-1.5">
              {radio.map((r, i) => (
                <li key={r.comando}>
                  <button
                    type="button"
                    onClick={() => usarComando(r.texto)}
                    className="flex w-full items-center gap-3 px-3 py-2 text-left font-hud font-semibold transition-colors duration-100 hover:bg-amarillo/10 hover:text-amarillo"
                  >
                    <span className="tecla text-amarillo">{i + 1}</span>
                    {r.comando}
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm text-texto-suave">Elige un comando y completa el mensaje.</p>
          </fieldset>

          <label className="mt-6 block font-hud text-xs font-semibold uppercase tracking-[0.15em] text-texto-suave">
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

          <label className="mt-4 block font-hud text-xs font-semibold uppercase tracking-[0.15em] text-texto-suave">
            Mensaje
            <textarea
              ref={campoMensaje}
              required
              rows={5}
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              className={`${campo} resize-y`}
            />
          </label>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={estado.tipo === "enviando"}
              className="chaflan-sm bg-rojo px-6 py-3 font-hud font-bold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.2)] transition-[transform,filter] duration-150 ease-out hover:brightness-110 active:scale-[0.97] disabled:opacity-60"
            >
              {estado.tipo === "enviando" ? "Enviando…" : "Enviar mensaje"}
            </button>

            <p role="status" className="text-sm">
              {estado.tipo === "enviado" && (
                <span className="text-amarillo">Mensaje enviado. Te respondo a {estado.correo}.</span>
              )}
              {estado.tipo === "error" && (
                <span className="text-rojo">No se pudo enviar. Revisa tu conexión o escríbeme a {contacto.correo}.</span>
              )}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
