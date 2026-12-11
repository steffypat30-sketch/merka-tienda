import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { Search, X } from "lucide-react";
import { categorias, productos, type CategoriaSlug, type Producto } from "../data/productos";
import { ProductoCard } from "../components/ProductoCard";
import { usePagina } from "../lib/seo";

const ORDENES = {
  destacados: { texto: "Destacados", fn: (a: Producto, b: Producto) => Number(!!b.destacado) - Number(!!a.destacado) },
  "precio-asc": { texto: "Precio: menor a mayor", fn: (a: Producto, b: Producto) => a.precio - b.precio },
  "precio-desc": { texto: "Precio: mayor a menor", fn: (a: Producto, b: Producto) => b.precio - a.precio },
  nombre: { texto: "Nombre (A–Z)", fn: (a: Producto, b: Producto) => a.nombre.localeCompare(b.nombre, "es") },
} as const;
type Orden = keyof typeof ORDENES;

const normalizar = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function Tienda() {
  const [params, setParams] = useSearchParams();
  const categoria = categorias.find((c) => c.slug === params.get("categoria"));
  const busqueda = params.get("q") ?? "";
  const orden: Orden = (params.get("orden") as Orden) in ORDENES ? (params.get("orden") as Orden) : "destacados";

  usePagina(categoria ? categoria.nombre : "Tienda", categoria ? `${categoria.nombre} MERKA: ${categoria.descripcion}` : undefined);

  const actualizar = (cambios: Record<string, string | null>) => {
    const siguiente = new URLSearchParams(params);
    for (const [k, v] of Object.entries(cambios)) {
      if (v) siguiente.set(k, v);
      else siguiente.delete(k);
    }
    setParams(siguiente, { replace: soloBusqueda(cambios) });
  };

  const lista = useMemo(() => {
    const q = normalizar(busqueda.trim());
    return productos
      .filter((p) => !categoria || p.categoria === categoria.slug)
      .filter((p) => !q || normalizar([p.nombre, p.descripcionCorta, p.sku, ...p.etiquetas].join(" ")).includes(q))
      .sort(ORDENES[orden].fn);
  }, [categoria, busqueda, orden]);

  const agrupar = !categoria && !busqueda && orden === "destacados";

  return (
    <div className="contenedor py-12 md:py-16">
      <p className="eyebrow">{categoria ? "Sección" : "Tienda MERKA"}</p>
      <h1 className="titulo mt-3 text-5xl md:text-7xl">{categoria ? categoria.nombre : "Todo el catálogo"}<span className="punto">.</span></h1>
      <p className="mt-4 max-w-2xl text-lg text-gris">
        {categoria ? categoria.descripcion : `${productos.length} productos con la identidad de Marketing ESPOCH, organizados por sección.`}
      </p>

      {/* Filtros */}
      <div className="z-20 md:sticky -mx-5 mt-8 border-y border-linea bg-papel/95 px-5 py-4 backdrop-blur md:top-[147px] md:mx-0 md:rounded-2xl md:border md:px-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:px-0" role="group" aria-label="Filtrar por sección">
            <button type="button" className="chip" aria-pressed={!categoria} onClick={() => actualizar({ categoria: null })}>Todo</button>
            {categorias.map((c) => (
              <button key={c.slug} type="button" className="chip" aria-pressed={categoria?.slug === c.slug} onClick={() => actualizar({ categoria: c.slug })}>
                {c.nombre}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative flex-1 xl:w-64">
              <span className="sr-only">Buscar productos</span>
              <Search size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-gris" />
              <input
                type="search"
                value={busqueda}
                onChange={(e) => actualizar({ q: e.target.value || null })}
                placeholder="Buscar: hoodie, termo, agenda…"
                className="campo rounded-full py-2.5 pl-10"
              />
            </label>
            <label>
              <span className="sr-only">Ordenar</span>
              <select value={orden} onChange={(e) => actualizar({ orden: e.target.value === "destacados" ? null : e.target.value })} className="campo h-full w-full rounded-full py-2.5 pr-8 sm:w-auto">
                {Object.entries(ORDENES).map(([k, v]) => <option key={k} value={k}>{v.texto}</option>)}
              </select>
            </label>
          </div>
        </div>
      </div>

      <p className="mt-6 text-sm text-gris" aria-live="polite">
        {lista.length} {lista.length === 1 ? "producto" : "productos"}
        {busqueda && <> para “{busqueda}”</>}
      </p>

      {lista.length === 0 ? (
        <div className="mt-10 rounded-3xl bg-niebla px-6 py-16 text-center">
          <h2 className="titulo text-3xl">No encontramos productos</h2>
          <p className="mt-2 text-gris">Prueba con otra palabra o mira todas las secciones.</p>
          <button type="button" className="btn btn-primario mt-6" onClick={() => setParams(new URLSearchParams())}><X /> Quitar filtros</button>
        </div>
      ) : agrupar ? (
        categorias.map((c) => <SeccionCategoria key={c.slug} slug={c.slug} lista={lista} />)
      ) : (
        <div className="mt-6 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {lista.map((p) => <ProductoCard key={p.sku} producto={p} />)}
        </div>
      )}
    </div>
  );
}

// Escribir en el buscador reemplaza la entrada del historial; cambiar de sección crea una nueva.
function soloBusqueda(cambios: Record<string, string | null>) {
  return Object.keys(cambios).every((k) => k === "q");
}

function SeccionCategoria({ slug, lista }: { slug: CategoriaSlug; lista: Producto[] }) {
  const c = categorias.find((x) => x.slug === slug)!;
  const items = lista.filter((p) => p.categoria === slug);
  return (
    <section id={slug} className="mt-14 scroll-mt-52 first-of-type:mt-8" aria-labelledby={`titulo-${slug}`}>
      <div className="flex flex-col justify-between gap-2 border-b border-linea pb-4 md:flex-row md:items-end">
        <h2 id={`titulo-${slug}`} className="titulo text-4xl md:text-5xl">{c.nombre} <span className="align-top text-lg text-gris">({items.length})</span></h2>
        <p className="max-w-md text-sm text-gris">{c.descripcion}</p>
      </div>
      <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((p) => <ProductoCard key={p.sku} producto={p} />)}
      </div>
    </section>
  );
}
