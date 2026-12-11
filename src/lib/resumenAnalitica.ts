import { productos } from "../data/productos";
import type { Evento } from "./analitica";

/**
 * Convierte eventos en las cifras del panel. Hay dos fuentes:
 * - `resumenSimulado`: datos INVENTADOS para la demostración (deterministas).
 * - `resumenReal`: los eventos que MERKA Analytics guardó en este navegador.
 */

export type Dia = { fecha: string; sesiones: number; pedidos: number };
export type Fila = { nombre: string; n: number };
export type FilaProducto = { sku: string; nombre: string; imagen?: string; vistas: number; agregados: number };

export type Resumen = {
  dias: Dia[];
  sesiones: number;
  visitantes: number;
  paginas: number;
  vistasProducto: number;
  agregados: number;
  pedidos: number;
  clics: number;
  aceptaronCookies?: number; // % (solo simulado)
  anterior?: { sesiones: number; visitantes: number; paginas: number; pedidos: number; clics: number };
  origenes: Fila[];
  dispositivos: Fila[];
  productos: FilaProducto[];
  paginasTop: Fila[];
};

const DIA = 86400000;
const isoDia = (t: number) => new Date(t).toLocaleDateString("en-CA"); // AAAA-MM-DD en hora local

/** Generador pseudoaleatorio con semilla (mismo resultado en cada visita). */
function semilla(s: number) {
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const aleatorioConSemilla = semilla;

const ORIGENES_SIM: [string, number][] = [["Instagram", 0.36], ["TikTok", 0.24], ["WhatsApp", 0.17], ["Directo", 0.15], ["Google", 0.08]];
const DISPOSITIVOS_SIM: [string, number][] = [["Celular", 0.71], ["Computadora", 0.25], ["Tablet", 0.04]];
const PAGINAS_SIM: [string, number][] = [["Inicio", 0.31], ["Tienda", 0.27], ["Fichas de producto", 0.22], ["Carrito", 0.08], ["Eventos", 0.07], ["Blog", 0.05]];

function reparto(total: number, pesos: [string, number][], r: () => number): Fila[] {
  const ruido = pesos.map(([n, p]) => [n, p * (0.9 + r() * 0.2)] as const);
  const suma = ruido.reduce((s, [, p]) => s + p, 0);
  return ruido.map(([nombre, p]) => ({ nombre, n: Math.round((total * p) / suma) })).sort((a, b) => b.n - a.n);
}

/** Datos simulados de los últimos `dias` días (y el periodo anterior para comparar). */
export function resumenSimulado(dias: number): Resumen {
  const r = semilla(2027 + dias);
  const hoy = new Date();
  hoy.setHours(12, 0, 0, 0);
  const serie: Dia[] = [];
  let previas = 0;
  let pedidosPrevios = 0;
  for (let i = dias * 2 - 1; i >= 0; i--) {
    const t = hoy.getTime() - i * DIA;
    const d = new Date(t).getDay();
    const semana = d === 0 ? 0.45 : d === 6 ? 0.6 : d === 1 ? 1.15 : 1;
    const tendencia = 1 + ((dias * 2 - i) / (dias * 2)) * 0.35;
    const pico = r() < 0.06 ? 1.6 + r() * 0.6 : 1; // días con publicación en redes
    const sesiones = Math.round((62 + r() * 28) * semana * tendencia * pico);
    const pedidos = Math.round(sesiones * (0.032 + r() * 0.018));
    if (i >= dias) {
      previas += sesiones;
      pedidosPrevios += pedidos;
    } else serie.push({ fecha: isoDia(t), sesiones, pedidos });
  }
  const sesiones = serie.reduce((s, d) => s + d.sesiones, 0);
  const pedidos = serie.reduce((s, d) => s + d.pedidos, 0);
  const vistasProducto = Math.round(sesiones * 0.54);
  const agregados = Math.round(vistasProducto * 0.29);

  // Productos: los favoritos y los baratos se ven y se agregan más
  const pesos = productos.map((p) => (p.destacado ? 2.4 : 1) * (0.7 + r() * 0.6) * (p.precio < 5 ? 1.15 : 1));
  const sumaPesos = pesos.reduce((a, b) => a + b, 0);
  const filasProducto = productos
    .map((p, i) => {
      const vistas = Math.round((vistasProducto * pesos[i]) / sumaPesos);
      const tasa = (p.precio < 5 ? 0.38 : p.precio < 15 ? 0.3 : 0.2) * (0.8 + r() * 0.4);
      return { sku: p.sku, nombre: p.nombre, imagen: p.imagen, vistas, agregados: Math.round(vistas * tasa) };
    })
    .sort((a, b) => b.vistas - a.vistas);

  return {
    dias: serie,
    sesiones,
    visitantes: Math.round(sesiones * 0.78),
    paginas: Math.round(sesiones * 3.4),
    vistasProducto,
    agregados,
    pedidos,
    clics: Math.round(sesiones * 6.3 * 0.64),
    aceptaronCookies: 64,
    anterior: { sesiones: previas, visitantes: Math.round(previas * 0.8), paginas: Math.round(previas * 3.2), pedidos: pedidosPrevios, clics: Math.round(previas * 6.1 * 0.6) },
    origenes: reparto(sesiones, ORIGENES_SIM, r),
    dispositivos: reparto(sesiones, DISPOSITIVOS_SIM, r),
    productos: filasProducto,
    paginasTop: reparto(Math.round(sesiones * 3.4), PAGINAS_SIM, r),
  };
}

const nombrePagina = (ruta: string) =>
  ruta === "/" ? "Inicio"
  : ruta.startsWith("/producto/") ? "Fichas de producto"
  : ({ "/tienda": "Tienda", "/carrito": "Carrito", "/eventos": "Eventos", "/blog": "Blog", "/privacidad": "Privacidad", "/cookies": "Cookies", "/analitica": "Panel de analítica" } as Record<string, string>)[ruta] ?? ruta;

const contar = (valores: string[]): Fila[] => {
  const m = new Map<string, number>();
  for (const v of valores) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m].map(([nombre, n]) => ({ nombre, n })).sort((a, b) => b.n - a.n);
};

const nombreOrigen = (o?: string) =>
  !o || o === "directo" ? "Directo" : /instagram/i.test(o) ? "Instagram" : /tiktok/i.test(o) ? "TikTok" : /whatsapp|wa\.me/i.test(o) ? "WhatsApp" : /google/i.test(o) ? "Google" : o;

/** Cifras reales a partir de los eventos guardados en este navegador. */
export function resumenReal(eventos: Evento[], dias: number): Resumen {
  const desde = Date.now() - dias * DIA;
  const ev = eventos.filter((e) => e.t >= desde);
  const porSesion = new Map<string, Evento>();
  for (const e of ev) if (!porSesion.has(e.sid)) porSesion.set(e.sid, e);

  const serie: Dia[] = [];
  for (let i = dias - 1; i >= 0; i--) {
    const fecha = isoDia(Date.now() - i * DIA);
    const delDia = ev.filter((e) => isoDia(e.t) === fecha);
    serie.push({ fecha, sesiones: new Set(delDia.map((e) => e.sid)).size, pedidos: delDia.filter((e) => e.tipo === "begin_checkout").length });
  }

  const vistas = ev.filter((e) => e.tipo === "view_item");
  const agregados = ev.filter((e) => e.tipo === "add_to_cart");
  const filasProducto = productos
    .map((p) => ({
      sku: p.sku, nombre: p.nombre, imagen: p.imagen,
      vistas: vistas.filter((e) => e.datos?.sku === p.sku).length,
      agregados: agregados.filter((e) => e.datos?.sku === p.sku).reduce((s, e) => s + Number(e.datos?.cantidad ?? 1), 0),
    }))
    .filter((p) => p.vistas || p.agregados)
    .sort((a, b) => b.vistas - a.vistas || b.agregados - a.agregados);

  return {
    dias: serie,
    sesiones: porSesion.size,
    visitantes: new Set(ev.map((e) => e.uid)).size,
    paginas: ev.filter((e) => e.tipo === "page_view").length,
    vistasProducto: vistas.length,
    agregados: agregados.length,
    pedidos: ev.filter((e) => e.tipo === "begin_checkout").length,
    clics: ev.filter((e) => e.tipo === "click").length,
    origenes: contar([...porSesion.values()].map((e) => nombreOrigen(e.origen))),
    dispositivos: contar([...porSesion.values()].map((e) => e.disp[0].toUpperCase() + e.disp.slice(1))),
    productos: filasProducto,
    paginasTop: contar(ev.filter((e) => e.tipo === "page_view").map((e) => nombrePagina(e.ruta))),
  };
}

export function exportarCSV(eventos: Evento[]) {
  const cols = ["fecha", "tipo", "ruta", "visitante", "sesion", "dispositivo", "origen", "detalle", "elemento"];
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const filas = eventos.map((e) => [new Date(e.t).toISOString(), e.tipo, e.ruta, e.uid, e.sid, e.disp, e.origen, e.datos ? JSON.stringify(e.datos) : "", e.texto ?? ""].map(esc).join(","));
  const blob = new Blob(["﻿" + [cols.join(","), ...filas].join("\n")], { type: "text/csv;charset=utf-8" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `merka-analitica-${isoDia(Date.now())}.csv` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
