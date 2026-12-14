import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { BarChart3, Cookie, Lock, MousePointerClick, X } from "lucide-react";
import { alAbrirPreferencias, guardarConsentimiento, useConsentimiento, type Preferencias } from "../lib/consentimiento";

/** Aviso de cookies (primera visita) y panel de preferencias (se puede reabrir desde el pie de página). */
export function BannerCookies() {
  const consentimiento = useConsentimiento();
  const [panel, setPanel] = useState(false);
  const cerrarPanel = useCallback(() => setPanel(false), []);

  useEffect(() => alAbrirPreferencias(() => setPanel(true)), []);
  if (new URLSearchParams(location.search).get("modo") === "mapa") return null;

  return (
    <>
      {!consentimiento && !panel && (
        <section
          aria-label="Aviso de cookies"
          className="animate-hoja fixed inset-x-3 bottom-3 z-[60] rounded-3xl bg-white p-5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.45)] ring-1 ring-linea md:inset-x-auto md:left-5 md:max-w-md md:p-6"
        >
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-vino/10 text-vino"><Cookie size={24} /></span>
            <div>
              <h2 className="titulo text-2xl">¿Nos dejas usar cookies?</h2>
              <p className="mt-2 text-sm leading-relaxed text-gris">
                Usamos cookies necesarias para que funcione el carrito. Con tu permiso, también usamos <strong className="text-tinta">Google Analytics</strong>, <strong className="text-tinta">MERKA Analytics</strong> y el <strong className="text-tinta">Píxel MERKA</strong> para saber qué productos interesan y dónde haces clic, y así mejorar la tienda.{" "}
                <Link to="/cookies" className="font-semibold text-vino underline underline-offset-2">Política de cookies</Link>
              </p>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <button type="button" className="btn btn-contorno" onClick={() => guardarConsentimiento({ analitica: false, marketing: false })}>Rechazar</button>
            <button type="button" className="btn btn-primario" onClick={() => guardarConsentimiento({ analitica: true, marketing: true })}>Aceptar todo</button>
            <button type="button" className="col-span-2 text-sm font-semibold text-vino hover:underline" onClick={() => setPanel(true)}>Configurar mis preferencias</button>
          </div>
        </section>
      )}
      {panel && <PanelPreferencias inicial={consentimiento ?? { analitica: false, marketing: false }} cerrar={cerrarPanel} />}
    </>
  );
}

function PanelPreferencias({ inicial, cerrar }: { inicial: Preferencias; cerrar: () => void }) {
  const [pref, setPref] = useState<Preferencias>({ analitica: inicial.analitica, marketing: inicial.marketing });
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    caja.current?.focus();
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && cerrar();
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [cerrar]);

  const guardar = (p: Preferencias) => {
    guardarConsentimiento(p);
    cerrar();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-3 md:items-center" role="dialog" aria-modal="true" aria-labelledby="titulo-cookies">
      <button type="button" aria-label="Cerrar" onClick={cerrar} className="animate-aparecer absolute inset-0 bg-tinta/55 backdrop-blur-[2px]" />
      <div ref={caja} tabIndex={-1} className="animate-entrar relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-papel p-6 outline-none md:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Tu privacidad</p>
            <h2 id="titulo-cookies" className="titulo mt-2 text-4xl">Preferencias de cookies</h2>
          </div>
          <button type="button" onClick={cerrar} aria-label="Cerrar" className="grid size-10 shrink-0 place-items-center rounded-full bg-niebla"><X size={18} /></button>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-gris">Elige qué podemos usar. Puedes cambiarlo cuando quieras desde el pie de página, en “Configurar cookies”.</p>

        <div className="mt-6 space-y-3">
          <Categoria Icono={Lock} titulo="Necesarias" texto="Guardan tu carrito y esta elección. Sin ellas la tienda no funciona, por eso siempre están activas." fija />
          <Categoria
            Icono={BarChart3}
            titulo="Analítica · Google Analytics y MERKA Analytics"
            texto="Cuenta visitas, páginas vistas y qué productos se ven o se agregan al carrito, con un identificador anónimo. Google Analytics es un servicio de Google; lo usamos sin publicidad."
            activo={pref.analitica}
            cambiar={(v) => setPref({ analitica: v, marketing: v ? pref.marketing : false })}
          />
          <Categoria
            Icono={MousePointerClick}
            titulo="Marketing · Píxel MERKA"
            texto="Registra dónde haces clic (mapa de calor) y de qué campaña llegaste (Instagram, TikTok, WhatsApp). Requiere la analítica."
            activo={pref.marketing}
            cambiar={(v) => setPref({ analitica: v ? true : pref.analitica, marketing: v })}
          />
        </div>

        <div className="mt-6 grid gap-2 sm:grid-cols-3 [&_.btn]:px-3">
          <button type="button" className="btn btn-contorno" onClick={() => guardar({ analitica: false, marketing: false })}>Rechazar todo</button>
          <button type="button" className="btn btn-contorno" onClick={() => guardar(pref)}>Guardar selección</button>
          <button type="button" className="btn btn-primario" onClick={() => guardar({ analitica: true, marketing: true })}>Aceptar todo</button>
        </div>
        <p className="mt-4 text-center text-xs text-gris">
          Más detalles en la <Link to="/privacidad" onClick={cerrar} className="font-semibold text-vino underline">política de privacidad</Link> y la <Link to="/cookies" onClick={cerrar} className="font-semibold text-vino underline">política de cookies</Link>.
        </p>
      </div>
    </div>
  );
}

function Categoria({ Icono, titulo, texto, activo = true, cambiar, fija = false }: { Icono: typeof Lock; titulo: string; texto: string; activo?: boolean; cambiar?: (v: boolean) => void; fija?: boolean }) {
  return (
    <div className="flex items-start gap-4 rounded-2xl bg-white p-4 ring-1 ring-linea">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-niebla text-vino"><Icono size={18} /></span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold">{titulo}</h3>
          {fija ? (
            <span className="rounded-full bg-niebla px-2.5 py-1 text-[11px] font-semibold text-gris">Siempre activas</span>
          ) : (
            <button
              type="button"
              role="switch"
              aria-checked={activo}
              aria-label={titulo}
              onClick={() => cambiar?.(!activo)}
              className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300 ${activo ? "bg-vino" : "bg-tinta/15"}`}
            >
              <span className={`absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform duration-300 ${activo ? "translate-x-5" : ""}`} />
            </button>
          )}
        </div>
        <p className="mt-1 text-[13px] leading-relaxed text-gris">{texto}</p>
      </div>
    </div>
  );
}
