import Cabecera from "@/components/ed/cabecera";
import Portada from "@/components/ed/portada";
import Trabajo from "@/components/ed/trabajo";
import Trayectoria from "@/components/ed/trayectoria";
import Fuera from "@/components/ed/fuera";
import Contacto from "@/components/ed/contacto";
import Pie from "@/components/ed/pie";

export default function Home() {
  return (
    <>
      <Cabecera />
      <main>
        <Portada />
        <Trabajo />
        <Trayectoria />
        <Fuera />
        <Contacto />
      </main>
      <Pie />
    </>
  );
}
