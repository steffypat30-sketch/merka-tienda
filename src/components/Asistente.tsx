import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { ArrowRight, CalendarDays, Send, ShoppingBag, Volume2, VolumeX, X } from "lucide-react";
import { productos, type Producto } from "../data/productos";
import { eventos } from "../data/eventos";
import { responder, respuestaAgregado, SALUDO, type Accion, type Respuesta, type Voz } from "../lib/asistente";
import { useCarrito } from "../lib/carrito";
import { useConsentimiento } from "../lib/consentimiento";
import { registrar } from "../lib/analitica";
import { enlaceWhatsApp } from "../lib/whatsapp";
import { dinero, diaDelMes, mesCorto } from "../lib/formato";

/**
 * Merky, el asistente de MERKA (esquina inferior derecha).
 * Animaciones y voz generadas con ElevenLabs a partir de la mascota de la carrera.
 */
const MEDIA = {
  cara: "/merky/merky-cara.webp",
  cuerpo: "/merky/merky.webp",
  reposo: "/merky/merky-reposo.mp4", // video en bucle (sin sonido)
  habla: "/merky/merky-saludo.mp4", // video del saludo con voz y labios sincronizados
  posterHabla: "/merky/merky-saludo.webp",
};

/** En los círculos pequeños se muestra la cara: el video (cuerpo entero) se acerca a la cabeza. */
const CARA_VIDEO = "size-full object-cover [transform:scale(2.2)_translateY(29%)]";
const CARA_IMAGEN = "size-full object-cover scale-[1.2]";

type Mensaje = { id: number; de: "merky" | "tu"; texto: string; r?: Respuesta };

const CLAVE_CHAT = "merka-asistente-v1";
const CLAVE_SONIDO = "merka-asistente-sonido";
const CLAVE_BURBUJA = "merka-asistente-burbuja";
const porSku = new Map(productos.map((p) => [p.sku, p]));
const esCelular = () => window.matchMedia("(max-width: 767px)").matches;
const sinMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const modoMapa = () => document.documentElement.classList.contains("modo-mapa");

function leerChat(): Mensaje[] {
  try {
    const v = JSON.parse(sessionStorage.getItem(CLAVE_CHAT) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function Asistente() {
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>(leerChat);
  const [escribiendo, setEscribiendo] = useState(false);
  const [texto, setTexto] = useState("");
  const [sonido, setSonido] = useState(() => localStorage.getItem(CLAVE_SONIDO) !== "0");
  const [hablando, setHablando] = useState(false);
  const [burbuja, setBurbuja] = useState(false);
  const [saludoVideo, setSaludoVideo] = useState(false);
  const consentimiento = useConsentimiento();
  const carrito = useCarrito();
  const navegar = useNavigate();
  const { pathname } = useLocation();
  const audio = useRef<HTMLAudioElement | null>(null);
  const lista = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const lanzador = useRef<HTMLButtonElement>(null);
  const siguienteId = useRef(Date.now());

  useEffect(() => {
    try {
      sessionStorage.setItem(CLAVE_CHAT, JSON.stringify(mensajes.slice(-40)));
    } catch {
      /* almacenamiento bloqueado: el chat sigue funcionando en esta página */
    }
  }, [mensajes]);

  // Burbuja "¿Te ayudo?" una vez por visita, cuando ya no está el aviso de cookies.
  useEffect(() => {
    if (!consentimiento || abierto || sessionStorage.getItem(CLAVE_BURBUJA)) return;
    const t = setTimeout(() => setBurbuja(true), 4500);
    return () => clearTimeout(t);
  }, [consentimiento, abierto]);

  useEffect(() => {
    lista.current?.scrollTo({ top: lista.current.scrollHeight, behavior: sinMovimiento() ? "auto" : "smooth" });
  }, [mensajes, escribiendo, abierto]);

  const callar = useCallback(() => {
    audio.current?.pause();
    setHablando(false);
  }, []);

  const hablar = useCallback(
    (voz?: Voz) => {
      if (!voz || !sonido) return;
      const a = (audio.current ??= new Audio());
      a.src = `/merky/voz-${voz}.mp3`;
      a.onended = () => setHablando(false);
      a.play().then(() => setHablando(true)).catch(() => setHablando(false));
    },
    [sonido],
  );

  const decir = useCallback((r: Respuesta, conVoz = true) => {
    setMensajes((m) => [...m, { id: ++siguienteId.current, de: "merky", texto: r.texto, r }]);
    if (conVoz) hablar(r.voz);
  }, [hablar]);

  const abrir = useCallback(() => {
    setAbierto(true);
    setBurbuja(false);
    sessionStorage.setItem(CLAVE_BURBUJA, "1");
    registrar("chat_abierto", { pagina: location.pathname });
    if (mensajes.length === 0) {
      const conVideo = !!MEDIA.habla && !sinMovimiento();
      decir(SALUDO, !conVideo); // sin video, el saludo se escucha con el audio
      if (conVideo) setSaludoVideo(true);
    }
    setTimeout(() => campo.current?.focus({ preventScroll: true }), 120);
  }, [mensajes.length, decir]);

  const finSaludo = useCallback(() => {
    setSaludoVideo(false);
    setHablando(false);
  }, []);
  const inicioSaludo = useCallback(() => setHablando(true), []);

  const cerrar = useCallback(() => {
    setAbierto(false);
    setSaludoVideo(false);
    callar();
    lanzador.current?.focus({ preventScroll: true });
  }, [callar]);

  useEffect(() => {
    if (!abierto) return;
    const alTeclear = (e: KeyboardEvent) => e.key === "Escape" && cerrar();
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [abierto, cerrar]);

  // En celular el chat ocupa la pantalla: se bloquea el scroll de la página de atrás.
  useEffect(() => {
    if (!abierto || !esCelular()) return;
    const previo = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previo;
    };
  }, [abierto]);

  const enviar = (entrada: string) => {
    const limpio = entrada.trim().slice(0, 200);
    if (!limpio || escribiendo) return;
    setMensajes((m) => [...m, { id: ++siguienteId.current, de: "tu", texto: limpio }]);
    setTexto("");
    setEscribiendo(true);
    callar();
    const r = responder(limpio);
    registrar("chat_mensaje", { tema: r.tema });
    setTimeout(() => {
      setEscribiendo(false);
      decir(r);
    }, 450 + Math.min(700, r.texto.length * 4));
  };

  const alEnviar = (e: FormEvent) => {
    e.preventDefault();
    enviar(texto);
  };

  const agregar = (p: Producto, talla?: string, color?: string) => {
    carrito.agregar(p, { talla, color });
    const opciones = [talla && `talla ${talla}`, color].filter(Boolean).join(", ");
    decir(respuestaAgregado(p, opciones, carrito.cantidadTotal + 1, carrito.total + p.precio));
  };

  const ejecutar = (a: Accion) => {
    if (a.tipo === "carrito") {
      cerrar();
      carrito.abrir();
    } else if (a.tipo === "ir") {
      if (esCelular()) cerrar();
      navegar(a.a);
    }
  };

  const cambiarSonido = () => {
    const nuevo = !sonido;
    setSonido(nuevo);
    localStorage.setItem(CLAVE_SONIDO, nuevo ? "1" : "0");
    if (!nuevo) callar();
  };

  if (modoMapa()) return null;
  const ultimoMerky = [...mensajes].reverse().find((m) => m.de === "merky");

  return (
    <>
      {/* Lanzador */}
      <div className={`fixed right-4 bottom-4 z-[45] flex items-end gap-3 md:right-6 md:bottom-6 ${abierto ? "max-md:hidden" : ""}`}>
        {burbuja && !abierto && (
          <div className="animate-entrar relative mb-2 max-w-[220px] rounded-2xl rounded-br-md bg-white py-3 pr-9 pl-4 text-sm shadow-[0_18px_50px_-15px_rgba(0,0,0,0.35)] ring-1 ring-linea">
            <p className="font-semibold">¡Hola! Soy Merky 👋</p>
            <p className="mt-0.5 text-gris">¿Te ayudo a encontrar algo?</p>
            <button type="button" onClick={() => { setBurbuja(false); sessionStorage.setItem(CLAVE_BURBUJA, "1"); }} className="absolute top-2 right-2 grid size-6 place-items-center rounded-full text-gris hover:bg-niebla" aria-label="Cerrar mensaje">
              <X size={14} />
            </button>
          </div>
        )}
        <button
          ref={lanzador}
          type="button"
          onClick={abierto ? cerrar : abrir}
          aria-expanded={abierto}
          aria-controls="chat-merky"
          aria-label={abierto ? "Cerrar el asistente Merky" : "Abrir el asistente Merky"}
          className="group relative size-16 shrink-0 rounded-full bg-gradient-to-br from-vino to-rojo p-[3px] shadow-[0_18px_40px_-12px_rgba(107,18,41,0.7)] transition-transform duration-300 hover:-translate-y-1 hover:scale-105 md:size-[72px]"
        >
          {!abierto && <span className="merky-pulso absolute inset-0 rounded-full" aria-hidden="true" />}
          <span className="relative block size-full overflow-hidden rounded-full bg-[#c9c8cf] ring-2 ring-white">
            {abierto ? (
              <span className="grid size-full place-items-center bg-tinta text-white"><X size={26} /></span>
            ) : (
              <MediaMerky video={MEDIA.reposo} imagen={MEDIA.cara} claseVideo={CARA_VIDEO} claseImagen={CARA_IMAGEN} />
            )}
          </span>
          {!abierto && <span className="absolute top-0.5 right-0.5 size-3.5 rounded-full bg-emerald-500 ring-2 ring-white" aria-hidden="true" />}
        </button>
      </div>

      {/* Ventana del chat */}
      {abierto && (
        <div
          id="chat-merky"
          role="dialog"
          aria-labelledby="titulo-merky"
          className="merky-abrir fixed inset-0 z-[65] flex flex-col overflow-hidden bg-white md:inset-auto md:right-6 md:bottom-[7.5rem] md:h-[min(660px,calc(100dvh-9.5rem))] md:w-[400px] md:rounded-[28px] md:shadow-[0_40px_90px_-25px_rgba(0,0,0,0.5)] md:ring-1 md:ring-linea"
        >
          <header className="relative flex items-center gap-3 bg-gradient-to-r from-vino-oscuro via-vino to-[#8a1b33] px-4 py-3.5 text-white">
            <span className={`relative size-12 shrink-0 overflow-hidden rounded-full bg-[#c9c8cf] ring-2 ring-white/80 ${hablando ? "merky-hablando" : ""}`}>
              <MediaMerky video={MEDIA.reposo} imagen={MEDIA.cara} claseVideo={CARA_VIDEO} claseImagen={CARA_IMAGEN} />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="titulo-merky" className="font-display text-lg leading-none font-extrabold tracking-tight uppercase">Merky</h2>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-white/75">
                <span className="size-2 rounded-full bg-emerald-400" aria-hidden="true" />
                {hablando ? "Hablando…" : escribiendo ? "Escribiendo…" : "Asistente de MERKA · en línea"}
              </p>
            </div>
            <button type="button" onClick={cambiarSonido} className="grid size-10 place-items-center rounded-full hover:bg-white/10" aria-label={sonido ? "Silenciar la voz de Merky" : "Activar la voz de Merky"} aria-pressed={!sonido} title={sonido ? "Silenciar" : "Activar voz"}>
              {sonido ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>
            <button type="button" onClick={cerrar} className="grid size-10 place-items-center rounded-full hover:bg-white/10" aria-label="Cerrar el asistente">
              <X size={22} />
            </button>
          </header>

          <div ref={lista} className="flex-1 space-y-3 overflow-y-auto overscroll-contain bg-niebla/70 px-4 py-5" aria-live="polite">
            <Presentacion videoSaludo={saludoVideo ? MEDIA.habla : ""} sonido={sonido} alTerminar={finSaludo} alHablar={inicioSaludo} />

            {mensajes.map((m) =>
              m.de === "tu" ? (
                <div key={m.id} className="flex justify-end">
                  <p className="animate-subir max-w-[80%] rounded-2xl rounded-br-md bg-vino px-4 py-2.5 text-[15px] leading-snug text-white">{m.texto}</p>
                </div>
              ) : (
                <div key={m.id} className="animate-subir space-y-2">
                  <div className="flex items-end gap-2">
                    <img src={MEDIA.cara} alt="" className="size-7 shrink-0 rounded-full bg-[#c9c8cf] object-cover" />
                    <p className="max-w-[85%] rounded-2xl rounded-bl-md bg-white px-4 py-2.5 text-[15px] leading-snug shadow-sm ring-1 ring-linea">{m.texto}</p>
                  </div>
                  {m.r?.productos && (
                    <div className="space-y-2 pl-9">
                      {m.r.productos.map((sku) => porSku.get(sku)).filter((p): p is Producto => !!p).map((p) => (
                        <TarjetaChat key={p.sku} producto={p} colorInicial={m.r?.color} agregar={agregar} alVer={() => esCelular() && cerrar()} />
                      ))}
                    </div>
                  )}
                  {m.r?.eventos && (
                    <div className="space-y-2 pl-9">
                      {m.r.eventos.map((id) => eventos.find((e) => e.id === id)).filter((e) => !!e).map((e) => (
                        <Link key={e.id} to="/eventos" onClick={() => esCelular() && cerrar()} className="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-linea transition-colors hover:ring-vino">
                          <span className="grid w-12 shrink-0 place-items-center rounded-xl bg-vino py-1.5 text-white">
                            <span className="text-lg leading-none font-extrabold">{diaDelMes(e.fecha)}</span>
                            <span className="text-[10px] font-semibold tracking-widest uppercase">{mesCorto(e.fecha)}</span>
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm leading-tight font-semibold">{e.titulo}</span>
                            <span className="mt-0.5 flex items-center gap-1 text-xs text-gris"><CalendarDays size={12} /> {e.tipo}{e.inicio ? ` · ${e.inicio}` : ""}</span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {m.r?.acciones && (
                    <div className="flex flex-wrap gap-2 pl-9">
                      {m.r.acciones.map((a) =>
                        a.tipo === "whatsapp" ? (
                          <a key={a.etiqueta} href={enlaceWhatsApp(a.texto)} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp px-4 py-2 text-xs">{a.etiqueta}</a>
                        ) : (
                          <button key={a.etiqueta} type="button" onClick={() => ejecutar(a)} className="btn btn-contorno px-4 py-2 text-xs">
                            {a.tipo === "carrito" && <ShoppingBag size={14} />} {a.etiqueta} {a.tipo === "ir" && <ArrowRight size={14} />}
                          </button>
                        ),
                      )}
                    </div>
                  )}
                  {m === ultimoMerky && m.r?.sugerencias && !escribiendo && (
                    <div className="flex flex-wrap gap-2 pl-9">
                      {m.r.sugerencias.map((s) => (
                        <button key={s} type="button" onClick={() => enviar(s)} className="rounded-full border border-vino/25 bg-white px-3.5 py-1.5 text-xs font-semibold text-vino transition-colors hover:border-vino hover:bg-vino hover:text-white">
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ),
            )}

            {escribiendo && (
              <div className="flex items-end gap-2" aria-label="Merky está escribiendo">
                <img src={MEDIA.cara} alt="" className="size-7 shrink-0 rounded-full bg-[#c9c8cf] object-cover" />
                <span className="flex gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3.5 ring-1 ring-linea">
                  <span className="merky-punto" />
                  <span className="merky-punto [animation-delay:150ms]" />
                  <span className="merky-punto [animation-delay:300ms]" />
                </span>
              </div>
            )}
          </div>

          <form onSubmit={alEnviar} className="border-t border-linea bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="flex items-center gap-2">
              <label htmlFor="mensaje-merky" className="sr-only">Escribe tu pregunta para Merky</label>
              <input
                ref={campo}
                id="mensaje-merky"
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                placeholder="Pregúntame por un producto, talla o precio…"
                autoComplete="off"
                maxLength={200}
                className="campo rounded-full py-2.5"
              />
              <button type="submit" disabled={!texto.trim() || escribiendo} className="grid size-11 shrink-0 place-items-center rounded-full bg-vino text-white transition-colors hover:bg-vino-oscuro disabled:opacity-40" aria-label="Enviar">
                <Send size={18} />
              </button>
            </div>
            <p className="mt-2 text-center text-[11px] text-gris">
              Asistente automático con datos de la tienda.{" "}
              <Link to="/privacidad" onClick={() => esCelular() && cerrar()} className="underline hover:text-vino">Privacidad</Link>
              {pathname !== "/carrito" && carrito.cantidadTotal > 0 && (
                <> · <button type="button" onClick={() => ejecutar({ tipo: "carrito", etiqueta: "" })} className="font-semibold text-vino underline">Carrito ({carrito.cantidadTotal})</button></>
              )}
            </p>
          </form>
        </div>
      )}
    </>
  );
}

/** Video de Merky si existe (y el visitante no pidió reducir el movimiento); si no, su foto. */
function MediaMerky({ video, imagen, claseVideo, claseImagen }: { video: string; imagen: string; claseVideo: string; claseImagen: string }) {
  if (!video || sinMovimiento()) return <img src={imagen} alt="" className={claseImagen} />;
  return <video src={video} className={claseVideo} autoPlay loop muted playsInline preload="auto" aria-hidden="true" />;
}

/** Tarjeta grande del inicio del chat: Merky saluda (video con voz) o queda en reposo. */
function Presentacion({ videoSaludo, sonido, alTerminar, alHablar }: { videoSaludo: string; sonido: boolean; alTerminar: () => void; alHablar: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = !sonido;
  }, [sonido]);
  // Si el navegador no deja reproducir con sonido, Merky saluda en silencio.
  useEffect(() => {
    const v = ref.current;
    if (!v || !videoSaludo) return;
    v.play().catch(() => {
      v.muted = true;
      v.play().catch(alTerminar);
    });
  }, [videoSaludo, alTerminar]);
  return (
    <div className="mx-auto mb-2 w-44 text-center">
      <div className="relative mx-auto aspect-square w-44 overflow-hidden rounded-[2rem] bg-gradient-to-b from-[#d6d5dc] to-[#bdbcc4] shadow-inner">
        {videoSaludo ? (
          <video
            ref={ref}
            src={videoSaludo}
            poster={MEDIA.posterHabla}
            className="size-full object-cover"
            playsInline
            muted={!sonido}
            onPlay={alHablar}
            onEnded={alTerminar}
            onError={alTerminar}
            aria-label="Merky saluda: ¡Hola! Soy Merky, el asistente de MERKA. ¿En qué puedo ayudarte hoy?"
          />
        ) : (
          <MediaMerky video={MEDIA.reposo} imagen={MEDIA.cuerpo} claseVideo="size-full object-cover" claseImagen="size-full object-cover" />
        )}
      </div>
      <p className="mt-2 text-xs font-semibold tracking-wide text-gris">Merky · Asistente MERKA</p>
    </div>
  );
}

function TarjetaChat({ producto: p, colorInicial, agregar, alVer }: { producto: Producto; colorInicial?: string; agregar: (p: Producto, talla?: string, color?: string) => void; alVer: () => void }) {
  const variasTallas = (p.tallas?.length ?? 0) > 1;
  const [talla, setTalla] = useState<string | undefined>(variasTallas ? undefined : p.tallas?.[0]);
  const [color, setColor] = useState<string | undefined>(p.colores.find((c) => c.nombre === colorInicial)?.nombre ?? p.colores[0]?.nombre);
  const [listo, setListo] = useState(false);
  const falta = variasTallas && !talla;

  return (
    <div className="rounded-2xl bg-white p-3 ring-1 ring-linea">
      <div className="flex gap-3">
        <Link to={`/producto/${p.slug}`} onClick={alVer} className="shrink-0">
          <img src={p.imagen} alt="" className="size-16 rounded-xl bg-foto object-cover" loading="lazy" />
        </Link>
        <div className="min-w-0 flex-1">
          <Link to={`/producto/${p.slug}`} onClick={alVer} className="block text-sm leading-tight font-semibold hover:text-vino">{p.nombre}</Link>
          <p className="mt-0.5 text-sm font-bold text-vino">{dinero(p.precio)}</p>
          {p.colores.length > 1 && (
            <div className="mt-1.5 flex gap-1.5" role="radiogroup" aria-label={`Color de ${p.nombre}`}>
              {p.colores.map((c) => (
                <button
                  key={c.nombre}
                  type="button"
                  role="radio"
                  aria-checked={color === c.nombre}
                  aria-label={c.nombre}
                  title={c.nombre}
                  onClick={() => setColor(c.nombre)}
                  className={`size-5 rounded-full ring-offset-2 transition-shadow ${color === c.nombre ? "ring-2 ring-vino" : "ring-1 ring-tinta/20"}`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      {variasTallas && (
        <div className="mt-2.5 flex gap-1.5" role="radiogroup" aria-label={`Talla de ${p.nombre}`}>
          {p.tallas!.map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={talla === t}
              onClick={() => setTalla(t)}
              className={`min-w-9 rounded-lg px-2 py-1.5 text-xs font-bold transition-colors ${talla === t ? "bg-vino text-white" : "bg-niebla text-tinta hover:bg-vino/10"}`}
            >
              {t}
            </button>
          ))}
        </div>
      )}
      <div className="mt-2.5 grid grid-cols-2 gap-2">
        <Link to={`/producto/${p.slug}`} onClick={alVer} className="btn btn-contorno px-3 py-2 text-xs">Ver detalles</Link>
        <button
          type="button"
          disabled={falta}
          onClick={() => {
            agregar(p, talla, p.colores.length > 1 ? color : undefined);
            setListo(true);
            setTimeout(() => setListo(false), 1600);
          }}
          className="btn btn-primario px-3 py-2 text-xs"
        >
          {listo ? "¡Agregado!" : falta ? "Elige tu talla" : "Agregar"}
        </button>
      </div>
    </div>
  );
}
