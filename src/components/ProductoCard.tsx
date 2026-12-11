import { Link } from "react-router";
import { ArrowUpRight, Plus } from "lucide-react";
import type { Producto } from "../data/productos";
import { categoriaDe } from "../data/productos";
import { dinero } from "../lib/formato";
import { useCarrito } from "../lib/carrito";
import { ProductoImagen } from "./ProductoImagen";

export const necesitaOpciones = (p: Producto) => (p.tallas?.length ?? 0) > 1 || p.colores.length > 1;
export const pocasUnidades = (p: Producto) => p.stock <= 15;

export function ProductoCard({ producto, indice }: { producto: Producto; indice?: number }) {
  const { agregar } = useCarrito();
  const url = `/producto/${producto.slug}`;
  const opciones = necesitaOpciones(producto);

  return (
    <article className="group flex flex-col">
      <Link to={url} className="relative block aspect-4/5 overflow-hidden rounded-2xl bg-foto" aria-label={`Ver ${producto.nombre}`}>
        <div className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]">
          <ProductoImagen producto={producto} />
        </div>
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {producto.destacado && <span className="rounded-full bg-vino px-2.5 py-1 text-[10px] font-bold tracking-wider text-white uppercase">Favorito</span>}
          {pocasUnidades(producto) && <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold tracking-wider text-rojo uppercase">Últimas {producto.stock}</span>}
        </div>
        {indice !== undefined && (
          <span className="titulo absolute top-2 right-3 text-2xl text-tinta/25">{String(indice + 1).padStart(2, "0")}</span>
        )}
      </Link>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-gris uppercase">{categoriaDe(producto.categoria).nombre}</p>
          <h3 className="titulo mt-1 text-2xl md:text-[1.7rem]">
            <Link to={url} className="hover:text-vino">{producto.nombre}</Link>
          </h3>
        </div>
        <strong className="pt-5 text-lg whitespace-nowrap">{dinero(producto.precio)}</strong>
      </div>

      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-gris">{producto.descripcionCorta}</p>

      <div className="mt-3 flex items-center gap-3 text-xs text-gris">
        <span className="flex -space-x-1" aria-label={`Colores: ${producto.colores.map((c) => c.nombre).join(", ")}`}>
          {producto.colores.map((c) => (
            <span key={c.nombre} title={c.nombre} className="size-4 rounded-full border-2 border-white ring-1 ring-tinta/15" style={{ background: c.hex }} />
          ))}
        </span>
        {producto.tallas && <span>Tallas: {producto.tallas.join(" · ")}</span>}
      </div>

      <div className="mt-auto pt-4">
        {opciones ? (
          <Link to={url} className="btn btn-contorno w-full">Elegir {producto.tallas && producto.tallas.length > 1 ? "talla" : "color"} <ArrowUpRight /></Link>
        ) : (
          <button
            type="button"
            className="btn btn-primario w-full"
            onClick={() => agregar(producto, { talla: producto.tallas?.[0], color: producto.colores[0]?.nombre })}
          >
            Agregar al carrito <Plus />
          </button>
        )}
      </div>
    </article>
  );
}
