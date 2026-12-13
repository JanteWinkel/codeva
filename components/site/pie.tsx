export default function Pie() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-tinta-suave sm:px-8">
        <p>© {new Date().getFullYear()} Jan te Winkel</p>
        <a href="#inicio" className="hover:text-tinta">
          Volver arriba
        </a>
      </div>
    </footer>
  );
}
