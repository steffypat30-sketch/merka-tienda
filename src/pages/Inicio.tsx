import { Link } from "react-router";
import { ArrowDown, ArrowRight, ArrowUpRight, MapPin, MessageCircle, Plus, ShoppingBag, Sparkles } from "lucide-react";
import { categorias, productos, productosDe, buscarProducto } from "../data/productos";
import { eventos } from "../data/eventos";
import { tienda } from "../data/tienda";
import { ProductoCard } from "../components/ProductoCard";
import { EventoCard } from "../components/EventoCard";
import { BandaChimborazo } from "../components/BandaChimborazo";
import { iconoDe, IconoInstagram, IconoTikTok, IconoWhatsApp } from "../components/Iconos";
import { dinero, diasHasta } from "../lib/formato";
import { enlaceWhatsApp } from "../lib/whatsapp";
import { usePagina } from "../lib/seo";

export const preguntas = [
  { p: "¿Cómo hago mi pedido?", r: "Agrega los productos al carrito, elige talla y color si aplica, completa tus datos y envía el pedido por WhatsApp. Te respondemos para confirmar disponibilidad y coordinar el pago." },
  { p: "¿Cómo pago?", r: "Por transferencia bancaria o en efectivo al retirar. El pago se coordina por WhatsApp: en esta página nunca te pedimos datos de tarjeta." },
  { p: "¿Dónde retiro mis productos?", r: `En la ${tienda.retiro}, en Riobamba. Si necesitas otro punto de la ciudad, escríbenos y lo coordinamos.` },
  { p: "¿Cómo elijo mi talla?", r: "Las prendas son de corte unisex en tallas S, M, L y XL. Si tienes dudas entre dos tallas, escríbenos por WhatsApp antes de confirmar y te ayudamos." },
  { p: "¿Hay stock de todos los productos?", r: "Cada producto muestra las unidades disponibles. Igual confirmamos tu pedido por WhatsApp antes de cerrarlo." },
  { p: "¿Puedo cambiar una prenda si no me queda?", r: "Escríbenos por WhatsApp y te ayudamos a coordinar el cambio según la disponibilidad de tallas." },
];

export default function Inicio() {
  usePagina(null, "Tienda en línea de MERKA: camisetas, hoodies, gorras, mochilas, agendas, termos y más con la identidad de Marketing ESPOCH. Pide por WhatsApp y retira en la facultad.");
  const favoritos = productos.filter((p) => p.destacado);
  const proximos = eventos.filter((e) => diasHasta(e.fecha) >= 0).slice(0, 3);
  const hoodie = buscarProducto("hoodie-universitario")!;

  return (
    <>
      {/* PORTADA */}
      <section id="inicio" className="contenedor grid items-center gap-12 py-12 md:grid-cols-[1.05fr_1fr] md:py-20">
        <div className="animate-subir">
          <p className="eyebrow flex items-center gap-2"><span className="size-2 rounded-full bg-rojo" /> De Marketing. Para Marketing.</p>
          <h1 className="titulo mt-5 text-[3.6rem] sm:text-7xl lg:text-[6.2rem]">
            Lleva tu<br />carrera <span className="text-rojo">contigo.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-tinta/80">
            El merch oficial de la carrera de Marketing de la ESPOCH. Ropa, accesorios, papelería y más con precios para estudiantes.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/tienda" className="btn btn-primario px-7 py-3.5">Comprar ahora <ArrowUpRight /></Link>
            <a href="#secciones" className="btn btn-contorno px-7 py-3.5">Ver secciones <ArrowDown /></a>
          </div>
          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-linea pt-6">
            <div><dt className="text-xs text-gris">Productos</dt><dd className="titulo text-4xl">{productos.length}</dd></div>
            <div><dt className="text-xs text-gris">Secciones</dt><dd className="titulo text-4xl">{categorias.length}</dd></div>
            <div><dt className="text-xs text-gris">Desde</dt><dd className="titulo text-4xl">{dinero(Math.min(...productos.map((p) => p.precio)))}</dd></div>
          </dl>
        </div>

        <div className="relative animate-subir [animation-delay:120ms]">
          <div className="overflow-hidden rounded-[2rem] bg-foto">
            <img src="/fotos/portada.webp" alt="Estudiantes de Marketing ESPOCH con hoodies MKT en el campus" width={1264} height={848} fetchPriority="high" className="aspect-[4/3.4] w-full object-cover" />
          </div>
          <div className="sticker-flotante absolute -top-5 -right-2 grid size-28 place-items-center rounded-full bg-rojo text-center text-white shadow-lg md:-right-5">
            <span className="titulo text-2xl leading-none"><Sparkles size={18} className="mx-auto mb-1" />100%<br /><span className="font-sans text-[9px] font-bold tracking-widest">ESPÍRITU MKT</span></span>
          </div>
          <Link to={`/producto/${hoodie.slug}`} className="absolute -bottom-6 left-4 flex items-center gap-4 rounded-2xl bg-white py-3 pr-3 pl-5 shadow-xl transition-transform hover:-translate-y-0.5 md:left-8">
            <div>
              <span className="block text-[10px] font-semibold tracking-[0.2em] text-gris uppercase">El favorito del campus</span>
              <strong className="titulo text-xl">{hoodie.nombre}</strong>
            </div>
            <span className="rounded-xl bg-vino px-3 py-2 text-sm font-bold text-white">{dinero(hoodie.precio)}</span>
          </Link>
        </div>
      </section>

      <div className="mt-6"><BandaChimborazo /></div>

      {/* SECCIONES */}
      <section id="secciones" className="contenedor py-20">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Encuentra lo tuyo</p>
            <h2 className="titulo-seccion mt-3">Compra por sección<span className="punto">.</span></h2>
          </div>
          <Link to="/tienda" className="flex items-center gap-1.5 text-sm font-semibold text-vino hover:underline">Ver todo el catálogo <ArrowRight size={16} /></Link>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categorias.map((c, i) => {
            const Icono = iconoDe(c.icono);
            return (
              <Link
                key={c.slug}
                to={`/tienda?categoria=${c.slug}`}
                className={`group flex flex-col justify-between rounded-3xl p-6 transition-transform hover:-translate-y-1 ${i === 0 ? "bg-vino text-white lg:row-span-1" : "bg-niebla"}`}
              >
                <div className="flex items-start justify-between">
                  <span className={`grid size-14 place-items-center rounded-2xl ${i === 0 ? "bg-white/12" : "bg-white"}`}>
                    <Icono size={26} strokeWidth={1.6} className={i === 0 ? "text-white" : "text-vino"} />
                  </span>
                  <ArrowUpRight size={20} className="opacity-40 transition-opacity group-hover:opacity-100" />
                </div>
                <div className="mt-10">
                  <h3 className="titulo text-3xl">{c.nombre}</h3>
                  <p className={`mt-1 text-sm ${i === 0 ? "text-white/70" : "text-gris"}`}>{productosDe(c.slug).length} productos</p>
                  <p className={`mt-3 text-sm leading-relaxed ${i === 0 ? "text-white/80" : "text-tinta/70"}`}>{c.descripcion}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FAVORITOS */}
      <section className="bg-niebla py-20">
        <div className="contenedor">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Hecho para tu día a día</p>
              <h2 className="titulo-seccion mt-3">Los favoritos<span className="punto">.</span></h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-gris">Los productos que más se ven en el campus. Precios para estudiantes de la ESPOCH: presenta tu carné al retirar.</p>
          </div>
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {favoritos.map((p, i) => <ProductoCard key={p.sku} producto={p} indice={i} />)}
          </div>
          <div className="mt-12 text-center">
            <Link to="/tienda" className="btn btn-primario px-8 py-3.5">Ver los {productos.length} productos <ArrowRight /></Link>
          </div>
        </div>
      </section>

      {/* BANNER HOODIE */}
      <section className="contenedor py-20">
        <div className="grid overflow-hidden rounded-[2rem] bg-tinta text-white md:grid-cols-2">
          <div className="flex flex-col justify-center p-8 md:p-14">
            <p className="eyebrow text-white/60">Colección ropa</p>
            <h2 className="titulo mt-4 text-5xl md:text-7xl">El hoodie<br />de la <span className="text-rojo">carrera.</span></h2>
            <p className="mt-5 max-w-md leading-relaxed text-white/75">Rojo, azul marino o negro. Tallas S a XL, corte unisex. El que ves en las fotos del campus.</p>
            <div className="mt-6 flex gap-2" aria-label="Colores disponibles">
              {hoodie.colores.map((c) => <span key={c.nombre} title={c.nombre} className="size-7 rounded-full ring-2 ring-white/30" style={{ background: c.hex }} />)}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={`/producto/${hoodie.slug}`} className="btn btn-rojo px-7 py-3.5">Elegir mi talla <Plus /></Link>
              <Link to="/tienda?categoria=ropa" className="btn border border-white/25 text-white hover:bg-white/10">Ver toda la ropa</Link>
            </div>
          </div>
          <img src="/fotos/hoodie.webp" alt="Estudiante con hoodie rojo MKT Marketing ESPOCH" loading="lazy" className="h-full max-h-[560px] w-full object-cover" />
        </div>
      </section>

      {/* EVENTOS */}
      <section className="border-y border-linea bg-white py-20">
        <div className="contenedor">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Agenda MERKA</p>
              <h2 className="titulo-seccion mt-3">Próximos eventos<span className="punto">.</span></h2>
            </div>
            <Link to="/eventos" className="flex items-center gap-1.5 text-sm font-semibold text-vino hover:underline">Ver todos los eventos <ArrowRight size={16} /></Link>
          </div>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {proximos.map((e) => (
              <Link key={e.id} to={`/eventos#${e.id}`} className="block transition-transform hover:-translate-y-1">
                <EventoCard evento={e} compacto />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CÓMO COMPRAR */}
      <section id="como-comprar" className="contenedor py-20">
        <p className="eyebrow">Sin complicaciones</p>
        <h2 className="titulo-seccion mt-3">De aquí a tu mochila<span className="punto">.</span></h2>
        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {[
            { n: "01", Icono: ShoppingBag, t: "Arma tu pedido", d: "Elige tus productos, talla y color, y agrégalos al carrito." },
            { n: "02", Icono: MessageCircle, t: "Envíalo por WhatsApp", d: "Completa tus datos y envía el pedido. Confirmamos stock y coordinamos el pago." },
            { n: "03", Icono: MapPin, t: "Retira en la facultad", d: `Pasa por la ${tienda.retiro} con tu carné y llévate tu MERKA.` },
          ].map(({ n, Icono, t, d }) => (
            <article key={n} className="relative border-t-2 border-tinta pt-6">
              <span className="titulo text-6xl text-rojo">{n}</span>
              <Icono className="absolute top-8 right-0 text-vino" size={28} strokeWidth={1.6} />
              <h3 className="titulo mt-3 text-3xl">{t}</h3>
              <p className="mt-2 leading-relaxed text-gris">{d}</p>
            </article>
          ))}
        </div>
      </section>

      {/* PREGUNTAS */}
      <section id="preguntas" className="bg-niebla py-20">
        <div className="contenedor grid gap-10 md:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="eyebrow">Resolvemos tus dudas</p>
            <h2 className="titulo-seccion mt-3">Preguntas frecuentes<span className="punto">.</span></h2>
            <p className="mt-5 leading-relaxed text-gris">¿No encuentras tu respuesta? Escríbenos y te contestamos.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <a href={enlaceWhatsApp("Hola MERKA, tengo una pregunta:")} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp"><IconoWhatsApp /> WhatsApp</a>
              <a href={tienda.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-contorno"><IconoInstagram /> Instagram</a>
              <a href={tienda.tiktok} target="_blank" rel="noopener noreferrer" className="btn btn-contorno"><IconoTikTok /> TikTok</a>
            </div>
          </div>
          <div className="divide-y divide-linea rounded-3xl bg-white px-6">
            {preguntas.map((f) => (
              <details key={f.p} className="group py-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-semibold">
                  {f.p}
                  <Plus size={20} className="shrink-0 text-vino transition-transform group-open:rotate-45" />
                </summary>
                <p className="mt-3 pr-8 leading-relaxed text-gris">{f.r}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
