"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { contacto } from "@/components/site/datos";
import EncabezadoSeccion from "./encabezado-seccion";
import Revelar from "./revelar";

type Estado = { tipo: "listo" } | { tipo: "enviando" } | { tipo: "enviado"; correo: string } | { tipo: "error" };

const asuntos = [
  { corto: "Una web", texto: "Hola Jan, necesito una web para " },
  { corto: "Una app", texto: "Hola Jan, quiero una app móvil que " },
  { corto: "Una vacante", texto: "Hola Jan, tenemos una vacante de desarrollador en " },
  { corto: "Saludar", texto: "Hola Jan, vi tu portfolio y " },
];

const canales = [
  { nombre: "WhatsApp", valor: contacto.telefono, href: contacto.whatsapp },
  { nombre: "LinkedIn", valor: "Jan Paul te Winkel", href: contacto.linkedin },
  { nombre: "GitHub", valor: "JanteWinkel", href: contacto.github },
];

export default function Contacto() {
  const [correo, setCorreo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [estado, setEstado] = useState<Estado>({ tipo: "listo" });
  const [copiado, setCopiado] = useState(false);
  const campoMensaje = useRef<HTMLTextAreaElement>(null);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(contacto.correo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      window.location.href = `mailto:${contacto.correo}`;
    }
  }

  function usarAsunto(texto: string) {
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
      const r = await fetch(contacto.formspree, { method: "POST", body: datos, headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error(String(r.status));
      setEstado({ tipo: "enviado", correo });
      setCorreo("");
      setMensaje("");
    } catch {
      setEstado({ tipo: "error" });
    }
  }

  const campo =
    "mt-2 w-full border-b border-marfil/25 bg-transparent pb-3 text-lg outline-none transition-colors duration-200 placeholder:text-suave/50 focus:border-acento";

  return (
    <section id="contacto" className="px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
      <div className="mx-auto max-w-[88rem]">
        <EncabezadoSeccion
          n="04"
          nombre="Contacto"
          titular={
            <>
              ¿Construimos <em className="italic">algo</em>?
            </>
          }
          bajada="Si tienes un proyecto o una vacante, cuéntame. Respondo por correo y por WhatsApp."
        />

        <div className="mt-16 grid gap-16 lg:mt-24 lg:grid-cols-12">
          <Revelar className="lg:col-span-7">
            <p className="dato">Correo</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href={`mailto:${contacto.correo}`}
                className="enlace break-all font-display text-[clamp(1.6rem,3.6vw,3.2rem)] leading-tight tracking-[-0.02em]"
              >
                {contacto.correo}
              </a>
              <button
                type="button"
                onClick={copiar}
                className="inline-flex items-center gap-2 rounded-full border border-marfil/20 px-4 py-2 text-sm transition-colors duration-200 hover:bg-marfil hover:text-fondo"
              >
                {copiado ? <Check className="size-4 text-acento" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
                <span aria-live="polite">{copiado ? "Copiado" : "Copiar"}</span>
              </button>
            </div>

            <ul className="mt-14 border-t border-marfil/15">
              {canales.map((c) => (
                <li key={c.nombre} className="border-b border-marfil/15">
                  <a
                    href={c.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group grid grid-cols-[5.5rem_1fr_auto] items-baseline gap-3 py-5 sm:grid-cols-[7rem_1fr_auto] sm:gap-4"
                  >
                    <span className="dato">{c.nombre}</span>
                    <span className="font-display text-xl transition-transform duration-500 sm:text-2xl ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-2">
                      {c.valor}
                    </span>
                    <ArrowUpRight
                      className="size-5 text-suave transition-[transform,color] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-acento"
                      aria-hidden="true"
                    />
                    <span className="sr-only">(abre en otra pestaña)</span>
                  </a>
                </li>
              ))}
            </ul>
          </Revelar>

          <Revelar retraso={1} className="lg:col-span-5">
            <form onSubmit={enviar}>
              <fieldset>
                <legend className="dato">Sobre qué</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {asuntos.map((a) => (
                    <button
                      key={a.corto}
                      type="button"
                      onClick={() => usarAsunto(a.texto)}
                      aria-pressed={mensaje.startsWith(a.texto)}
                      className="rounded-full border border-marfil/20 px-4 py-2 text-sm transition-colors duration-200 hover:border-marfil/60 aria-pressed:border-acento aria-pressed:text-acento"
                    >
                      {a.corto}
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="mt-10 block">
                <span className="dato">Tu correo</span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  placeholder="nombre@dominio.com"
                  className={campo}
                />
              </label>

              <label className="mt-8 block">
                <span className="dato">Mensaje</span>
                <textarea
                  ref={campoMensaje}
                  required
                  rows={4}
                  value={mensaje}
                  onChange={(e) => setMensaje(e.target.value)}
                  placeholder="Cuéntame qué tienes en mente"
                  className={`${campo} resize-none`}
                />
              </label>

              <div className="mt-10 flex flex-wrap items-center gap-5">
                <button
                  type="submit"
                  disabled={estado.tipo === "enviando"}
                  className="rounded-full bg-acento px-7 py-3.5 font-medium text-fondo transition-[transform,filter] duration-150 ease-out hover:brightness-110 active:scale-[0.97] disabled:opacity-60"
                >
                  {estado.tipo === "enviando" ? "Enviando…" : "Enviar mensaje"}
                </button>
                <p role="status" className="text-sm">
                  {estado.tipo === "enviado" && <span>Enviado. Te respondo a {estado.correo}.</span>}
                  {estado.tipo === "error" && (
                    <span className="text-acento">No se pudo enviar. Escríbeme a {contacto.correo}.</span>
                  )}
                </p>
              </div>
            </form>
          </Revelar>
        </div>
      </div>
    </section>
  );
}
