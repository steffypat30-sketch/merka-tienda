import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Hand, MousePointer2, RotateCcw } from "lucide-react";
import { productosDe, type Categoria } from "../data/productos";
import { iconoDe } from "./Iconos";
import { dinero } from "../lib/formato";

/**
 * Tarjeta de sección que gira al pasar el mouse (en celular, al tocarla)
 * y muestra por detrás los productos de esa sección.
 */
export function TarjetaSeccion({ categoria, destacada = false }: { categoria: Categoria; destacada?: boolean }) {
  const [girada, setGirada] = useState(false);
  const Icono = iconoDe(categoria.icono);
  const items = productosDe(categoria.slug);
  const muestra = items.slice(0, 4);
  const url = `/tienda?categoria=${categoria.slug}`;

  return (
    <div className="giro h-[25rem]" data-girada={girada ? "" : undefined}>
      <div className="giro-interior">
        {/* FRENTE */}
        <div className={`giro-cara giro-frente flex flex-col justify-between overflow-hidden rounded-3xl p-6 ${destacada ? "bg-vino text-white" : "bg-niebla"}`}>
          <span className={`titulo pointer-events-none absolute -right-3 -bottom-6 text-[8rem] leading-none select-none ${destacada ? "text-white/[0.07]" : "text-tinta/[0.04]"}`} aria-hidden="true">
            {String(items.length).padStart(2, "0")}
          </span>
          <div className="flex items-start justify-between">
            <span className={`grid size-14 place-items-center rounded-2xl ${destacada ? "bg-white/12" : "bg-white shadow-sm"}`}>
              <Icono size={26} strokeWidth={1.6} className={destacada ? "text-white" : "text-vino"} />
            </span>
            <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase ${destacada ? "bg-white/12 text-white/80" : "bg-white text-gris"}`}>
              <MousePointer2 size={11} className="solo-raton" /><Hand size={11} className="solo-tactil" />
              <span className="solo-raton">Pasa el mouse</span><span className="solo-tactil">Toca</span>
            </span>
          </div>
          <div className="relative">
            <h3 className="titulo text-4xl">{categoria.nombre}</h3>
            <p className={`mt-1 text-sm font-semibold ${destacada ? "text-white/70" : "text-vino"}`}>{items.length} productos</p>
            <p className={`mt-3 text-sm leading-relaxed ${destacada ? "text-white/80" : "text-tinta/70"}`}>{categoria.descripcion}</p>
          </div>
          {/* En celular, tocar la tarjeta la gira. Con teclado, el foco también la gira. */}
          <button type="button" className="absolute inset-0 rounded-3xl" aria-label={`Ver productos de ${categoria.nombre}`} onClick={() => setGirada(true)} />
        </div>

        {/* DORSO */}
        <div className="giro-cara giro-dorso flex flex-col overflow-hidden rounded-3xl bg-linear-to-br from-vino-oscuro via-vino to-[oklch(0.45_0.17_22)] p-4 text-white shadow-[0_30px_60px_-30px_rgba(80,10,30,0.8)]">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Icono size={18} className="text-white/80" />
              <span className="titulo text-2xl">{categoria.nombre}</span>
            </div>
            <button type="button" onClick={() => setGirada(false)} className="solo-tactil grid size-8 place-items-center rounded-full bg-white/15" aria-label="Volver al frente">
              <RotateCcw size={14} />
            </button>
          </div>
          <ul className={`mt-3 grid min-h-0 flex-1 gap-2 ${muestra.length >= 4 ? "grid-cols-2 grid-rows-2" : muestra.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
            {muestra.map((p) => (
              <li key={p.sku} className="min-h-0">
                <Link to={`/producto/${p.slug}`} className="group/prod relative flex h-full flex-col overflow-hidden rounded-2xl bg-foto">
                  {p.imagen && <img src={p.imagen} alt="" loading="lazy" className="min-h-0 w-full flex-1 object-cover transition-transform duration-500 group-hover/prod:scale-110" />}
                  <span className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between gap-1 rounded-xl bg-white/95 px-2 py-1 text-tinta shadow">
                    <span className="truncate text-[11px] font-semibold">{p.nombre}</span>
                    <span className="shrink-0 text-[11px] font-bold text-vino">{dinero(p.precio)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link to={url} className="mt-3 flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-sm font-bold text-vino transition-colors hover:bg-niebla">
            Ver {items.length > muestra.length ? `los ${items.length}` : "la sección"}
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
