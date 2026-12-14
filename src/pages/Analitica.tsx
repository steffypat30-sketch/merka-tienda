import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  Activity, ArrowDownRight, ArrowUpRight, BarChart3, Bug, Cookie, Download, ExternalLink, Eye, FlaskConical, Flame, Globe2,
  MousePointerClick, MonitorSmartphone, ShoppingCart, Trash2, Users, Wifi,
} from "lucide-react";
import { MapaCalor, type ElementoClicado } from "../components/MapaCalor";
import { alCambiarEventos, borrarMisDatos, leerEventos, type Evento, type TipoEvento } from "../lib/analitica";
import { abrirPreferenciasCookies, useConsentimiento } from "../lib/consentimiento";
import { exportarCSV, resumenReal, resumenSimulado, type Dia, type Fila, type Resumen } from "../lib/resumenAnalitica";
import { dinero } from "../lib/formato";
import { enlaceInformesGA, GA_ID } from "../lib/ga";
import { usePagina } from "../lib/seo";

type Modo = "demo" | "real";

const PAGINAS_MAPA = [
  { ruta: "/", texto: "Inicio" },
  { ruta: "/tienda", texto: "Tienda" },
  { ruta: "/producto/hoodie-universitario", texto: "Hoodie" },
  { ruta: "/eventos", texto: "Eventos" },
  { ruta: "/carrito", texto: "Carrito" },
];

const NOMBRE_EVENTO: Record<TipoEvento, string> = {
  page_view: "Vio una página", click: "Clic", view_item: "Vio un producto", add_to_cart: "Agregó al carrito",
  begin_checkout: "Envió pedido por WhatsApp", contacto_whatsapp: "Abrió WhatsApp", filtro_tienda: "Filtró la tienda",
  busqueda: "Buscó en la tienda", guardar_evento: "Guardó un evento", chat_abierto: "Abrió el asistente Merky",
  chat_mensaje: "Le escribió a Merky",
};

const entero = (n: number) => n.toLocaleString("es-EC");
const fechaCorta = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("es-EC", { day: "numeric", month: "short" });

export default function Analitica() {
  usePagina("Panel de analítica", "Panel de MERKA Analytics: visitas, embudo de compra, productos más vistos y mapa de calor de clics del Píxel MERKA.");
  const consentimiento = useConsentimiento();
  const [modo, setModo] = useState<Modo>("demo");
  const [dias, setDias] = useState(30);
  const [eventos, setEventos] = useState<Evento[]>(() => leerEventos());
  const [depurar, setDepurar] = useState(() => localStorage.getItem("merka-debug") === "1");

  useEffect(() => alCambiarEventos(() => setEventos(leerEventos())), []);

  const r: Resumen = useMemo(() => (modo === "demo" ? resumenSimulado(dias) : resumenReal(eventos, dias)), [modo, dias, eventos]);
  const demo = modo === "demo";

  const cambiarDepurar = () => {
    const v = !depurar;
    localStorage.setItem("merka-debug", v ? "1" : "0");
    setDepurar(v);
  };

  return (
    <div className="contenedor py-10 md:py-14">
      {/* Encabezado */}
      <div className="relative overflow-hidden rounded-[2rem] bg-tinta px-6 py-10 text-white md:px-12 md:py-12">
        <div className="pointer-events-none absolute -top-24 right-10 size-80 rounded-full bg-rojo/25 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow flex items-center gap-2 text-white/60"><Activity size={14} /> MERKA Analytics · Píxel MERKA</p>
            <h1 className="titulo mt-3 text-5xl md:text-7xl">Panel de analítica<span className="punto">.</span></h1>
            <p className="mt-4 max-w-xl text-white/70">Visitas, embudo de compra, productos que más interesan y dónde hacen clic los clientes.</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row lg:flex-col lg:items-end">
            <Segmentado
              valor={modo}
              cambiar={setModo}
              opciones={[{ v: "demo", texto: "Demo · simulado", Icono: FlaskConical }, { v: "real", texto: "Este navegador", Icono: Wifi }]}
            />
            <Segmentado valor={String(dias)} cambiar={(v) => setDias(Number(v))} opciones={[{ v: "7", texto: "7 días" }, { v: "30", texto: "30 días" }]} />
          </div>
        </div>
      </div>

      {/* Aviso según el modo */}
      {demo ? (
        <p className="mt-5 flex items-start gap-3 rounded-2xl bg-vino/8 px-5 py-4 text-sm text-vino ring-1 ring-vino/15">
          <FlaskConical size={18} className="mt-0.5 shrink-0" />
          <span><strong>Datos simulados</strong> para la demostración: así se vería el panel con varias semanas de visitas. Cambia a “Este navegador” para ver los datos reales que registró tu visita.</span>
        </p>
      ) : !consentimiento?.analitica ? (
        <div className="mt-5 flex flex-col gap-3 rounded-2xl bg-niebla px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-start gap-3"><Cookie size={18} className="mt-0.5 shrink-0 text-vino" /> No aceptaste la analítica, así que no se registra nada de tu visita. Actívala para ver tus datos aquí.</span>
          <button type="button" onClick={abrirPreferenciasCookies} className="btn btn-primario shrink-0">Configurar cookies</button>
        </div>
      ) : (
        <p className="mt-5 flex items-start gap-3 rounded-2xl bg-niebla px-5 py-4 text-sm text-gris">
          <Wifi size={18} className="mt-0.5 shrink-0 text-vino" />
          <span>Datos reales de <strong className="text-tinta">este navegador</strong>: navega por la tienda, agrega productos o haz clics y vuelve aquí. {!consentimiento.marketing && "El píxel de clics está desactivado porque no aceptaste marketing."}</span>
        </p>
      )}

      {/* Google Analytics */}
      <section className="mt-4 flex flex-col gap-4 rounded-3xl bg-white p-5 ring-1 ring-linea md:flex-row md:items-center md:justify-between md:p-6" aria-labelledby="titulo-ga">
        <div className="flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#f9ab00]/15 text-[#e37400]"><BarChart3 size={24} /></span>
          <div>
            <h2 id="titulo-ga" className="flex flex-wrap items-center gap-2 font-semibold">
              Google Analytics 4 conectado
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${consentimiento?.analitica ? "bg-emerald-100 text-emerald-800" : "bg-niebla text-gris"}`}>
                {consentimiento?.analitica ? "Enviando desde este navegador" : "En pausa: sin permiso de analítica"}
              </span>
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-gris">
              ID de medición <code className="rounded bg-niebla px-1.5 py-0.5 text-xs text-tinta">{GA_ID}</code>. Recibe las páginas vistas y los eventos de la tienda:
              <span className="text-tinta"> view_item, add_to_cart, begin_checkout, search, contacto_whatsapp, chat_mensaje</span> y más. Los clics del píxel se quedan solo aquí.
            </p>
          </div>
        </div>
        <a href={enlaceInformesGA()} target="_blank" rel="noopener noreferrer" className="btn btn-primario shrink-0">
          Ver informes en tiempo real <ExternalLink size={16} />
        </a>
      </section>

      {/* Indicadores */}
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Indicador Icono={Users} titulo="Visitas" valor={r.sesiones} antes={r.anterior?.sesiones} />
        <Indicador Icono={Globe2} titulo="Visitantes únicos" valor={r.visitantes} antes={r.anterior?.visitantes} />
        <Indicador Icono={Eye} titulo="Páginas vistas" valor={r.paginas} antes={r.anterior?.paginas} />
        <Indicador Icono={ShoppingCart} titulo="Pedidos enviados" valor={r.pedidos} antes={r.anterior?.pedidos} />
        <Indicador Icono={Activity} titulo="Conversión" texto={r.sesiones ? `${((r.pedidos / r.sesiones) * 100).toFixed(1).replace(".", ",")} %` : "—"} nota="pedidos / visitas" />
        <Indicador Icono={MousePointerClick} titulo="Clics registrados" valor={r.clics} antes={r.anterior?.clics} nota={r.aceptaronCookies ? `${r.aceptaronCookies} % aceptó cookies` : undefined} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Tarjeta titulo="Visitas por día" demo={demo} className="lg:col-span-2">
          <BarrasDia dias={r.dias} />
        </Tarjeta>
        <Tarjeta titulo="Embudo de compra" demo={demo}>
          <Embudo pasos={[
            { nombre: "Visitas", n: r.sesiones },
            { nombre: "Vieron un producto", n: r.vistasProducto },
            { nombre: "Agregaron al carrito", n: r.agregados },
            { nombre: "Enviaron el pedido", n: r.pedidos },
          ]} />
        </Tarjeta>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <Tarjeta titulo="Origen de las visitas" demo={demo}><ListaBarras filas={r.origenes} /></Tarjeta>
        <Tarjeta titulo="Dispositivos" demo={demo} Icono={MonitorSmartphone}><ListaBarras filas={r.dispositivos} /></Tarjeta>
        <Tarjeta titulo="Páginas más vistas" demo={demo}><ListaBarras filas={r.paginasTop.slice(0, 6)} /></Tarjeta>
      </div>

      <Tarjeta titulo="Productos más vistos" demo={demo} className="mt-4">
        <TablaProductos filas={r.productos.slice(0, 8)} />
      </Tarjeta>

      <SeccionMapa demo={demo} eventos={eventos} marketing={!!consentimiento?.marketing} />

      {!demo && (
        <Tarjeta titulo="Últimos eventos registrados" className="mt-4">
          <RegistroEventos eventos={eventos} />
        </Tarjeta>
      )}

      {/* Herramientas */}
      <div className="mt-6 flex flex-wrap items-center gap-2 rounded-3xl bg-niebla p-4">
        <button type="button" role="switch" aria-checked={depurar} onClick={cambiarDepurar} className="btn btn-contorno">
          <Bug /> {depurar ? "Depuración activa: consola y DebugView" : "Ver eventos en la consola y en DebugView"}
        </button>
        <button type="button" onClick={() => exportarCSV(eventos)} disabled={!eventos.length} className="btn btn-contorno"><Download /> Exportar mis eventos (CSV)</button>
        <button type="button" onClick={borrarMisDatos} disabled={!eventos.length} className="btn btn-contorno"><Trash2 /> Borrar mis datos</button>
        <span className="ml-auto text-xs text-gris">Más información en la <Link to="/privacidad" className="font-semibold text-vino underline">política de privacidad</Link>.</span>
      </div>
    </div>
  );
}

/* ── Piezas ───────────────────────────────────────────────────────────── */

function Segmentado<T extends string>({ valor, cambiar, opciones }: { valor: T; cambiar: (v: T) => void; opciones: { v: T; texto: string; Icono?: typeof Users }[] }) {
  return (
    <div className="inline-flex rounded-full bg-white/10 p-1" role="group">
      {opciones.map(({ v, texto, Icono }) => (
        <button
          key={v}
          type="button"
          aria-pressed={valor === v}
          onClick={() => cambiar(v)}
          className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${valor === v ? "bg-white text-vino shadow" : "text-white/75 hover:text-white"}`}
        >
          {Icono && <Icono size={15} />} {texto}
        </button>
      ))}
    </div>
  );
}

function Tarjeta({ titulo, demo, className = "", Icono, children }: { titulo: string; demo?: boolean; className?: string; Icono?: typeof Users; children: React.ReactNode }) {
  return (
    <section className={`revelar rounded-3xl bg-white p-5 ring-1 ring-linea md:p-6 ${className}`}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-semibold">{Icono && <Icono size={16} className="text-vino" />}{titulo}</h2>
        {demo && <span className="rounded-full bg-niebla px-2.5 py-1 text-[10px] font-bold tracking-wider text-gris uppercase">Simulado</span>}
      </div>
      {children}
    </section>
  );
}

function Indicador({ Icono, titulo, valor, texto, antes, nota }: { Icono: typeof Users; titulo: string; valor?: number; texto?: string; antes?: number; nota?: string }) {
  const cambio = valor !== undefined && antes ? ((valor - antes) / antes) * 100 : undefined;
  return (
    <div className="revelar rounded-3xl bg-white p-5 ring-1 ring-linea">
      <p className="flex items-center gap-2 text-xs font-semibold text-gris"><Icono size={14} className="text-vino" /> {titulo}</p>
      <p className="titulo mt-3 text-4xl tabular-nums">{texto ?? entero(valor ?? 0)}</p>
      {cambio !== undefined ? (
        <p className={`mt-1 flex items-center gap-1 text-xs font-semibold ${cambio >= 0 ? "text-whatsapp" : "text-rojo"}`}>
          {cambio >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
          {cambio >= 0 ? "+" : ""}{cambio.toFixed(0)} % vs. periodo anterior
        </p>
      ) : (
        <p className="mt-1 text-xs text-gris">{nota ?? " "}</p>
      )}
    </div>
  );
}

function BarrasDia({ dias }: { dias: Dia[] }) {
  const max = Math.max(1, ...dias.map((d) => d.sesiones));
  const tope = Math.ceil(max / 10) * 10 || 1;
  const marcas = [tope, tope / 2, 0];
  const etiquetas = new Set([0, Math.floor(dias.length / 2), dias.length - 1]);
  return (
    <div>
      <div className="relative flex h-56">
        <div className="flex w-9 shrink-0 flex-col justify-between pb-6 text-right text-[11px] text-gris tabular-nums" aria-hidden="true">
          {marcas.map((m) => <span key={m} className="-translate-y-1/2 pr-2">{entero(Math.round(m))}</span>)}
        </div>
        <div className="relative flex-1">
          <div className="absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between" aria-hidden="true">
            {marcas.map((m) => <span key={m} className="border-t border-dashed border-linea" />)}
          </div>
          <div className="absolute inset-x-0 top-0 bottom-6 flex items-end gap-[2px]">
            {dias.map((d, i) => (
              <div key={d.fecha} className="group relative flex h-full flex-1 items-end" tabIndex={0} aria-label={`${fechaCorta(d.fecha)}: ${d.sesiones} visitas, ${d.pedidos} pedidos`}>
                <div
                  className="w-full rounded-t-[4px] bg-vino transition-[height,background-color] duration-700 group-hover:bg-rojo group-focus:bg-rojo"
                  style={{ height: `${(d.sesiones / tope) * 100}%`, minHeight: d.sesiones ? 3 : 0, transitionDelay: `${i * 12}ms` }}
                />
                <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 rounded-xl bg-tinta px-3 py-2 text-xs whitespace-nowrap text-white shadow-lg group-hover:block group-focus:block">
                  <strong className="block">{fechaCorta(d.fecha)}</strong>
                  {entero(d.sesiones)} visitas · {d.pedidos} pedidos
                </div>
              </div>
            ))}
          </div>
          <div className="absolute inset-x-0 bottom-0 flex h-6 items-end text-[11px] text-gris" aria-hidden="true">
            {dias.map((d, i) => (
              <span key={d.fecha} className="flex-1 text-center whitespace-nowrap">{etiquetas.has(i) ? fechaCorta(d.fecha) : ""}</span>
            ))}
          </div>
        </div>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-xs font-semibold text-vino">Ver como tabla</summary>
        <div className="mt-2 max-h-48 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-gris"><tr><th className="py-1">Día</th><th>Visitas</th><th>Pedidos</th></tr></thead>
            <tbody>{dias.map((d) => <tr key={d.fecha} className="border-t border-linea"><td className="py-1">{fechaCorta(d.fecha)}</td><td>{d.sesiones}</td><td>{d.pedidos}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

function Embudo({ pasos }: { pasos: Fila[] }) {
  const max = Math.max(1, ...pasos.map((p) => p.n));
  return (
    <ol className="space-y-4">
      {pasos.map((p, i) => {
        const previo = pasos[i - 1]?.n;
        return (
          <li key={p.nombre}>
            <div className="flex items-baseline justify-between text-sm">
              <span className="font-medium">{p.nombre}</span>
              <span className="font-semibold tabular-nums">{entero(p.n)}</span>
            </div>
            <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-niebla">
              <div className="h-full rounded-full bg-vino transition-[width] duration-700" style={{ width: `${(p.n / max) * 100}%`, opacity: 1 - i * 0.15 }} />
            </div>
            {previo ? <p className="mt-1 text-[11px] text-gris">{Math.round((p.n / previo) * 100)} % del paso anterior</p> : null}
          </li>
        );
      })}
    </ol>
  );
}

function ListaBarras({ filas }: { filas: Fila[] }) {
  const total = filas.reduce((s, f) => s + f.n, 0);
  const max = Math.max(1, ...filas.map((f) => f.n));
  if (!filas.length) return <p className="text-sm text-gris">Todavía no hay datos.</p>;
  return (
    <ul className="space-y-3">
      {filas.map((f) => (
        <li key={f.nombre} className="text-sm">
          <div className="flex items-baseline justify-between gap-2">
            <span className="truncate">{f.nombre}</span>
            <span className="shrink-0 tabular-nums"><strong>{entero(f.n)}</strong> <span className="text-gris">· {Math.round((f.n / total) * 100)} %</span></span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-niebla">
            <div className="h-full rounded-full bg-vino transition-[width] duration-700" style={{ width: `${(f.n / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function TablaProductos({ filas }: { filas: Resumen["productos"] }) {
  const max = Math.max(1, ...filas.map((f) => f.vistas));
  if (!filas.length) return <p className="text-sm text-gris">Todavía no hay productos vistos. Abre alguna ficha de producto y vuelve aquí.</p>;
  return (
    <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead className="text-xs text-gris">
          <tr><th className="pb-3 font-semibold">Producto</th><th className="pb-3 font-semibold">Vistas</th><th className="pb-3 text-right font-semibold">Agregados al carrito</th><th className="pb-3 text-right font-semibold">Tasa</th></tr>
        </thead>
        <tbody className="divide-y divide-linea">
          {filas.map((f) => (
            <tr key={f.sku}>
              <td className="py-2.5">
                <span className="flex items-center gap-3">
                  {f.imagen ? <img src={f.imagen} alt="" className="size-10 rounded-lg bg-foto object-cover" loading="lazy" /> : <span className="size-10 rounded-lg bg-niebla" />}
                  <span className="font-medium">{f.nombre}</span>
                </span>
              </td>
              <td className="w-[34%] py-2.5 pr-6">
                <span className="flex items-center gap-2">
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-niebla"><span className="block h-full rounded-full bg-vino" style={{ width: `${(f.vistas / max) * 100}%` }} /></span>
                  <span className="w-10 text-right tabular-nums">{entero(f.vistas)}</span>
                </span>
              </td>
              <td className="py-2.5 text-right tabular-nums">{entero(f.agregados)}</td>
              <td className="py-2.5 text-right tabular-nums">{f.vistas ? `${Math.round((f.agregados / f.vistas) * 100)} %` : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SeccionMapa({ demo, eventos, marketing }: { demo: boolean; eventos: Evento[]; marketing: boolean }) {
  const [ruta, setRuta] = useState("/");
  const [top, setTop] = useState<ElementoClicado[]>([]);
  const [total, setTotal] = useState(0);
  const clics = useMemo(() => eventos.filter((e) => e.tipo === "click" && e.ruta === ruta), [eventos, ruta]);
  const alCalcular = useCallback((t: ElementoClicado[], n: number) => {
    setTop(t);
    setTotal(n);
  }, []);

  return (
    <section className="revelar mt-4 rounded-3xl bg-white p-5 ring-1 ring-linea md:p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="flex items-center gap-2 font-semibold"><Flame size={16} className="text-rojo" /> Mapa de calor de clics · Píxel MERKA</h2>
          <p className="mt-1 text-sm text-gris">Dónde hacen clic los visitantes en cada página (vista de computadora). Más oscuro = más clics.</p>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Página del mapa de calor">
          {PAGINAS_MAPA.map((p) => {
            const n = eventos.filter((e) => e.tipo === "click" && e.ruta === p.ruta).length;
            return (
              <button key={p.ruta} type="button" aria-pressed={ruta === p.ruta} onClick={() => setRuta(p.ruta)} className="chip">
                {p.texto}{!demo && <span className="text-[11px] opacity-70">{n}</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_280px]">
        <MapaCalor ruta={ruta} demo={demo} eventos={clics} alCalcular={alCalcular} />
        <div>
          <div className="rounded-2xl bg-niebla p-4">
            <p className="text-xs font-semibold text-gris">{demo ? "Clics simulados en esta página" : "Tus clics en esta página"}</p>
            <p className="titulo mt-1 text-4xl tabular-nums">{entero(total)}</p>
            <div className="mt-3 flex items-center gap-2 text-[11px] text-gris" aria-hidden="true">
              <span>Pocos</span>
              <span className="h-2 flex-1 rounded-full bg-linear-to-r from-[rgb(244_130_130/0.45)] via-[rgb(214_38_58/0.75)] to-[rgb(84_8_24)]" />
              <span>Muchos</span>
            </div>
          </div>
          <h3 className="mt-5 text-xs font-bold tracking-[0.2em] uppercase">Elementos con más clics</h3>
          {top.length ? (
            <ol className="mt-3 space-y-2">
              {top.map((t, i) => (
                <li key={t.etiqueta} className="flex items-center gap-3 text-sm">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-vino text-[11px] font-bold text-white">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate" title={t.etiqueta}>{t.etiqueta}</span>
                  <span className="shrink-0 text-xs text-gris tabular-nums">{total ? Math.round((t.n / total) * 100) : 0} %</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-sm text-gris">
              {demo ? "Calculando…" : marketing ? "Aún no hay clics registrados en esta página. Visítala, haz clic en algunos elementos y vuelve." : "Activa las cookies de marketing para registrar clics."}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function RegistroEventos({ eventos }: { eventos: Evento[] }) {
  const ultimos = [...eventos].reverse().slice(0, 15);
  if (!ultimos.length) return <p className="text-sm text-gris">No hay eventos todavía.</p>;
  return (
    <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="text-xs text-gris"><tr><th className="pb-2 font-semibold">Hora</th><th className="pb-2 font-semibold">Evento</th><th className="pb-2 font-semibold">Página</th><th className="pb-2 font-semibold">Detalle</th></tr></thead>
        <tbody className="divide-y divide-linea">
          {ultimos.map((e) => (
            <tr key={`${e.t}-${e.tipo}-${e.sel ?? ""}`}>
              <td className="py-2 whitespace-nowrap text-gris tabular-nums">{new Date(e.t).toLocaleTimeString("es-EC", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</td>
              <td className="py-2 font-medium whitespace-nowrap">{NOMBRE_EVENTO[e.tipo]}</td>
              <td className="py-2 font-mono text-xs">{e.ruta}</td>
              <td className="max-w-xs truncate py-2 text-gris">
                {e.tipo === "click" ? e.texto : e.tipo === "begin_checkout" ? `Total ${dinero(Number(e.datos?.total ?? 0))}` : e.datos ? Object.values(e.datos).slice(0, 3).join(" · ") : ""}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
