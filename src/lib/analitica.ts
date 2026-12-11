import { useEffect } from "react";
import { useLocation } from "react-router";
import { borrarCookie, consentimientoActual, escribirCookie, leerCookie, useConsentimiento } from "./consentimiento";

/**
 * MERKA Analytics + Píxel MERKA (demo de proyecto académico).
 * Registra páginas vistas, eventos de la tienda y clics, SOLO con consentimiento,
 * y los guarda en el almacenamiento local de este navegador (no se envían a
 * ningún servidor). En producción, `enviar()` mandaría cada evento a un
 * endpoint propio con navigator.sendBeacon.
 */

export type TipoEvento =
  | "page_view" | "click" | "view_item" | "add_to_cart" | "begin_checkout"
  | "contacto_whatsapp" | "filtro_tienda" | "busqueda" | "guardar_evento";

export type Evento = {
  t: number;          // fecha (ms)
  tipo: TipoEvento;
  ruta: string;       // pathname
  uid: string;        // visitante anónimo
  sid: string;        // sesión
  disp: "celular" | "tablet" | "computadora";
  origen?: string;    // campaña (utm_source) o referente
  datos?: Record<string, string | number>;
  // Solo para clics (píxel)
  sel?: string;       // selector CSS del elemento
  fx?: number;        // posición relativa dentro del elemento (0–1)
  fy?: number;
  x?: number;         // posición en la página: % del ancho y px desde arriba
  y?: number;
  ancho?: number;     // ancho de la ventana al hacer clic
  texto?: string;     // texto del elemento
};

const CLAVE = "merka-analitica-v1";
const MAX_EVENTOS = 3000;
const NOVENTA_DIAS = 90 * 86400 * 1000;
const EVENTO_NUEVO = "merka:analitica";

const aleatorio = () => (crypto.randomUUID?.() ?? Math.random().toString(36).slice(2)).replace(/-/g, "").slice(0, 16);
const modoMapa = () => new URLSearchParams(location.search).get("modo") === "mapa";

export function leerEventos(): Evento[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function borrarMisDatos() {
  localStorage.removeItem(CLAVE);
  ["merka_uid", "merka_sid", "merka_px"].forEach(borrarCookie);
  window.dispatchEvent(new Event(EVENTO_NUEVO));
}

export function alCambiarEventos(fn: () => void) {
  window.addEventListener(EVENTO_NUEVO, fn);
  return () => window.removeEventListener(EVENTO_NUEVO, fn);
}

function dispositivo(): Evento["disp"] {
  const w = window.innerWidth;
  return w < 768 ? "celular" : w < 1024 ? "tablet" : "computadora";
}

/** Identificadores anónimos (cookies de analítica). Se renuevan la sesión cada 30 min de inactividad. */
function identificadores() {
  let uid = leerCookie("merka_uid");
  if (!uid) uid = aleatorio();
  escribirCookie("merka_uid", uid, 365 * 86400);
  let sid = leerCookie("merka_sid");
  if (!sid) sid = aleatorio();
  escribirCookie("merka_sid", sid, 30 * 60);
  return { uid, sid };
}

/** Origen de la visita: campaña (utm_source) si el píxel tiene permiso; si no, el sitio de referencia. */
function origenVisita(marketing: boolean) {
  const utm = new URLSearchParams(location.search).get("utm_source");
  if (marketing) {
    if (utm) escribirCookie("merka_px", utm.slice(0, 40), 90 * 86400);
    const guardado = leerCookie("merka_px");
    if (guardado) return guardado;
  }
  if (document.referrer && !document.referrer.startsWith(location.origin)) {
    try {
      return new URL(document.referrer).hostname.replace(/^www\./, "");
    } catch {
      return undefined;
    }
  }
  return "directo";
}

function guardar(e: Evento) {
  const ahora = Date.now();
  const lista = leerEventos().filter((x) => ahora - x.t < NOVENTA_DIAS);
  lista.push(e);
  try {
    localStorage.setItem(CLAVE, JSON.stringify(lista.slice(-MAX_EVENTOS)));
  } catch {
    /* almacenamiento lleno o bloqueado: se ignora */
  }
  if (localStorage.getItem("merka-debug") === "1") {
    console.info(`%c Píxel MERKA %c ${e.tipo}`, "background:#6b1229;color:#fff;border-radius:4px;padding:1px 4px", "color:#6b1229;font-weight:bold", e);
  }
  window.dispatchEvent(new Event(EVENTO_NUEVO));
}

/** Registra un evento de la tienda (requiere consentimiento de analítica). */
export function registrar(tipo: TipoEvento, datos?: Evento["datos"], extra?: Partial<Evento>) {
  const c = consentimientoActual();
  if (!c?.analitica || modoMapa()) return;
  if (tipo === "click" && !c.marketing) return;
  guardar({
    t: Date.now(),
    tipo,
    ruta: location.pathname,
    ...identificadores(),
    disp: dispositivo(),
    origen: origenVisita(c.marketing),
    datos,
    ...extra,
  });
}

/** Selector CSS estable para ubicar el elemento clicado (sirve para el mapa de calor). */
export function selectorDe(el: Element): string {
  const partes: string[] = [];
  let actual: Element | null = el;
  while (actual && actual !== document.body && partes.length < 12) {
    if (actual.id && !/^ref_|^:r/.test(actual.id)) {
      partes.unshift(`#${CSS.escape(actual.id)}`);
      break;
    }
    const padre: Element | null = actual.parentElement;
    const tag = actual.tagName.toLowerCase();
    if (!padre) {
      partes.unshift(tag);
      break;
    }
    const hermanos = [...padre.children].filter((h) => h.tagName === actual!.tagName);
    partes.unshift(hermanos.length > 1 ? `${tag}:nth-of-type(${hermanos.indexOf(actual) + 1})` : tag);
    actual = padre;
  }
  return partes.join(" > ");
}

const INTERACTIVO = "a, button, input, select, textarea, summary, label, [role=button], [role=switch], img";

/** Nombre legible del elemento clicado (para el panel y el mapa de calor). */
export function etiquetaElemento(el: Element): string {
  if (!el.matches(INTERACTIVO)) return "Zona sin enlace";
  const campo = el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement ? el.placeholder || el.getAttribute("aria-label") || el.type : "";
  const texto = el.getAttribute("aria-label") || campo || (el as HTMLElement).innerText?.split("\n").find((l) => l.trim()) || el.getAttribute("alt") || el.tagName.toLowerCase();
  return texto.trim().replace(/\s+/g, " ").slice(0, 60);
}

/**
 * Monta MERKA Analytics y el píxel de clics en la plantilla:
 * - page_view en cada cambio de página.
 * - click con su posición (para el mapa de calor) si hay permiso de marketing.
 * - contacto_whatsapp cuando se toca un enlace a WhatsApp.
 */
export function usePixel() {
  const { pathname } = useLocation();
  const consentimiento = useConsentimiento();
  const activo = !!consentimiento?.analitica;

  useEffect(() => {
    // Los efectos de la página (usePagina) corren antes que los de la plantilla: el título ya está actualizado.
    if (activo) registrar("page_view", { titulo: document.title });
  }, [pathname, activo]);

  useEffect(() => {
    if (!activo) return;
    const alClic = (ev: PointerEvent) => {
      if (!(ev.target instanceof Element) || ev.button !== 0) return;
      const el = ev.target.closest(INTERACTIVO) ?? ev.target;
      const r = el.getBoundingClientRect();
      const texto = etiquetaElemento(el);
      registrar("click", undefined, {
        sel: selectorDe(el),
        fx: r.width ? +((ev.clientX - r.left) / r.width).toFixed(3) : 0.5,
        fy: r.height ? +((ev.clientY - r.top) / r.height).toFixed(3) : 0.5,
        x: +((ev.pageX / document.documentElement.scrollWidth) * 100).toFixed(2),
        y: Math.round(ev.pageY),
        ancho: window.innerWidth,
        texto,
      });
      const enlace = ev.target.closest("a");
      if (enlace?.href.startsWith("https://wa.me/")) registrar("contacto_whatsapp", { desde: texto || "enlace" });
    };
    document.addEventListener("pointerdown", alClic, { capture: true, passive: true });
    return () => document.removeEventListener("pointerdown", alClic, { capture: true });
  }, [activo]);

  // Si el visitante retira el permiso, se borran sus cookies de analítica y marketing.
  useEffect(() => {
    if (!consentimiento) return;
    if (!consentimiento.analitica) ["merka_uid", "merka_sid"].forEach(borrarCookie);
    if (!consentimiento.marketing) borrarCookie("merka_px");
  }, [consentimiento]);
}
