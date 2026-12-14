import { useSyncExternalStore } from "react";

/**
 * Consentimiento de cookies de MERKA.
 * - Necesarias: siempre activas (carrito y esta preferencia).
 * - Analítica: páginas vistas y eventos de la tienda (Google Analytics 4 + MERKA Analytics).
 * - Marketing: píxel de clics y origen de campañas (Píxel MERKA).
 * La elección se guarda en la cookie `merka_consent` durante 180 días.
 */
export type Preferencias = { analitica: boolean; marketing: boolean };
export type Consentimiento = Preferencias & { fecha: string; version: number };

const COOKIE = "merka_consent";
const VERSION = 2; // v2: se agregó Google Analytics, así que se vuelve a pedir el permiso
const DIAS = 180;
const EVENTO_CAMBIO = "merka:consentimiento";
const EVENTO_ABRIR = "merka:abrir-cookies";

export function leerCookie(nombre: string) {
  const par = document.cookie.split("; ").find((c) => c.startsWith(`${nombre}=`));
  return par ? decodeURIComponent(par.slice(nombre.length + 1)) : null;
}

export function escribirCookie(nombre: string, valor: string, segundos: number) {
  const seguro = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${nombre}=${encodeURIComponent(valor)}; Max-Age=${segundos}; Path=/; SameSite=Lax${seguro}`;
}

export const borrarCookie = (nombre: string) => escribirCookie(nombre, "", 0);

let cache: Consentimiento | null | undefined;

function leer(): Consentimiento | null {
  if (cache !== undefined) return cache;
  try {
    const crudo = leerCookie(COOKIE);
    const v = crudo ? (JSON.parse(crudo) as Consentimiento) : null;
    cache = v && v.version === VERSION && typeof v.analitica === "boolean" && typeof v.marketing === "boolean" ? v : null;
  } catch {
    cache = null;
  }
  return cache;
}

export function guardarConsentimiento(p: Preferencias) {
  const valor: Consentimiento = { analitica: p.analitica, marketing: p.marketing, fecha: new Date().toISOString(), version: VERSION };
  escribirCookie(COOKIE, JSON.stringify(valor), DIAS * 86400);
  cache = valor;
  window.dispatchEvent(new Event(EVENTO_CAMBIO));
}

/** Consentimiento actual (null si el visitante todavía no eligió). */
export const consentimientoActual = () => leer();

const suscribir = (fn: () => void) => {
  window.addEventListener(EVENTO_CAMBIO, fn);
  return () => window.removeEventListener(EVENTO_CAMBIO, fn);
};

export function useConsentimiento() {
  return useSyncExternalStore(suscribir, leer, () => null);
}

/** Abre el panel de preferencias de cookies desde cualquier parte (pie de página, políticas). */
export const abrirPreferenciasCookies = () => window.dispatchEvent(new Event(EVENTO_ABRIR));
export function alAbrirPreferencias(fn: () => void) {
  window.addEventListener(EVENTO_ABRIR, fn);
  return () => window.removeEventListener(EVENTO_ABRIR, fn);
}

/** Cookies y almacenamiento que usa el sitio (se muestran en la política de cookies). */
export const COOKIES_DEL_SITIO = [
  { nombre: "merka_consent", tipo: "Necesaria", duracion: "180 días", para: "Recordar qué cookies aceptaste o rechazaste." },
  { nombre: "merka-carrito-v2 (almacenamiento local)", tipo: "Necesaria", duracion: "Hasta que vacíes el carrito", para: "Guardar los productos de tu carrito en este dispositivo." },
  { nombre: "merka-asistente-v1 (almacenamiento de sesión)", tipo: "Necesaria", duracion: "Hasta cerrar la pestaña", para: "Mantener tu conversación con Merky mientras navegas por la tienda." },
  { nombre: "merka-asistente-sonido (almacenamiento local)", tipo: "Necesaria", duracion: "Hasta que lo cambies", para: "Recordar si silenciaste la voz de Merky." },
  { nombre: "_ga", tipo: "Analítica", duracion: "2 años", para: "Google Analytics: distinguir a los visitantes con un identificador aleatorio." },
  { nombre: "_ga_1VEF8ENXGJ", tipo: "Analítica", duracion: "2 años", para: "Google Analytics: mantener el estado de tu visita (sesión)." },
  { nombre: "merka_uid", tipo: "Analítica", duracion: "1 año", para: "Identificador anónimo y aleatorio para contar visitantes únicos." },
  { nombre: "merka_sid", tipo: "Analítica", duracion: "30 minutos", para: "Agrupar en una misma visita las páginas que ves seguidas." },
  { nombre: "merka-analitica-v1 (almacenamiento local)", tipo: "Analítica", duracion: "90 días", para: "Registro de páginas vistas y eventos de la tienda." },
  { nombre: "merka_px", tipo: "Marketing", duracion: "90 días", para: "Píxel MERKA: recordar de qué campaña llegaste (Instagram, TikTok, WhatsApp)." },
] as const;
