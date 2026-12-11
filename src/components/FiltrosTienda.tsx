import { useEffect, useMemo, useRef } from "react";
import { Check, LayoutGrid, RotateCcw, SlidersHorizontal, Sparkles, Star, Timer, X } from "lucide-react";
import { categorias, productos } from "../data/productos";
import { iconoDe } from "./Iconos";
import { dinero } from "../lib/formato";
import {
  COLORES, LIMITE_ULTIMAS, PASO_PRECIO, PRECIO_MAX, PRECIO_MIN, PRESETS_PRECIO, TALLAS,
  cuantosActivos, filtrar, tieneColor, tieneTalla, type Filtros,
} from "../lib/filtros";

export type Cambiar = (parcial: Partial<Filtros>, opciones?: { animar?: boolean; historial?: boolean }) => void;
type Props = { filtros: Filtros; cambiar: Cambiar };

const alternar = <T,>(lista: T[], valor: T) => (lista.includes(valor) ? lista.filter((x) => x !== valor) : [...lista, valor]);
const pct = (v: number) => ((v - PRECIO_MIN) / (PRECIO_MAX - PRECIO_MIN)) * 100;

/* ── Barra de secciones con íconos y conteos ─────────────────────────── */
export function BarraSecciones({ filtros, cambiar }: Props) {
  const base = useMemo(() => filtrar(filtros, "categorias"), [filtros]);
  const todo = filtros.categorias.length === 0;
  return (
    <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Filtrar por sección">
      <button
        type="button"
        aria-pressed={todo}
        onClick={() => cambiar({ categorias: [] }, { animar: true, historial: true })}
        className={`group flex shrink-0 items-center gap-2.5 rounded-2xl border py-2 pr-4 pl-2 text-sm font-semibold transition-all duration-300 ${todo ? "border-vino bg-vino text-white shadow-[0_10px_24px_-12px_rgba(107,18,41,0.7)]" : "border-tinta/10 bg-white hover:-translate-y-0.5 hover:border-vino/40"}`}
      >
        <span className={`grid size-9 place-items-center rounded-xl transition-colors ${todo ? "bg-white/15" : "bg-niebla group-hover:bg-vino/10"}`}><LayoutGrid size={18} /></span>
        Todo <span className={`rounded-full px-2 py-0.5 text-[11px] ${todo ? "bg-white/20" : "bg-niebla text-gris"}`}>{base.length}</span>
      </button>
      {categorias.map((c) => {
        const Icono = iconoDe(c.icono);
        const activa = filtros.categorias.includes(c.slug);
        const n = base.filter((p) => p.categoria === c.slug).length;
        return (
          <button
            key={c.slug}
            type="button"
            aria-pressed={activa}
            onClick={() => cambiar({ categorias: alternar(filtros.categorias, c.slug) }, { animar: true, historial: true })}
            className={`group flex shrink-0 items-center gap-2.5 rounded-2xl border py-2 pr-4 pl-2 text-sm font-semibold transition-all duration-300 ${activa ? "border-vino bg-vino text-white shadow-[0_10px_24px_-12px_rgba(107,18,41,0.7)]" : "border-tinta/10 bg-white hover:-translate-y-0.5 hover:border-vino/40"} ${n === 0 && !activa ? "opacity-45" : ""}`}
          >
            <span className={`grid size-9 place-items-center rounded-xl transition-all duration-300 ${activa ? "bg-white/15" : "bg-niebla group-hover:scale-110 group-hover:bg-vino/10"}`}>
              <Icono size={18} className={activa ? "text-white" : "text-vino"} />
            </span>
            {c.nombre}
            <span className={`rounded-full px-2 py-0.5 text-[11px] ${activa ? "bg-white/20" : "bg-niebla text-gris"}`}>{n}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ── Panel lateral: precio, color, talla y más ───────────────────────── */
export function PanelFiltros({ filtros, cambiar }: Props) {
  return (
    <div className="divide-y divide-linea">
      <Grupo titulo="Precio" accion={(filtros.min > PRECIO_MIN || filtros.max < PRECIO_MAX) ? () => cambiar({ min: PRECIO_MIN, max: PRECIO_MAX }, { animar: true }) : undefined}>
        <RangoPrecio filtros={filtros} cambiar={cambiar} />
      </Grupo>
      <Grupo titulo="Color" accion={filtros.colores.length ? () => cambiar({ colores: [] }, { animar: true }) : undefined}>
        <Colores filtros={filtros} cambiar={cambiar} />
      </Grupo>
      <Grupo titulo="Talla" accion={filtros.tallas.length ? () => cambiar({ tallas: [] }, { animar: true }) : undefined}>
        <Tallas filtros={filtros} cambiar={cambiar} />
      </Grupo>
      <Grupo titulo="Más filtros">
        <Interruptores filtros={filtros} cambiar={cambiar} />
      </Grupo>
    </div>
  );
}

function Grupo({ titulo, accion, children }: { titulo: string; accion?: () => void; children: React.ReactNode }) {
  return (
    <section className="py-5 first:pt-0 last:pb-0">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-[11px] font-bold tracking-[0.2em] text-tinta uppercase">{titulo}</h3>
        {accion && (
          <button type="button" onClick={accion} className="animate-aparecer flex items-center gap-1 text-xs font-semibold text-vino hover:underline">
            <RotateCcw size={12} /> Limpiar
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

const BARRAS = 16;

function RangoPrecio({ filtros, cambiar }: Props) {
  const base = useMemo(() => filtrar(filtros, "precio"), [filtros]);
  const ancho = (PRECIO_MAX - PRECIO_MIN) / BARRAS;
  const barras = useMemo(() => {
    const cuentas = Array.from({ length: BARRAS }, () => 0);
    for (const p of base) cuentas[Math.min(BARRAS - 1, Math.floor((p.precio - PRECIO_MIN) / ancho))]++;
    return cuentas;
  }, [base, ancho]);
  const mayor = Math.max(1, ...barras);
  const { min, max } = filtros;
  const enRango = base.filter((p) => p.precio >= min && p.precio <= max).length;

  return (
    <div>
      {/* Histograma: cuántos productos hay en cada tramo de precio */}
      <div className="flex h-20 items-end gap-[3px] px-3" aria-hidden="true">
        {barras.map((n, i) => {
          const desde = PRECIO_MIN + i * ancho;
          const dentro = desde + ancho > min && desde <= max;
          return (
            <span
              key={i}
              className={`flex-1 rounded-t-[4px] transition-all duration-500 ${dentro ? (n ? "bg-vino" : "bg-vino/15") : "bg-tinta/10"}`}
              style={{ height: `${n ? 18 + (n / mayor) * 82 : 6}%`, transitionDelay: `${i * 18}ms` }}
            />
          );
        })}
      </div>

      {/* Barra con dos tiradores */}
      <div className="relative mt-1 h-6">
        <div className="absolute inset-x-3 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-tinta/10">
          <div className="absolute inset-y-0 rounded-full bg-linear-to-r from-vino to-rojo" style={{ left: `${pct(min)}%`, right: `${100 - pct(max)}%` }} />
        </div>
        <input
          type="range" className="rango" aria-label="Precio mínimo"
          min={PRECIO_MIN} max={PRECIO_MAX} step={PASO_PRECIO} value={min}
          aria-valuetext={dinero(min)}
          style={{ zIndex: min > PRECIO_MAX - 4 ? 5 : 3 }}
          onChange={(e) => cambiar({ min: Math.min(Number(e.target.value), max) })}
        />
        <input
          type="range" className="rango" aria-label="Precio máximo"
          min={PRECIO_MIN} max={PRECIO_MAX} step={PASO_PRECIO} value={max}
          aria-valuetext={dinero(max)}
          style={{ zIndex: 4 }}
          onChange={(e) => cambiar({ max: Math.max(Number(e.target.value), min) })}
        />
      </div>

      <div className="mt-3 flex items-center gap-2">
        <span className="flex-1 rounded-xl border border-tinta/10 bg-white px-3 py-2">
          <span className="block text-[10px] font-semibold tracking-wider text-gris uppercase">Mínimo</span>
          <strong className="tabular-nums">{dinero(min)}</strong>
        </span>
        <span className="text-gris">—</span>
        <span className="flex-1 rounded-xl border border-tinta/10 bg-white px-3 py-2 text-right">
          <span className="block text-[10px] font-semibold tracking-wider text-gris uppercase">Máximo</span>
          <strong className="tabular-nums">{dinero(max)}</strong>
        </span>
      </div>
      <p className="mt-2 text-xs text-gris" aria-live="polite">{enRango} {enRango === 1 ? "producto" : "productos"} en este rango</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {PRESETS_PRECIO.map((r) => {
          const activo = min === r.min && max === r.max;
          return (
            <button
              key={r.texto}
              type="button"
              aria-pressed={activo}
              onClick={() => cambiar(activo ? { min: PRECIO_MIN, max: PRECIO_MAX } : { min: r.min, max: r.max }, { animar: true })}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${activo ? "border-vino bg-vino text-white" : "border-tinta/12 bg-white hover:border-vino hover:text-vino"}`}
            >
              {r.texto}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Colores({ filtros, cambiar }: Props) {
  const base = useMemo(() => filtrar(filtros, "colores"), [filtros]);
  return (
    <div className="grid grid-cols-2 gap-1.5">
      {COLORES.map((c) => {
        const activo = filtros.colores.includes(c.slug);
        const n = base.filter((p) => tieneColor(p, c.slug)).length;
        return (
          <button
            key={c.slug}
            type="button"
            aria-pressed={activo}
            aria-label={`${c.nombre}: ${n} ${n === 1 ? "producto" : "productos"}`}
            disabled={!n && !activo}
            onClick={() => cambiar({ colores: alternar(filtros.colores, c.slug) }, { animar: true })}
            className={`group flex items-center gap-2 rounded-xl border px-2 py-1.5 text-left text-[13px] transition-all ${activo ? "border-vino bg-vino/5 font-semibold text-vino" : "border-transparent hover:border-tinta/10 hover:bg-white"} disabled:opacity-35`}
          >
            <span
              className={`relative grid size-6 shrink-0 place-items-center rounded-full ring-1 ring-tinta/15 transition-transform duration-300 group-hover:scale-110 ${activo ? "scale-110 ring-2 ring-vino ring-offset-2" : ""}`}
              style={{ background: c.hex }}
            >
              {activo && <Check size={13} strokeWidth={3} className={c.hex === "#f4f2ef" || c.hex === "#e3d6bd" || c.hex === "#c4c7cc" ? "text-tinta" : "text-white"} />}
            </span>
            <span className="min-w-0 flex-1 truncate">{c.nombre.replace(" con tapa roja", "")}</span>
            <span className="text-[11px] text-gris">{n}</span>
          </button>
        );
      })}
    </div>
  );
}

function Tallas({ filtros, cambiar }: Props) {
  const base = useMemo(() => filtrar(filtros, "tallas"), [filtros]);
  return (
    <div className="flex flex-wrap gap-2">
      {TALLAS.map((t) => {
        const activo = filtros.tallas.includes(t);
        const n = base.filter((p) => tieneTalla(p, t)).length;
        return (
          <button
            key={t}
            type="button"
            aria-pressed={activo}
            disabled={!n && !activo}
            title={`${n} ${n === 1 ? "producto" : "productos"}`}
            onClick={() => cambiar({ tallas: alternar(filtros.tallas, t) }, { animar: true })}
            className={`min-w-12 rounded-xl border px-3 py-2.5 text-sm font-bold transition-all duration-200 ${activo ? "border-vino bg-vino text-white shadow-md" : "border-tinta/12 bg-white hover:-translate-y-0.5 hover:border-vino hover:text-vino"} disabled:translate-y-0 disabled:opacity-35`}
          >
            {t}
          </button>
        );
      })}
    </div>
  );
}

function Interruptores({ filtros, cambiar }: Props) {
  const favs = filtrar(filtros, "favoritos").filter((p) => p.destacado).length;
  const ultimas = filtrar(filtros, "ultimas").filter((p) => p.stock <= LIMITE_ULTIMAS).length;
  return (
    <div className="space-y-2">
      <Interruptor activo={filtros.favoritos} onClick={() => cambiar({ favoritos: !filtros.favoritos }, { animar: true })} Icono={Star} texto="Solo favoritos" n={favs} />
      <Interruptor activo={filtros.ultimas} onClick={() => cambiar({ ultimas: !filtros.ultimas }, { animar: true })} Icono={Timer} texto={`Últimas unidades (≤ ${LIMITE_ULTIMAS})`} n={ultimas} />
    </div>
  );
}

function Interruptor({ activo, onClick, Icono, texto, n }: { activo: boolean; onClick: () => void; Icono: typeof Star; texto: string; n: number }) {
  return (
    <button type="button" role="switch" aria-checked={activo} onClick={onClick} className="flex w-full items-center gap-3 rounded-xl px-1 py-1.5 text-left text-[13px] hover:bg-white">
      <Icono size={16} className={activo ? "text-vino" : "text-gris"} />
      <span className="flex-1">{texto} <span className="text-gris">({n})</span></span>
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${activo ? "bg-vino" : "bg-tinta/15"}`}>
        <span className={`absolute top-1 left-1 size-4 rounded-full bg-white shadow transition-transform duration-300 ${activo ? "translate-x-5" : ""}`} />
      </span>
    </button>
  );
}

/* ── Chips de filtros activos ────────────────────────────────────────── */
export function ChipsActivos({ filtros, cambiar }: Props) {
  const chips: { texto: string; quitar: Partial<Filtros> }[] = [
    ...filtros.categorias.map((s) => ({ texto: categorias.find((c) => c.slug === s)!.nombre, quitar: { categorias: filtros.categorias.filter((x) => x !== s) } })),
    ...(filtros.min > PRECIO_MIN || filtros.max < PRECIO_MAX ? [{ texto: `${dinero(filtros.min)} – ${dinero(filtros.max)}`, quitar: { min: PRECIO_MIN, max: PRECIO_MAX } }] : []),
    ...filtros.colores.map((s) => ({ texto: COLORES.find((c) => c.slug === s)!.nombre, quitar: { colores: filtros.colores.filter((x) => x !== s) } })),
    ...filtros.tallas.map((t) => ({ texto: `Talla ${t}`, quitar: { tallas: filtros.tallas.filter((x) => x !== t) } })),
    ...(filtros.favoritos ? [{ texto: "Favoritos", quitar: { favoritos: false } }] : []),
    ...(filtros.ultimas ? [{ texto: "Últimas unidades", quitar: { ultimas: false } }] : []),
    ...(filtros.q ? [{ texto: `“${filtros.q}”`, quitar: { q: "" } }] : []),
  ];
  if (!chips.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((c) => (
        <button
          key={c.texto}
          type="button"
          onClick={() => cambiar(c.quitar, { animar: true })}
          className="animate-entrar group flex items-center gap-1.5 rounded-full bg-tinta py-1.5 pr-2 pl-3.5 text-xs font-semibold text-white transition-colors hover:bg-vino"
          aria-label={`Quitar filtro ${c.texto}`}
        >
          {c.texto}
          <span className="grid size-4 place-items-center rounded-full bg-white/20 transition-transform group-hover:rotate-90"><X size={10} strokeWidth={3} /></span>
        </button>
      ))}
      <button
        type="button"
        onClick={() => cambiar({ categorias: [], min: PRECIO_MIN, max: PRECIO_MAX, colores: [], tallas: [], favoritos: false, ultimas: false, q: "" }, { animar: true, historial: true })}
        className="ml-1 text-xs font-semibold text-vino underline-offset-4 hover:underline"
      >
        Limpiar todo
      </button>
    </div>
  );
}

/* ── Hoja de filtros para celular ────────────────────────────────────── */
export function HojaFiltros({ abierta, cerrar, filtros, cambiar, resultados }: Props & { abierta: boolean; cerrar: () => void; resultados: number }) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!abierta) return;
    const previo = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && cerrar();
    window.addEventListener("keydown", tecla);
    return () => {
      document.body.style.overflow = previo;
      window.removeEventListener("keydown", tecla);
    };
  }, [abierta, cerrar]);

  if (!abierta) return null;
  const activos = cuantosActivos(filtros);
  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-labelledby="titulo-filtros">
      <button type="button" aria-label="Cerrar filtros" onClick={cerrar} className="animate-aparecer absolute inset-0 bg-tinta/50 backdrop-blur-[2px]" />
      <div ref={panel} tabIndex={-1} className="animate-hoja absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col rounded-t-[2rem] bg-papel outline-none">
        <div className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-tinta/15" />
        <div className="flex items-center justify-between px-5 pt-3 pb-4">
          <h2 id="titulo-filtros" className="titulo flex items-center gap-2 text-3xl"><SlidersHorizontal size={22} className="text-vino" /> Filtros</h2>
          <button type="button" onClick={cerrar} className="grid size-10 place-items-center rounded-full bg-niebla" aria-label="Cerrar"><X size={18} /></button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-6">
          <PanelFiltros filtros={filtros} cambiar={cambiar} />
        </div>
        <div className="flex gap-3 border-t border-linea px-5 py-4">
          <button
            type="button"
            disabled={!activos}
            onClick={() => cambiar({ categorias: [], min: PRECIO_MIN, max: PRECIO_MAX, colores: [], tallas: [], favoritos: false, ultimas: false })}
            className="btn btn-contorno"
          >
            Limpiar
          </button>
          <button type="button" onClick={cerrar} className="btn btn-primario flex-1">
            <Sparkles /> Ver {resultados} {resultados === 1 ? "producto" : "productos"}
          </button>
        </div>
      </div>
    </div>
  );
}

export const TOTAL_PRODUCTOS = productos.length;
