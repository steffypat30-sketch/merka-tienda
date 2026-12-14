import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { ArrowRight, Check, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCarrito } from "../lib/carrito";
import { dinero } from "../lib/formato";
import { ProductoImagen } from "./ProductoImagen";

/** Selector de cantidad. En el carrito, bajar de 1 quita el producto; con `minimoUno` se queda en 1. */
export function ControlCantidad({ cantidad, maximo, nombre, onCambiar, minimoUno = false }: { cantidad: number; maximo: number; nombre: string; onCambiar: (n: number) => void; minimoUno?: boolean }) {
  const quitaProducto = cantidad === 1 && !minimoUno;
  return (
    <div className="inline-flex items-center rounded-full border border-tinta/15 bg-white">
      <button
        type="button"
        className="grid size-9 place-items-center rounded-full hover:bg-niebla disabled:opacity-35"
        aria-label={quitaProducto ? `Quitar ${nombre} del carrito` : `Quitar una unidad de ${nombre}`}
        disabled={minimoUno && cantidad <= 1}
        onClick={() => onCambiar(cantidad - 1)}
      >
        {quitaProducto ? <Trash2 size={15} /> : <Minus size={15} />}
      </button>
      <span className="w-7 text-center text-sm font-semibold tabular-nums" aria-live="polite" aria-label={`Cantidad: ${cantidad}`}>{cantidad}</span>
      <button type="button" className="grid size-9 place-items-center rounded-full hover:bg-niebla disabled:opacity-35" aria-label={`Agregar una unidad de ${nombre}`} disabled={cantidad >= maximo} onClick={() => onCambiar(cantidad + 1)}>
        <Plus size={15} />
      </button>
    </div>
  );
}

/** Panel lateral del carrito, disponible desde cualquier página. */
export function CarritoPanel() {
  const { abierto, cerrar, lineas, total, cantidadTotal, cambiar } = useCarrito();
  const botonCerrar = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const anterior = document.activeElement as HTMLElement | null;
    botonCerrar.current?.focus();
    const alTeclear = (e: KeyboardEvent) => e.key === "Escape" && cerrar();
    document.addEventListener("keydown", alTeclear);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", alTeclear);
      document.body.style.overflow = "";
      anterior?.focus();
    };
  }, [abierto, cerrar]);

  if (!abierto) return null;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="titulo-carrito">
      <div className="absolute inset-0 animate-aparecer bg-tinta/45 backdrop-blur-[2px]" onClick={cerrar} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md animate-deslizar flex-col bg-papel shadow-2xl">
        <header className="flex items-center justify-between border-b border-linea px-6 py-5">
          <div className="flex items-center gap-3">
            <ShoppingBag className="text-vino" size={22} />
            <h2 id="titulo-carrito" className="titulo text-3xl">Tu carrito</h2>
            <span className="rounded-full bg-niebla px-2.5 py-0.5 text-xs font-semibold">{cantidadTotal}</span>
          </div>
          <button ref={botonCerrar} type="button" onClick={cerrar} className="grid size-10 place-items-center rounded-full hover:bg-niebla" aria-label="Cerrar carrito">
            <X size={20} />
          </button>
        </header>

        {lineas.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
            <ShoppingBag size={52} strokeWidth={1} className="text-vino" />
            <h3 className="titulo text-3xl">Un poco más de MERKA</h3>
            <p className="text-sm leading-relaxed text-gris">Tu carrito está vacío. Elige algo del catálogo para empezar tu pedido.</p>
            <Link to="/tienda" onClick={cerrar} className="btn btn-primario">Ver la tienda <ArrowRight /></Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-linea overflow-y-auto px-6">
              {lineas.map(({ linea, producto }) => (
                <li key={linea.clave} className="flex gap-4 py-5">
                  <Link to={`/producto/${producto.slug}`} onClick={cerrar} className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-foto">
                    <ProductoImagen producto={producto} mini />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="titulo text-xl">{producto.nombre}</h3>
                      <strong className="text-sm whitespace-nowrap">{dinero(producto.precio * linea.cantidad)}</strong>
                    </div>
                    <p className="mt-0.5 text-xs text-gris">
                      {[linea.talla && `Talla ${linea.talla}`, linea.color].filter(Boolean).join(" · ")}
                      {(linea.talla || linea.color) && " · "}{dinero(producto.precio)} c/u
                    </p>
                    <div className="mt-3">
                      <ControlCantidad cantidad={linea.cantidad} maximo={producto.stock} nombre={producto.nombre} onCambiar={(n) => cambiar(linea.clave, n)} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <footer className="border-t border-linea px-6 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-gris">Total</span>
                <strong className="titulo text-4xl">{dinero(total)}</strong>
              </div>
              <Link to="/carrito" onClick={cerrar} className="btn btn-primario mt-4 w-full py-3.5">Finalizar pedido <ArrowRight /></Link>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-gris"><Check size={14} /> Retiro sin costo en la facultad</p>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}

export function AvisoCarrito() {
  const { aviso, abrir } = useCarrito();
  if (!aviso) return null;
  return (
    <div role="status" className="fixed right-4 bottom-24 z-40 flex animate-subir items-center gap-3 rounded-2xl bg-tinta py-3 pr-3 pl-4 text-sm text-white shadow-xl md:right-6 md:bottom-[7.5rem]">
      <Check size={18} className="text-rojo" />
      <span>{aviso}</span>
      <button type="button" onClick={abrir} className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20">Ver carrito</button>
    </div>
  );
}
