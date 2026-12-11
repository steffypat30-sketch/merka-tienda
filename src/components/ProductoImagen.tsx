import type { Producto } from "../data/productos";
import { iconoDe } from "./Iconos";

/**
 * Foto del producto. Si todavía no hay foto real, muestra una ilustración
 * de marca claramente identificada como "Foto próximamente".
 */
export function ProductoImagen({ producto, grande = false, mini = false, prioridad = false }: { producto: Producto; grande?: boolean; mini?: boolean; prioridad?: boolean }) {
  if (producto.imagen) {
    return (
      <img
        src={producto.imagen}
        alt={`${producto.nombre} MERKA, color ${producto.colores.map((c) => c.nombre.toLowerCase()).join(" / ")}`}
        loading={prioridad ? "eager" : "lazy"}
        fetchPriority={prioridad ? "high" : "auto"}
        className="h-full w-full object-cover"
      />
    );
  }
  const Icono = iconoDe(producto.icono);
  const principal = producto.colores[0]?.hex ?? "#6b1229";
  if (mini) {
    return (
      <div role="img" aria-label={`${producto.nombre}: foto próximamente`} className="flex h-full w-full items-center justify-center bg-niebla">
        <Icono className="text-vino" size={30} strokeWidth={1.4} />
      </div>
    );
  }
  return (
    <div
      role="img"
      aria-label={`${producto.nombre}: foto próximamente`}
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-niebla"
    >
      <div className="absolute inset-x-0 top-0 h-2/3 bg-linear-to-b from-white/70 to-transparent" />
      <span className="titulo absolute -right-3 bottom-2 text-[7rem] leading-none text-tinta/[0.04] select-none md:text-[9rem]" aria-hidden="true">MKT</span>
      <div className={`relative flex items-center justify-center rounded-full bg-white shadow-[0_18px_40px_-18px_rgba(80,10,30,0.35)] ${grande ? "size-56" : "size-28 md:size-32"}`}>
        <Icono className="text-vino" size={grande ? 104 : 54} strokeWidth={1.25} />
        <span className="absolute -right-1 -bottom-1 size-7 rounded-full border-4 border-white" style={{ background: principal }} aria-hidden="true" />
      </div>
      <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-gris uppercase">Foto próximamente</span>
    </div>
  );
}
