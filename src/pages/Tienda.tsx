import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useSearchParams } from "react-router";
import { ArrowDownUp, PackageSearch, Search, SlidersHorizontal, X } from "lucide-react";
import { categorias, productos, type CategoriaSlug, type Producto } from "../data/productos";
import { ProductoCard } from "../components/ProductoCard";
import { BarraSecciones, ChipsActivos, HojaFiltros, PanelFiltros, type Cambiar } from "../components/FiltrosTienda";
import { FILTROS_VACIOS, ORDENES, cuantosActivos, escribirFiltros, filtrar, leerFiltros, ordenar, type Filtros, type Orden } from "../lib/filtros";
import { usePagina } from "../lib/seo";
import { registrar } from "../lib/analitica";

type Transicion = { ready: Promise<void>; finished: Promise<void>; updateCallbackDone: Promise<void> };

/** Aplica el cambio con View Transitions (las tarjetas se reacomodan con animación) si el navegador lo permite. */
const conTransicion = (fn: () => void) => {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => Transicion };
  if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return fn();
  const t = doc.startViewTransition(() => flushSync(fn));
  // Si el usuario cambia otro filtro antes de terminar, la animación anterior se salta: no es un error.
  const ignorar = () => {};
  t.ready.catch(ignorar);
  t.finished.catch(ignorar);
  t.updateCallbackDone.catch(ignorar);
};

export default function Tienda() {
  const [params, setParams] = useSearchParams();
  const clave = params.toString();
  const [filtros, setFiltros] = useState<Filtros>(() => leerFiltros(params));
  const actual = useRef(filtros);
  const escrita = useRef(clave);
  const espera = useRef<number | undefined>(undefined);
  const [hoja, setHoja] = useState(false);

  // Si la URL cambia desde fuera (menú de secciones, atrás/adelante), se vuelve a leer.
  useEffect(() => {
    if (clave === escrita.current) return;
    escrita.current = clave;
    const leidos = leerFiltros(new URLSearchParams(clave));
    actual.current = leidos;
    conTransicion(() => setFiltros(leidos));
  }, [clave]);

  useEffect(() => () => clearTimeout(espera.current), []);

  const cambiar: Cambiar = useCallback(
    (parcial, { animar = false, historial = false } = {}) => {
      const nuevo = { ...actual.current, ...parcial };
      actual.current = nuevo;
      if (animar) conTransicion(() => setFiltros(nuevo));
      else setFiltros(nuevo);
      // La URL se actualiza con una pequeña espera para no saturar el historial al arrastrar la barra de precio.
      clearTimeout(espera.current);
      const escribir = () => {
        const p = escribirFiltros(nuevo);
        escrita.current = p.toString();
        setParams(p, { replace: !historial });
        if (parcial.q !== undefined && nuevo.q.trim()) registrar("busqueda", { termino: nuevo.q.trim().slice(0, 40), resultados: filtrar(nuevo).length });
        else if (parcial.q === undefined) registrar("filtro_tienda", { filtros: p.toString() || "ninguno", resultados: filtrar(nuevo).length });
      };
      if (historial) escribir();
      else espera.current = window.setTimeout(escribir, 350);
    },
    [setParams],
  );

  const lista = useMemo(() => ordenar(filtrar(filtros), filtros.orden), [filtros]);
  const activos = cuantosActivos(filtros);
  const agrupar = !activos && !filtros.q && filtros.orden === "destacados";
  const unaSeccion = filtros.categorias.length === 1 ? categorias.find((c) => c.slug === filtros.categorias[0]) : undefined;

  usePagina(unaSeccion ? unaSeccion.nombre : "Tienda", unaSeccion ? `${unaSeccion.nombre} MERKA: ${unaSeccion.descripcion}` : undefined);

  // Botón flotante de filtros en celular cuando la barra de herramientas sale de la pantalla
  const barra = useRef<HTMLDivElement>(null);
  const [barraVisible, setBarraVisible] = useState(true);
  useEffect(() => {
    const el = barra.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setBarraVisible(e.isIntersecting), { rootMargin: "-80px 0px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cerrarHoja = useCallback(() => setHoja(false), []);

  return (
    <div className="contenedor py-10 md:py-14">
      {/* Encabezado */}
      <div className="relative overflow-hidden rounded-[2rem] bg-tinta px-6 py-10 text-white md:px-12 md:py-14">
        <div className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full bg-rojo/30 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 size-80 rounded-full bg-vino/60 blur-3xl" aria-hidden="true" />
        <span className="titulo pointer-events-none absolute -right-4 -bottom-10 text-[11rem] leading-none text-white/[0.04] select-none md:text-[16rem]" aria-hidden="true">MKT</span>
        <div className="relative">
          <p className="eyebrow text-white/60">{unaSeccion ? "Sección" : "Tienda MERKA"}</p>
          <h1 className="titulo mt-3 text-5xl md:text-7xl">
            <span className="linea-mascara"><span key={unaSeccion?.slug ?? "todo"}>{unaSeccion ? unaSeccion.nombre : "Todo el catálogo"}<span className="punto">.</span></span></span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/70">
            {unaSeccion ? unaSeccion.descripcion : `${productos.length} productos con la identidad de Marketing ESPOCH. Filtra por sección, precio, color o talla.`}
          </p>
        </div>
      </div>

      {/* Secciones */}
      <div className="mt-8">
        <BarraSecciones filtros={filtros} cambiar={cambiar} />
      </div>

      <div className="mt-8 lg:grid lg:grid-cols-[272px_1fr] lg:gap-10">
        {/* Panel lateral (escritorio) */}
        <aside className="hidden lg:block" aria-label="Filtros">
          <div className="sticky top-[163px] max-h-[calc(100vh-180px)] overflow-y-auto overscroll-contain rounded-3xl border border-linea bg-niebla/60 p-5 [scrollbar-width:thin]">
            <p className="titulo mb-5 flex items-center gap-2 text-2xl"><SlidersHorizontal size={18} className="text-vino" /> Filtrar</p>
            <PanelFiltros filtros={filtros} cambiar={cambiar} />
          </div>
        </aside>

        <div className="min-w-0">
          {/* Barra de herramientas */}
          <div ref={barra} className="flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={() => setHoja(true)} className="btn btn-contorno relative lg:hidden">
              <SlidersHorizontal /> Filtros
              {activos > 0 && <span className="grid size-5 place-items-center rounded-full bg-vino text-[11px] text-white">{activos}</span>}
            </button>
            <label className="relative flex-1">
              <span className="sr-only">Buscar productos</span>
              <Search size={17} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-gris" />
              <input
                type="search"
                value={filtros.q}
                onChange={(e) => cambiar({ q: e.target.value })}
                placeholder="Buscar: hoodie, termo, agenda…"
                className="campo rounded-full py-3 pr-4 pl-11 shadow-[0_6px_20px_-14px_rgba(0,0,0,0.4)]"
              />
            </label>
            <label className="relative">
              <span className="sr-only">Ordenar</span>
              <ArrowDownUp size={16} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-vino" />
              <select
                value={filtros.orden}
                onChange={(e) => cambiar({ orden: e.target.value as Orden }, { animar: true })}
                className="campo h-full w-full cursor-pointer appearance-none rounded-full py-3 pr-10 pl-10 font-semibold sm:w-auto"
              >
                {Object.entries(ORDENES).map(([k, v]) => <option key={k} value={k}>{v.texto}</option>)}
              </select>
              <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs text-gris">▼</span>
            </label>
          </div>

          <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-gris" aria-live="polite">
              Mostrando <strong className="text-tinta">{lista.length}</strong> de {productos.length} productos
            </p>
          </div>
          <div className="mt-3"><ChipsActivos filtros={filtros} cambiar={cambiar} /></div>

          {lista.length === 0 ? (
            <div className="animate-entrar mt-8 rounded-3xl border border-dashed border-tinta/15 bg-niebla px-6 py-16 text-center">
              <PackageSearch size={44} strokeWidth={1.4} className="mx-auto text-vino" />
              <h2 className="titulo mt-4 text-3xl">No encontramos productos</h2>
              <p className="mx-auto mt-2 max-w-sm text-gris">Prueba con otra palabra, amplía el rango de precio o quita algún filtro.</p>
              <button type="button" className="btn btn-primario mt-6" onClick={() => cambiar({ ...FILTROS_VACIOS, orden: filtros.orden }, { animar: true, historial: true })}>
                <X /> Quitar filtros
              </button>
            </div>
          ) : agrupar ? (
            categorias.map((c) => <SeccionCategoria key={c.slug} slug={c.slug} lista={lista} />)
          ) : (
            <div className="mt-6 grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
              {lista.map((p) => <ProductoCard key={p.sku} producto={p} transicion />)}
            </div>
          )}
        </div>
      </div>

      {/* Botón flotante (celular) */}
      {!barraVisible && !hoja && (
        <button
          type="button"
          onClick={() => setHoja(true)}
          className="animate-entrar fixed bottom-5 left-4 z-40 flex max-w-[calc(100%-6.5rem)] items-center gap-2 overflow-hidden rounded-full whitespace-nowrap bg-tinta px-5 py-3.5 text-sm font-semibold text-white shadow-2xl lg:hidden"
        >
          <SlidersHorizontal size={16} /> Filtros {activos > 0 && <span className="grid size-5 place-items-center rounded-full bg-rojo text-[11px]">{activos}</span>}
          <span className="text-white/50">·</span> {lista.length} productos
        </button>
      )}

      <HojaFiltros abierta={hoja} cerrar={cerrarHoja} filtros={filtros} cambiar={cambiar} resultados={lista.length} />
    </div>
  );
}

function SeccionCategoria({ slug, lista }: { slug: CategoriaSlug; lista: Producto[] }) {
  const c = categorias.find((x) => x.slug === slug)!;
  const items = lista.filter((p) => p.categoria === slug);
  return (
    <section id={slug} className="mt-12 scroll-mt-52 first-of-type:mt-6" aria-labelledby={`titulo-${slug}`}>
      <div className="revelar flex flex-col justify-between gap-2 border-b border-linea pb-4 md:flex-row md:items-end">
        <h2 id={`titulo-${slug}`} className="titulo text-4xl md:text-5xl">{c.nombre} <span className="align-top text-lg text-gris">({items.length})</span></h2>
        <p className="max-w-md text-sm text-gris">{c.descripcion}</p>
      </div>
      <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((p) => <ProductoCard key={p.sku} producto={p} transicion />)}
      </div>
    </section>
  );
}
