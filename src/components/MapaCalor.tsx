import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { etiquetaElemento, type Evento } from "../lib/analitica";
import { aleatorioConSemilla } from "../lib/resumenAnalitica";

const ANCHO = 1280; // la página se dibuja como en una computadora
const ESCALA_CANVAS = 0.5;

type Punto = { x: number; y: number; etiqueta: string };
export type ElementoClicado = { etiqueta: string; n: number };

/** Escala de un solo tono (rosado claro → vino) según la intensidad de clics. */
const RAMPA: [number, [number, number, number, number]][] = [
  [0, [250, 190, 190, 0]],
  [0.2, [244, 130, 130, 0.42]],
  [0.5, [214, 38, 58, 0.66]],
  [0.78, [150, 16, 42, 0.82]],
  [1, [84, 8, 24, 0.9]],
];
function color(t: number) {
  for (let i = 1; i < RAMPA.length; i++) {
    const [t1, c1] = RAMPA[i];
    const [t0, c0] = RAMPA[i - 1];
    if (t <= t1) {
      const k = (t - t0) / (t1 - t0);
      return c0.map((v, j) => v + (c1[j] - v) * k) as [number, number, number, number];
    }
  }
  return RAMPA[RAMPA.length - 1][1];
}

const etiquetaDe = (el: Element) =>
  el.classList.contains("giro") ? `Tarjeta de sección: ${el.querySelector("h3")?.textContent?.trim() ?? ""}` : etiquetaElemento(el).replace(/, \d+ productos?$/, "");

/** Clics simulados: más en botones de compra, navegación y tarjetas; menos cuanto más abajo en la página. */
function puntosSimulados(doc: Document, ruta: string): Punto[] {
  const r = aleatorioConSemilla(ruta.length * 97 + 13);
  const gauss = () => (r() + r() + r() - 1.5) / 1.5; // ≈ normal en [-1, 1]
  const candidatos = [...doc.querySelectorAll("a, button, input, select, summary, [role=switch], .giro")]
    .map((el) => ({ el, rect: el.getBoundingClientRect() }))
    .filter(({ rect, el }) => rect.width > 6 && rect.height > 6 && !el.closest(".giro-dorso, [aria-hidden=true]"));
  const pesos = candidatos.map(({ el, rect }) => {
    const texto = etiquetaDe(el).toLowerCase();
    let p = 1;
    if (el.closest("header")) p += 2.5;
    if (el.classList.contains("btn-primario") || el.classList.contains("btn-rojo")) p += 6;
    if (/comprar|agregar|elegir|enviar|whatsapp|ver los|ver todo/.test(texto)) p += 4;
    if (el.matches("a[aria-label^='Ver ']")) p += 3;
    if (el.classList.contains("giro")) p += 7;
    if (el.closest("footer")) p *= 0.35;
    return p / (1 + rect.top / 2200);
  });
  const total = pesos.reduce((a, b) => a + b, 0);
  const N = 1100;
  const puntos: Punto[] = [];
  for (let i = 0; i < N; i++) {
    let elegido = r() * total;
    let k = 0;
    while (k < pesos.length - 1 && (elegido -= pesos[k]) > 0) k++;
    const { el, rect } = candidatos[k];
    puntos.push({
      x: rect.left + rect.width * (0.5 + gauss() * 0.32),
      y: rect.top + rect.height * (0.5 + gauss() * 0.32),
      etiqueta: etiquetaDe(el),
    });
  }
  return puntos;
}

/** Clics reales: se ubican por el elemento clicado; si ya no existe, por su posición guardada. */
function puntosReales(doc: Document, eventos: Evento[]): Punto[] {
  const puntos: Punto[] = [];
  for (const e of eventos) {
    let el: Element | null = null;
    try {
      el = e.sel ? doc.querySelector(e.sel) : null;
    } catch {
      el = null;
    }
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.width && rect.height) {
        puntos.push({ x: rect.left + rect.width * (e.fx ?? 0.5), y: rect.top + rect.height * (e.fy ?? 0.5), etiqueta: e.texto || etiquetaDe(el) });
        continue;
      }
    }
    if (e.x !== undefined && e.y !== undefined && (e.ancho ?? 0) >= 1024) puntos.push({ x: (e.x / 100) * ANCHO, y: e.y, etiqueta: e.texto || "—" });
  }
  return puntos;
}

export function MapaCalor({ ruta, demo, eventos, alCalcular }: { ruta: string; demo: boolean; eventos: Evento[]; alCalcular: (top: ElementoClicado[], total: number) => void }) {
  const marco = useRef<HTMLDivElement>(null);
  const iframe = useRef<HTMLIFrameElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [escala, setEscala] = useState(0.6);
  const [alto, setAlto] = useState(2000);
  const [cargando, setCargando] = useState(true);
  const [version, setVersion] = useState(0); // se incrementa al terminar de cargar el iframe
  const alCalcularRef = useRef(alCalcular);
  alCalcularRef.current = alCalcular;

  useEffect(() => {
    const el = marco.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setEscala(e.contentRect.width / ANCHO));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => setCargando(true), [ruta]);

  const alCargar = () => {
    // Se espera a que la página termine de pintarse (fuentes, imágenes) y se mide su alto completo.
    let intentos = 0;
    const medir = () => {
      const doc = iframe.current?.contentDocument;
      if (!doc) return;
      setAlto(Math.max(600, doc.body.scrollHeight));
      if (++intentos < 4) setTimeout(medir, 500);
      else {
        setCargando(false);
        setVersion((v) => v + 1);
      }
    };
    setTimeout(medir, 400);
  };

  // Dibujar los puntos
  useEffect(() => {
    const doc = iframe.current?.contentDocument;
    const canvas = lienzo.current;
    if (!doc || !canvas || cargando) return;
    const puntos = demo ? puntosSimulados(doc, ruta) : puntosReales(doc, eventos);
    const w = Math.round(ANCHO * ESCALA_CANVAS);
    const h = Math.round(alto * ESCALA_CANVAS);
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    const radio = 22;
    const fuerza = demo ? 0.1 : 0.45;
    for (const p of puntos) {
      const x = p.x * ESCALA_CANVAS;
      const y = p.y * ESCALA_CANVAS;
      const g = ctx.createRadialGradient(x, y, 0, x, y, radio);
      g.addColorStop(0, `rgba(0,0,0,${fuerza})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - radio, y - radio, radio * 2, radio * 2);
    }
    if (puntos.length) {
      const img = ctx.getImageData(0, 0, w, h);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3] / 255;
        if (!a) continue;
        const [cr, cg, cb, ca] = color(Math.min(1, a * 1.15));
        d[i] = cr;
        d[i + 1] = cg;
        d[i + 2] = cb;
        d[i + 3] = ca * 255;
      }
      ctx.putImageData(img, 0, 0);
    }
    const grupos = new Map<string, number>();
    for (const p of puntos) grupos.set(p.etiqueta, (grupos.get(p.etiqueta) ?? 0) + 1);
    alCalcularRef.current([...grupos].map(([etiqueta, n]) => ({ etiqueta, n })).sort((a, b) => b.n - a.n).slice(0, 8), puntos.length);
  }, [version, demo, eventos, ruta, alto, cargando]);

  const src = `${ruta}${ruta.includes("?") ? "&" : "?"}modo=mapa`;
  return (
    <div className="relative max-h-[680px] overflow-y-auto overscroll-contain rounded-2xl bg-niebla ring-1 ring-linea [scrollbar-width:thin]">
      <div ref={marco} className="relative w-full overflow-hidden" style={{ height: alto * escala }}>
        <div className="absolute top-0 left-0 origin-top-left" style={{ width: ANCHO, height: alto, transform: `scale(${escala})` }}>
          <iframe
            key={ruta}
            ref={iframe}
            src={src}
            title={`Vista de la página ${ruta} para el mapa de calor`}
            onLoad={alCargar}
            tabIndex={-1}
            aria-hidden="true"
            className="pointer-events-none block border-0 bg-papel"
            style={{ width: ANCHO, height: alto }}
          />
          <canvas ref={lienzo} className="pointer-events-none absolute inset-0" style={{ width: ANCHO, height: alto }} aria-hidden="true" />
        </div>
      </div>
      {cargando && (
        <div className="absolute inset-0 grid place-items-center bg-niebla/80 text-sm font-semibold text-gris backdrop-blur-sm">
          <span className="flex items-center gap-2"><Loader2 size={18} className="animate-spin text-vino" /> Cargando la página…</span>
        </div>
      )}
    </div>
  );
}
