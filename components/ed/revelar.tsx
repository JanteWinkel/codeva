"use client";

import { useEffect, useRef } from "react";

/** Aparece al entrar en pantalla, una sola vez. `retraso` escalona hermanos (×80 ms). */
export default function Revelar({
  children,
  retraso = 0,
  como: Etiqueta = "div",
  className,
}: {
  children: React.ReactNode;
  retraso?: number;
  como?: "div" | "li" | "section" | "article";
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.revelar = "si";
          obs.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <Etiqueta
      // @ts-expect-error: la ref sirve para cualquiera de las etiquetas permitidas
      ref={ref}
      data-revelar="no"
      style={{ "--retraso": retraso } as React.CSSProperties}
      className={className}
    >
      {children}
    </Etiqueta>
  );
}
