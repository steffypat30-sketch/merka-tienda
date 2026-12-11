import { Link } from "react-router";
import { ArrowUpRight, Eye, Plus } from "lucide-react";
import type { Producto } from "../data/productos";
import { categoriaDe } from "../data/productos";
import { dinero } from "../lib/formato";
import { useCarrito } from "../lib/carrito";
import { ProductoImagen } from "./ProductoImagen";

export const necesitaOpciones = (p: Producto) => (p.tallas?.length ?? 0) > 1 || p.colores.length > 1;
export const pocasUnidades = (p: Producto) => p.stock <= 15;

type Props = {
  producto: Producto;
  indice?: number;
  /** Nombre de View Transition para animar la tarjeta al filtrar la tienda. */
  transicion?: boolean;
  className?: string;
  style?: React.CSSProperties;
};

export function ProductoCard({ producto, indice, transicion, className = "", style }: Props) {
  const { agregar } = useCarrito();
  const url = `/producto/${producto.slug}`;
  const opciones = necesitaOpciones(producto);

  return (
    <article
      className={`group flex flex-col ${className}`}
      style={{ ...style, ...(transicion ? { viewTransitionName: `producto-${producto.sku}` } : null) }}
    >
      <Link
        to={url}
        className="brillo relative block aspect-4/5 overflow-hidden rounded-2xl bg-foto shadow-[0_1px_0_rgba(0,0,0,0.04)] transition-[translate,box-shadow] duration-500 ease-out group-hover:-translate-y-1.5 group-hover:shadow-[0_28px_50px_-24px_rgba(80,10,30,0.45)]"
        aria-label={`Ver ${producto.nombre}`}
      >
        <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.07]">
          <ProductoImagen producto={producto} />
        </div>
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {producto.destacado && <span className="rounded-full bg-vino px-2.5 py-1 text-[10px] font-bold tracking-wider text-white uppercase">Favorito</span>}
          {pocasUnidades(producto) && <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold tracking-wider text-rojo uppercase">Últimas {producto.stock}</span>}
        </div>
        {indice !== undefined && (
          <span className="titulo absolute top-2 right-3 text-2xl text-tinta/25">{String(indice + 1).padStart(2, "0")}</span>
        )}
        {/* Al pasar el mouse: degradado y botón que sube */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-tinta/45 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <span className="absolute inset-x-3 bottom-3 flex translate-y-4 items-center justify-between rounded-full bg-white/95 py-2 pr-2 pl-4 text-sm font-semibold opacity-0 shadow-lg backdrop-blur transition-all duration-500 ease-out group-hover:translate-y-0 group-hover:opacity-100">
          <span className="flex items-center gap-2"><Eye size={15} className="text-vino" /> Ver detalles</span>
          <span className="grid size-7 place-items-center rounded-full bg-vino text-white"><ArrowUpRight size={14} /></span>
        </span>
      </Link>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-gris uppercase">{categoriaDe(producto.categoria).nombre}</p>
          <h3 className="titulo mt-1 text-2xl md:text-[1.7rem]">
            <Link to={url} className="bg-linear-to-r from-vino to-vino bg-[length:0%_2px] bg-left-bottom bg-no-repeat transition-[background-size,color] duration-500 hover:bg-[length:100%_2px] hover:text-vino">{producto.nombre}</Link>
          </h3>
        </div>
        <strong className="pt-5 text-lg whitespace-nowrap">{dinero(producto.precio)}</strong>
      </div>

      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-gris">{producto.descripcionCorta}</p>

      <div className="mt-3 flex items-center gap-3 text-xs text-gris">
        <span className="flex -space-x-1 transition-all duration-300 group-hover:space-x-0.5" aria-label={`Colores: ${producto.colores.map((c) => c.nombre).join(", ")}`}>
          {producto.colores.map((c) => (
            <span key={c.nombre} title={c.nombre} className="size-4 rounded-full border-2 border-white ring-1 ring-tinta/15 transition-transform duration-300" style={{ background: c.hex }} />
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
            className="btn btn-primario w-full hover:shadow-[0_12px_24px_-12px_rgba(107,18,41,0.8)]"
            onClick={() => agregar(producto, { talla: producto.tallas?.[0], color: producto.colores[0]?.nombre })}
          >
            Agregar al carrito <Plus />
          </button>
        )}
      </div>
    </article>
  );
}
