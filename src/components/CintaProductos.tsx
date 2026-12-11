import { Link } from "react-router";
import { productos } from "../data/productos";
import { dinero } from "../lib/formato";

/** Cinta infinita con las fotos de todo el catálogo. Se detiene al pasar el mouse. */
export function CintaProductos() {
  const mitad = Math.ceil(productos.length / 2);
  const filas = [productos.slice(0, mitad), productos.slice(mitad)];
  return (
    <div className="space-y-4">
      {filas.map((fila, i) => (
        <div key={i} className="cinta-marco overflow-hidden">
          {/* La lista se repite dos veces para que el bucle no tenga corte */}
          <ul className={`cinta ${i === 1 ? "cinta-inversa" : ""}`} style={{ "--duracion": `${fila.length * 5}s` } as React.CSSProperties}>
            {[...fila, ...fila].map((p, j) => (
              <li key={`${p.sku}-${j}`} className="mr-4 w-44 shrink-0 md:w-52" aria-hidden={j >= fila.length || undefined}>
                <Link
                  to={`/producto/${p.slug}`}
                  tabIndex={j >= fila.length ? -1 : undefined}
                  className="group block overflow-hidden rounded-2xl bg-white text-tinta shadow-[0_10px_30px_-20px_rgba(0,0,0,0.35)] transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className="aspect-4/5 overflow-hidden bg-foto">
                    {p.imagen && <img src={p.imagen} alt={p.nombre} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />}
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                    <span className="truncate text-xs font-semibold">{p.nombre}</span>
                    <span className="shrink-0 text-xs font-bold text-vino">{dinero(p.precio)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
