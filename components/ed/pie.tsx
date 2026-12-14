export default function Pie() {
  return (
    <footer className="overflow-hidden border-t border-marfil/15 px-5 pt-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[88rem]">
        <div className="dato flex flex-wrap items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} Jan te Winkel</p>
          <p className="hidden md:block">Fraunces · Hanken Grotesk · JetBrains Mono · hecho con Next.js</p>
          <a href="#inicio" className="enlace text-marfil">
            Volver arriba ↑
          </a>
        </div>
        {/* Firma: el nombre a todo lo ancho, cortado por el borde */}
        <p
          className="titular mt-10 translate-y-[18%] select-none whitespace-nowrap text-center text-[17.5vw] italic text-marfil/[0.08] lg:text-[16vw]"
          aria-hidden="true"
        >
          Jan te Winkel
        </p>
      </div>
    </footer>
  );
}
