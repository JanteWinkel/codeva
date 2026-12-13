import Encabezado from "@/components/site/encabezado";
import Inicio from "@/components/site/inicio";
import CuotaClara from "@/components/site/cuota-clara";
import Trabajos from "@/components/site/trabajos";
import Trayectoria from "@/components/site/trayectoria";
import Habilidades from "@/components/site/habilidades";
import Contacto from "@/components/site/contacto";
import Pie from "@/components/site/pie";

export default function Home() {
  return (
    <>
      <Encabezado />
      <main>
        <Inicio />
        <CuotaClara />
        <Trabajos />
        <Trayectoria />
        <Habilidades />
        <Contacto />
      </main>
      <Pie />
    </>
  );
}
