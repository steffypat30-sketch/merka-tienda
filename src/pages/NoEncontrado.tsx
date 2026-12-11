import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { usePagina } from "../lib/seo";

export default function NoEncontrado() {
  usePagina("Página no encontrada");
  return (
    <div className="contenedor max-w-2xl py-24 text-center">
      <p className="titulo text-[9rem] leading-none text-vino">404</p>
      <h1 className="titulo mt-4 text-4xl">Esta página no existe</h1>
      <p className="mt-3 text-gris">Puede que el enlace esté mal escrito o que el producto ya no esté disponible.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/tienda" className="btn btn-primario">Ir a la tienda <ArrowRight /></Link>
        <Link to="/" className="btn btn-contorno">Volver al inicio</Link>
      </div>
    </div>
  );
}
