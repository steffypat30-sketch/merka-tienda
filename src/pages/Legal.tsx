import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Cookie, FileLock2, Settings2, ShieldCheck, Trash2 } from "lucide-react";
import { tienda } from "../data/tienda";
import { abrirPreferenciasCookies, COOKIES_DEL_SITIO, useConsentimiento } from "../lib/consentimiento";
import { alCambiarEventos, borrarMisDatos, leerEventos } from "../lib/analitica";
import { enlaceWhatsApp } from "../lib/whatsapp";
import { usePagina } from "../lib/seo";

const ACTUALIZADO = "14 de diciembre de 2026";

function Plantilla({ eyebrow, titulo, Icono, indice, children }: { eyebrow: string; titulo: string; Icono: typeof Cookie; indice: { id: string; texto: string }[]; children: React.ReactNode }) {
  return (
    <div className="contenedor py-12 md:py-16">
      <div className="revelar max-w-3xl">
        <p className="eyebrow flex items-center gap-2"><Icono size={14} /> {eyebrow}</p>
        <h1 className="titulo mt-3 text-5xl md:text-7xl">{titulo}<span className="punto">.</span></h1>
        <p className="mt-4 text-gris">Última actualización: {ACTUALIZADO}</p>
      </div>
      <div className="mt-10 grid gap-10 lg:grid-cols-[240px_1fr]">
        <nav aria-label="Contenido" className="hidden lg:block">
          <ol className="sticky top-44 space-y-2 border-l border-linea pl-4 text-sm">
            {indice.map((s, i) => (
              <li key={s.id}><a href={`#${s.id}`} className="text-gris hover:text-vino">{i + 1}. {s.texto}</a></li>
            ))}
          </ol>
        </nav>
        <article className="legal min-w-0 max-w-3xl space-y-10 leading-relaxed text-tinta/85">{children}</article>
      </div>
    </div>
  );
}

function Seccion({ id, n, titulo, children }: { id: string; n: number; titulo: string; children: React.ReactNode }) {
  return (
    <section id={id} className="revelar scroll-mt-44">
      <h2 className="titulo text-3xl text-tinta md:text-4xl"><span className="text-rojo">{String(n).padStart(2, "0")}</span> {titulo}</h2>
      <div className="mt-4 space-y-3 [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_strong]:text-tinta [&_ul]:space-y-1.5">{children}</div>
    </section>
  );
}

function NotaAcademica() {
  return (
    <p className="rounded-2xl bg-niebla p-4 text-xs text-gris">
      Documento de ejemplo elaborado para un proyecto académico de la carrera de Marketing de la ESPOCH. Los procesos descritos corresponden al funcionamiento de esta página de demostración.
    </p>
  );
}

/* ═══════════════════════ POLÍTICA DE PRIVACIDAD ═══════════════════════ */

const INDICE_PRIVACIDAD = [
  { id: "responsable", texto: "Responsable" },
  { id: "datos", texto: "Datos que tratamos" },
  { id: "finalidades", texto: "Para qué los usamos" },
  { id: "base", texto: "Base legal" },
  { id: "destinatarios", texto: "Con quién se comparten" },
  { id: "conservacion", texto: "Cuánto tiempo" },
  { id: "derechos", texto: "Tus derechos" },
  { id: "seguridad", texto: "Seguridad y menores" },
  { id: "cambios", texto: "Cambios" },
];

export function Privacidad() {
  usePagina("Política de privacidad", "Cómo MERKA trata tus datos personales: pedidos por WhatsApp, carrito, analítica y píxel de clics, y cómo ejercer tus derechos.");
  return (
    <Plantilla eyebrow="Legal" titulo="Política de privacidad" Icono={ShieldCheck} indice={INDICE_PRIVACIDAD}>
      <p className="text-lg">
        En MERKA cuidamos tus datos como cuidamos la marca de la carrera. Esta política explica qué datos personales tratamos cuando visitas la tienda o haces un pedido, para qué, y cómo puedes ejercer tus derechos según la <strong>Ley Orgánica de Protección de Datos Personales del Ecuador (LOPDP)</strong>.
      </p>

      <TusDatos />

      <Seccion id="responsable" n={1} titulo="Responsable">
        <p><strong>MERKA · Merch & Marketing</strong>, tienda de productos de la carrera de Marketing de la Escuela Superior Politécnica de Chimborazo (ESPOCH), en {tienda.ciudad}.</p>
        <ul>
          <li>Punto de retiro: {tienda.retiro}.</li>
          <li>Contacto para temas de privacidad: WhatsApp <a className="font-semibold text-vino underline" href={enlaceWhatsApp("Hola MERKA, tengo una consulta sobre mis datos personales:")} target="_blank" rel="noopener noreferrer">{tienda.whatsappVisible}</a> o Instagram <a className="font-semibold text-vino underline" href={tienda.instagram} target="_blank" rel="noopener noreferrer">{tienda.instagramUsuario}</a>.</li>
        </ul>
      </Seccion>

      <Seccion id="datos" n={2} titulo="Datos que tratamos">
        <ul>
          <li><strong>Datos de tu pedido:</strong> nombre, teléfono (opcional), forma de entrega y de pago, y la nota que escribas. Se envían a MERKA por WhatsApp solo cuando tú pulsas “Enviar pedido”. La página no los guarda en ningún servidor.</li>
          <li><strong>Carrito:</strong> los productos, tallas y colores que agregas, guardados en el almacenamiento local de tu dispositivo.</li>
          <li><strong>Datos de navegación (solo si aceptas la analítica):</strong> páginas vistas, productos vistos y agregados al carrito, filtros y búsquedas, tipo de dispositivo y origen de la visita, asociados a un identificador anónimo y aleatorio. Se procesan con Google Analytics y con MERKA Analytics.</li>
          <li><strong>Mensajes al asistente Merky:</strong> se responden dentro de tu navegador y no se envían a ningún servidor. Si aceptas la analítica, solo registramos el tema de la consulta (por ejemplo, «tallas» o «pago»), nunca el texto que escribes.</li>
          <li><strong>Clics (solo si aceptas marketing):</strong> el elemento en el que haces clic y su posición en la página, para construir mapas de calor, y la campaña desde la que llegaste (por ejemplo, Instagram o TikTok).</li>
        </ul>
        <p>No pedimos ni guardamos datos de tarjetas, contraseñas, correo electrónico ni tu ubicación precisa.</p>
      </Seccion>

      <Seccion id="finalidades" n={3} titulo="Para qué los usamos">
        <ul>
          <li>Confirmar tu pedido, el stock, la talla y coordinar el pago y la entrega.</li>
          <li>Responder tus preguntas por WhatsApp o redes sociales.</li>
          <li>Entender qué productos y secciones interesan más y dónde se hace clic, para mejorar el diseño de la tienda.</li>
          <li>Medir qué campañas en redes sociales traen más visitas y pedidos.</li>
        </ul>
        <p>No vendemos tus datos ni los usamos para tomar decisiones automatizadas que te afecten.</p>
      </Seccion>

      <Seccion id="base" n={4} titulo="Base legal">
        <ul>
          <li><strong>Tu consentimiento</strong> para la analítica (Google Analytics y MERKA Analytics) y el píxel de clics. Lo das en el aviso de cookies y puedes retirarlo en cualquier momento.</li>
          <li><strong>La gestión de tu pedido</strong>, que tú mismo solicitas, para los datos que nos envías por WhatsApp.</li>
        </ul>
      </Seccion>

      <Seccion id="destinatarios" n={5} titulo="Con quién se comparten">
        <ul>
          <li><strong>WhatsApp (Meta):</strong> es el canal por el que nos envías tu pedido. Al usarlo aplican también sus propias condiciones y política de privacidad.</li>
          <li><strong>Cloudflare:</strong> aloja la página y puede procesar datos técnicos de conexión (como la dirección IP) para entregarla de forma rápida y segura.</li>
          <li><strong>Google (Google Analytics):</strong> solo si aceptas la analítica, recibe las páginas que ves y los eventos de la tienda para darnos estadísticas. Google usa tu dirección IP para estimar la ciudad o el país y no la guarda. Puede tratar los datos fuera del Ecuador, con las garantías de sus términos de tratamiento de datos. No usamos Google Analytics para publicidad.</li>
        </ul>
        <p>Los clics del Píxel MERKA y los mensajes al asistente se quedan en tu navegador y no se envían a terceros.</p>
      </Seccion>

      <Seccion id="conservacion" n={6} titulo="Cuánto tiempo los conservamos">
        <ul>
          <li>Conversaciones de pedidos: hasta 12 meses, para atender cambios o reclamos.</li>
          <li>Datos de analítica y clics en tu navegador: 90 días; después se eliminan automáticamente.</li>
          <li>Datos en Google Analytics: 2 meses, el plazo mínimo que ofrece Google para los informes detallados.</li>
          <li>Cookies: el tiempo indicado en la <Link to="/cookies" className="font-semibold text-vino underline">política de cookies</Link>.</li>
        </ul>
      </Seccion>

      <Seccion id="derechos" n={7} titulo="Tus derechos">
        <p>Según la LOPDP puedes ejercer en cualquier momento tus derechos de:</p>
        <ul>
          <li><strong>Acceso</strong> a tus datos y a saber cómo los tratamos.</li>
          <li><strong>Rectificación y actualización</strong> de datos inexactos.</li>
          <li><strong>Eliminación</strong> de tus datos.</li>
          <li><strong>Oposición</strong> y <strong>suspensión</strong> del tratamiento.</li>
          <li><strong>Portabilidad</strong> de tus datos.</li>
          <li><strong>Revocar tu consentimiento</strong> para la analítica y el píxel, sin afectar lo realizado antes.</li>
        </ul>
        <p>Escríbenos por WhatsApp indicando tu solicitud; te responderemos en un plazo máximo de 15 días. Si consideras que no atendimos tu pedido, puedes acudir a la Superintendencia de Protección de Datos Personales.</p>
      </Seccion>

      <Seccion id="seguridad" n={8} titulo="Seguridad y menores de edad">
        <p>La página funciona con conexión cifrada (HTTPS), pide solo los datos necesarios y nunca solicita datos de tarjetas. La tienda está dirigida a estudiantes universitarios; si eres menor de edad, haz tu pedido con autorización de tu representante.</p>
      </Seccion>

      <Seccion id="cambios" n={9} titulo="Cambios a esta política">
        <p>Si cambiamos esta política, publicaremos la nueva versión en esta página con su fecha de actualización. Si el cambio afecta a lo que aceptaste, te volveremos a pedir tu consentimiento.</p>
      </Seccion>

      <NotaAcademica />
    </Plantilla>
  );
}

/* ═════════════════════════ POLÍTICA DE COOKIES ═════════════════════════ */

const INDICE_COOKIES = [
  { id: "que-son", texto: "Qué son las cookies" },
  { id: "cuales", texto: "Cookies que usamos" },
  { id: "pixel", texto: "Analítica y píxel" },
  { id: "gestionar", texto: "Cómo gestionarlas" },
];

export function Cookies() {
  usePagina("Política de cookies", "Qué cookies usa la tienda MERKA, para qué sirven, cuánto duran y cómo cambiar tus preferencias.");
  return (
    <Plantilla eyebrow="Legal" titulo="Política de cookies" Icono={Cookie} indice={INDICE_COOKIES}>
      <p className="text-lg">Esta política explica qué cookies y tecnologías similares usa la tienda MERKA y cómo puedes aceptarlas, rechazarlas o cambiar tu elección.</p>

      <TusDatos />

      <Seccion id="que-son" n={1} titulo="Qué son las cookies">
        <p>Las cookies son pequeños archivos que una página guarda en tu navegador. El almacenamiento local funciona de forma parecida y lo usamos para guardar tu carrito. Algunas son necesarias para que la tienda funcione y otras solo se activan si nos das permiso.</p>
      </Seccion>

      <Seccion id="cuales" n={2} titulo="Cookies que usamos">
        <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
          <table className="w-full min-w-[560px] overflow-hidden rounded-2xl text-left text-sm ring-1 ring-linea">
            <thead className="bg-tinta text-white">
              <tr>
                <th className="px-4 py-3 font-semibold">Nombre</th>
                <th className="px-4 py-3 font-semibold">Tipo</th>
                <th className="px-4 py-3 font-semibold">Duración</th>
                <th className="px-4 py-3 font-semibold">Para qué sirve</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-linea bg-white">
              {COOKIES_DEL_SITIO.map((c) => (
                <tr key={c.nombre}>
                  <td className="px-4 py-3 font-mono text-xs">{c.nombre}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${c.tipo === "Necesaria" ? "bg-niebla text-gris" : c.tipo === "Analítica" ? "bg-vino/10 text-vino" : "bg-rojo/10 text-rojo"}`}>{c.tipo}</span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">{c.duracion}</td>
                  <td className="px-4 py-3 text-gris">{c.para}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>Las cookies <code>_ga</code> y <code>_ga_1VEF8ENXGJ</code> son de Google Analytics y solo se crean si aceptas la analítica. Si abres un enlace a WhatsApp, Instagram o TikTok, esas plataformas aplican sus propias cookies.</p>
      </Seccion>

      <Seccion id="pixel" n={3} titulo="Google Analytics, MERKA Analytics y Píxel MERKA">
        <p><strong>MERKA Analytics</strong> cuenta visitas, páginas vistas y eventos de compra (ver un producto, agregarlo al carrito, enviar el pedido). El <strong>Píxel MERKA</strong> registra dónde haces clic para construir mapas de calor y de qué campaña llegaste.</p>
        <p>Ambos son propios de MERKA, funcionan solo con tu permiso y guardan los datos en tu navegador durante 90 días. Puedes ver un ejemplo de lo que miden en el <Link to="/analitica" className="font-semibold text-vino underline">panel de analítica</Link>.</p>
        <p>Con el mismo permiso de analítica, las páginas vistas y los eventos de compra se envían también a <strong>Google Analytics 4</strong>, donde el equipo de MERKA ve los informes. Lo configuramos sin señales de publicidad y con las opciones para compartir datos con Google desactivadas. Los clics del píxel no se envían a Google.</p>
      </Seccion>

      <Seccion id="gestionar" n={4} titulo="Cómo gestionarlas">
        <ul>
          <li>Desde el botón <strong>“Configurar cookies”</strong> del pie de página, o aquí mismo.</li>
          <li>Desde la configuración de tu navegador, donde puedes borrar o bloquear cookies. Si bloqueas las necesarias, el carrito puede dejar de funcionar.</li>
        </ul>
        <button type="button" onClick={abrirPreferenciasCookies} className="btn btn-primario mt-2"><Settings2 /> Configurar cookies</button>
      </Seccion>

      <NotaAcademica />
    </Plantilla>
  );
}

/** Estado del consentimiento y datos guardados en este navegador, con acceso directo a borrarlos. */
function TusDatos() {
  const consentimiento = useConsentimiento();
  const [eventos, setEventos] = useState(0);
  useEffect(() => {
    const leer = () => setEventos(leerEventos().length);
    leer();
    return alCambiarEventos(leer);
  }, []);
  const estado = !consentimiento ? "Aún no has elegido" : consentimiento.analitica && consentimiento.marketing ? "Aceptaste todas" : consentimiento.analitica ? "Solo analítica" : "Solo las necesarias";

  return (
    <div className="revelar grid gap-4 rounded-3xl bg-tinta p-6 text-white md:grid-cols-[1fr_auto] md:items-center md:p-8">
      <div>
        <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-white/60 uppercase"><FileLock2 size={14} /> Tus datos en este navegador</p>
        <p className="titulo mt-2 text-3xl">{estado}</p>
        <p className="mt-1 text-sm text-white/70">{eventos} {eventos === 1 ? "evento registrado" : "eventos registrados"} por MERKA Analytics en este dispositivo.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={abrirPreferenciasCookies} className="btn btn-claro"><Settings2 /> Cambiar preferencias</button>
        <button type="button" onClick={borrarMisDatos} disabled={!eventos} className="btn border border-white/25 text-white hover:bg-white/10"><Trash2 /> Borrar mis datos</button>
      </div>
    </div>
  );
}
