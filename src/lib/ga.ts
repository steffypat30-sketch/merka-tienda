/**
 * Google Analytics 4 (gtag.js) de la tienda MERKA.
 * - Se carga SOLO cuando el visitante acepta las cookies de analítica (modo de consentimiento básico).
 * - Las páginas vistas se envían a mano en cada cambio de ruta (la tienda es una SPA).
 * - Los eventos de la tienda (ver producto, agregar al carrito, pedido, búsqueda…) llegan desde `registrar()`.
 * - En localhost, o con la consola de depuración activada en /analitica, los eventos van a DebugView.
 */
export const GA_ID = "G-1VEF8ENXGJ"; // flujo web "MERKA Tienda Web" (merka-tienda.pages.dev)
/** Cuenta y propiedad "MERKA Tienda Online" en Google Analytics (para enlazar los informes desde el panel). */
export const GA_PROPIEDAD = "a420494975p569713444";

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
    [clave: `ga-disable-${string}`]: boolean | undefined;
  }
}

const configurado = () => /^G-[A-Z0-9]{6,}$/.test(GA_ID);
const modoMapa = () => new URLSearchParams(location.search).get("modo") === "mapa";
const depuracion = () => location.hostname === "localhost" || localStorage.getItem("merka-debug") === "1";

let cargado = false;

// gtag.js espera el objeto `arguments`, no un arreglo.
function gtag(..._args: unknown[]) {
  // eslint-disable-next-line prefer-rest-params
  (window.dataLayer ??= []).push(arguments);
}

export function activarGA() {
  if (!configurado() || modoMapa()) return;
  window[`ga-disable-${GA_ID}`] = false;
  if (cargado) {
    gtag("consent", "update", { analytics_storage: "granted" });
    return;
  }
  cargado = true;
  window.gtag = gtag;
  // La tienda no hace publicidad: el almacenamiento para anuncios queda siempre denegado.
  gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
  gtag("js", new Date());
  gtag("config", GA_ID, { send_page_view: false, ...(depuracion() ? { debug_mode: true } : {}) });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
}

/** Detiene el envío y borra las cookies _ga y _ga_* (si el visitante retira el permiso). */
export function desactivarGA() {
  if (!configurado()) return;
  window[`ga-disable-${GA_ID}`] = true;
  if (cargado) gtag("consent", "update", { analytics_storage: "denied" });
  const nombres = document.cookie.split(";").map((c) => c.split("=")[0].trim()).filter((n) => n === "_ga" || n.startsWith("_ga_"));
  for (const nombre of nombres) {
    for (const dominio of ["", `; domain=${location.hostname}`, `; domain=.${location.hostname}`]) {
      document.cookie = `${nombre}=; Max-Age=0; path=/${dominio}`;
    }
  }
}

export function enviarGA(evento: string, parametros: Record<string, unknown> = {}) {
  if (!cargado || window[`ga-disable-${GA_ID}`]) return;
  // Con la depuración activa, cada evento aparece en Administrar › DebugView de Google Analytics.
  gtag("event", evento, depuracion() ? { ...parametros, debug_mode: true } : parametros);
}

export const gaActivo = () => cargado && !window[`ga-disable-${GA_ID}`];
export const gaConfigurado = configurado;
export const enlaceInformesGA = (informe = "realtime/overview") =>
  GA_PROPIEDAD ? `https://analytics.google.com/analytics/web/#/${GA_PROPIEDAD}/${informe}` : "https://analytics.google.com/analytics/web/";
