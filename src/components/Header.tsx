import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useSearchParams } from "react-router";
import { Menu, ShoppingBag, X } from "lucide-react";
import { categorias } from "../data/productos";
import { tienda } from "../data/tienda";
import { useCarrito } from "../lib/carrito";

const enlaces = [
  { to: "/", texto: "Inicio" },
  { to: "/tienda", texto: "Tienda" },
  { to: "/eventos", texto: "Eventos" },
  { to: "/blog", texto: "Blog" },
];

export function Header() {
  const { cantidadTotal, abrir } = useCarrito();
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const categoriaActual = pathname === "/tienda" ? params.get("categoria") : null;

  useEffect(() => setMenu(false), [pathname, params]);

  return (
    <header className="sticky top-0 z-40 border-b border-linea bg-papel/92 backdrop-blur-md">
      <p className="bg-vino px-4 py-2 text-center text-[12px] font-medium text-white">
        <span className="sm:hidden">Retiro sin costo en la facultad · Pide por WhatsApp</span>
        <span className="hidden sm:inline">Retiro sin costo en la {tienda.retiro} · Pide por WhatsApp</span>
      </p>

      <div className="contenedor flex h-16 items-center justify-between gap-4 md:h-[72px]">
        <Link to="/" aria-label="MERKA, ir al inicio" className="shrink-0">
          <img src="/fotos/merka-logo.webp" alt="MERKA — Merch & Marketing" width={1263} height={323} className="h-8 w-auto md:h-10" />
        </Link>

        <nav aria-label="Menú principal" className="hidden items-center gap-1 md:flex">
          {enlaces.map((e) => (
            <NavLink
              key={e.to}
              to={e.to}
              end={e.to === "/"}
              className={({ isActive }) => `rounded-full px-4 py-2 text-sm font-semibold transition-colors ${isActive ? "text-vino" : "text-tinta/75 hover:text-vino"}`}
            >
              {e.texto}
            </NavLink>
          ))}
          <a href="#contacto" className="rounded-full px-4 py-2 text-sm font-semibold text-tinta/75 hover:text-vino">Contacto</a>
        </nav>

        <div className="flex items-center gap-2">
          <button type="button" onClick={abrir} className="btn btn-primario px-4 py-2.5 md:px-5" aria-label={`Abrir carrito, ${cantidadTotal} productos`}>
            <ShoppingBag />
            <span className="hidden sm:inline">Carrito</span>
            <span className="grid min-w-5 place-items-center rounded-full bg-white px-1.5 text-xs font-bold text-vino">{cantidadTotal}</span>
          </button>
          <button type="button" className="grid size-11 place-items-center rounded-full border border-tinta/15 md:hidden" onClick={() => setMenu((v) => !v)} aria-expanded={menu} aria-controls="menu-movil" aria-label={menu ? "Cerrar menú" : "Abrir menú"}>
            {menu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menu && (
        <nav id="menu-movil" aria-label="Menú" className="contenedor grid animate-aparecer gap-1 pb-4 md:hidden">
          {enlaces.map((e) => (
            <NavLink key={e.to} to={e.to} end={e.to === "/"} className={({ isActive }) => `rounded-xl px-4 py-3 text-base font-semibold ${isActive ? "bg-niebla text-vino" : ""}`}>
              {e.texto}
            </NavLink>
          ))}
          <a href="#contacto" onClick={() => setMenu(false)} className="rounded-xl px-4 py-3 text-base font-semibold">Contacto</a>
        </nav>
      )}

      <nav aria-label="Secciones de la tienda" className="border-t border-linea">
        <div className="contenedor flex gap-6 overflow-x-auto py-2.5 text-[13px] font-semibold [scrollbar-width:none]">
          <Link to="/tienda" className={`whitespace-nowrap ${pathname === "/tienda" && !categoriaActual ? "text-vino" : "text-tinta/60 hover:text-vino"}`}>Todo</Link>
          {categorias.map((c) => (
            <Link
              key={c.slug}
              to={`/tienda?categoria=${c.slug}`}
              aria-current={categoriaActual === c.slug ? "page" : undefined}
              className={`whitespace-nowrap ${categoriaActual === c.slug ? "text-vino" : "text-tinta/60 hover:text-vino"}`}
            >
              {c.nombre}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
