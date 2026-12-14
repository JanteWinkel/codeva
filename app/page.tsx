import Encabezado from "@/components/site/encabezado";
import Inicio from "@/components/site/inicio";
import Garaje from "@/components/site/garaje";
import Equipo from "@/components/site/equipo";
import Travesia from "@/components/site/travesia";
import Fuera from "@/components/site/fuera";
import Contacto from "@/components/site/contacto";
import Pie from "@/components/site/pie";
import { ProveedorPartida } from "@/components/site/partida";

export default function Home() {
  return (
    <ProveedorPartida>
      <Encabezado />
      <main>
        <Inicio />
        <Garaje />
        <Equipo />
        <Travesia />
        <Fuera />
        <Contacto />
      </main>
      <Pie />
    </ProveedorPartida>
  );
}
