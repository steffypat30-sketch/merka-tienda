import { Link } from "react-router";
import { ArrowDown, ArrowRight, ArrowUpRight, MapPin, MessageCircle, Plus, ShoppingBag, Sparkles } from "lucide-react";
import { categorias, productos, buscarProducto } from "../data/productos";
import { eventos } from "../data/eventos";
import { tienda } from "../data/tienda";
import { ProductoCard } from "../components/ProductoCard";
import { EventoCard } from "../components/EventoCard";
import { BandaChimborazo } from "../components/BandaChimborazo";
import { IconoInstagram, IconoTikTok, IconoWhatsApp } from "../components/Iconos";
import { TarjetaSeccion } from "../components/TarjetaSeccion";
import { CintaProductos } from "../components/CintaProductos";
import { Contador } from "../components/Contador";
import { retraso } from "../lib/revelar";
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
  const termo = buscarProducto("termo-de-acero")!;

  return (
    <>
      {/* PORTADA */}
      <section id="inicio" className="contenedor grid items-center gap-12 py-12 md:grid-cols-[1.05fr_1fr] md:py-20">
        <div>
          <p className="eyebrow animate-subir flex items-center gap-2"><span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-rojo opacity-60" /><span className="relative size-2 rounded-full bg-rojo" /></span> De Marketing. Para Marketing.</p>
          <h1 className="titulo mt-5 text-[3.6rem] sm:text-7xl lg:text-[6.2rem]">
            <span className="linea-mascara"><span style={retraso(80)}>Lleva tu</span></span>
            <span className="linea-mascara"><span style={retraso(200)}>carrera <span className="text-rojo">contigo.</span></span></span>
          </h1>
          <p className="animate-subir mt-6 max-w-lg text-lg leading-relaxed text-tinta/80 [animation-delay:380ms]">
            El merch oficial de la carrera de Marketing de la ESPOCH. Ropa, accesorios, papelería y más con precios para estudiantes.
          </p>
          <div className="animate-subir mt-8 flex flex-wrap gap-3 [animation-delay:480ms]">
            <Link to="/tienda" className="btn btn-primario group px-7 py-3.5 hover:shadow-[0_14px_30px_-14px_rgba(107,18,41,0.9)]">Comprar ahora <ArrowUpRight className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></Link>
            <a href="#secciones" className="btn btn-contorno px-7 py-3.5">Ver secciones <ArrowDown /></a>
          </div>
          <dl className="animate-subir mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-linea pt-6 [animation-delay:580ms]">
            <div><dt className="text-xs text-gris">Productos</dt><dd className="titulo text-4xl"><Contador valor={productos.length} /></dd></div>
            <div><dt className="text-xs text-gris">Secciones</dt><dd className="titulo text-4xl"><Contador valor={categorias.length} /></dd></div>
            <div><dt className="text-xs text-gris">Desde</dt><dd className="titulo text-4xl"><Contador valor={Math.min(...productos.map((p) => p.precio))} formato={dinero} /></dd></div>
          </dl>
        </div>

        <div className="relative animate-subir [animation-delay:150ms]">
          <div className="group overflow-hidden rounded-[2rem] bg-foto">
            <img src="/fotos/portada.webp" alt="Estudiantes de Marketing ESPOCH con hoodies MKT en el campus" width={1264} height={848} fetchPriority="high" className="aspect-[4/3.4] w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]" />
          </div>
          <Link to={`/producto/${termo.slug}`} className="animate-flotar-suave absolute top-1/3 -left-4 hidden items-center gap-3 rounded-2xl bg-white/95 p-2 pr-4 shadow-xl backdrop-blur md:flex lg:-left-10">
            <img src={termo.imagen} alt="" className="size-14 rounded-xl bg-foto object-cover" />
            <span>
              <span className="block text-[10px] font-semibold tracking-[0.18em] text-gris uppercase">Favorito MERKA</span>
              <strong className="text-sm">{termo.nombre}</strong> <span className="text-sm font-bold text-vino">{dinero(termo.precio)}</span>
            </span>
          </Link>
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
          <div className="revelar">
            <p className="eyebrow">Encuentra lo tuyo</p>
            <h2 className="titulo-seccion mt-3">Compra por sección<span className="punto">.</span></h2>
            <p className="mt-3 max-w-md text-sm text-gris">Pasa el mouse sobre cada sección (o tócala en el celular) para ver sus productos.</p>
          </div>
          <Link to="/tienda" className="flex items-center gap-1.5 text-sm font-semibold text-vino hover:underline">Ver todo el catálogo <ArrowRight size={16} /></Link>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {categorias.map((c, i) => (
            <div key={c.slug} className={`revelar ${i < 3 ? "lg:col-span-2" : "lg:col-span-3"} ${i === categorias.length - 1 ? "sm:col-span-2 lg:col-span-3" : ""}`} style={retraso(i * 90)}>
              <TarjetaSeccion categoria={c} destacada={i === 0} />
            </div>
          ))}
        </div>
      </section>

      {/* TODA LA COLECCIÓN */}
      <section className="relative overflow-hidden bg-tinta py-20 text-white">
        <div className="pointer-events-none absolute -top-40 left-1/4 size-[28rem] rounded-full bg-vino/50 blur-3xl" aria-hidden="true" />
        <div className="contenedor relative flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="revelar">
            <p className="eyebrow text-white/60">{productos.length} productos, una identidad</p>
            <h2 className="titulo-seccion mt-3">Toda la colección<span className="punto">.</span></h2>
          </div>
          <Link to="/tienda" className="revelar group flex items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-white">
            Ir a la tienda <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="revelar relative mt-10"><CintaProductos /></div>
      </section>

      {/* FAVORITOS */}
      <section className="bg-niebla py-20">
        <div className="contenedor">
          <div className="revelar flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Hecho para tu día a día</p>
              <h2 className="titulo-seccion mt-3">Los favoritos<span className="punto">.</span></h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-gris">Los productos que más se ven en el campus. Precios para estudiantes de la ESPOCH: presenta tu carné al retirar.</p>
          </div>
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {favoritos.map((p, i) => <ProductoCard key={p.sku} producto={p} indice={i} className="revelar" style={retraso((i % 3) * 110)} />)}
          </div>
          <div className="mt-12 text-center">
            <Link to="/tienda" className="btn btn-primario px-8 py-3.5">Ver los {productos.length} productos <ArrowRight /></Link>
          </div>
        </div>
      </section>

      {/* BANNER HOODIE */}
      <section className="contenedor py-20">
        <div className="revelar group/banner grid overflow-hidden rounded-[2rem] bg-tinta text-white md:grid-cols-2">
          <div className="flex flex-col justify-center p-8 md:p-14">
            <p className="eyebrow text-white/60">Colección ropa</p>
            <h2 className="titulo mt-4 text-5xl md:text-7xl">El hoodie<br />de la <span className="text-rojo">carrera.</span></h2>
            <p className="mt-5 max-w-md leading-relaxed text-white/75">Rojo, azul marino o negro. Tallas S a XL, corte unisex. El que ves en las fotos del campus.</p>
            <div className="mt-6 flex gap-2" aria-label="Colores disponibles">
              {hoodie.colores.map((c) => <span key={c.nombre} title={c.nombre} className="size-7 rounded-full ring-2 ring-white/30 transition-transform duration-300 hover:scale-125" style={{ background: c.hex }} />)}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={`/producto/${hoodie.slug}`} className="btn btn-rojo px-7 py-3.5">Elegir mi talla <Plus /></Link>
              <Link to="/tienda?categoria=ropa" className="btn border border-white/25 text-white hover:bg-white/10">Ver toda la ropa</Link>
            </div>
          </div>
          <div className="overflow-hidden"><img src="/fotos/hoodie.webp" alt="Estudiante con hoodie rojo MKT Marketing ESPOCH" loading="lazy" className="h-full max-h-[560px] w-full object-cover transition-transform duration-[1.2s] ease-out group-hover/banner:scale-105" /></div>
        </div>
      </section>

      {/* EVENTOS */}
      <section className="border-y border-linea bg-white py-20">
        <div className="contenedor">
          <div className="revelar flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Agenda MERKA</p>
              <h2 className="titulo-seccion mt-3">Próximos eventos<span className="punto">.</span></h2>
            </div>
            <Link to="/eventos" className="flex items-center gap-1.5 text-sm font-semibold text-vino hover:underline">Ver todos los eventos <ArrowRight size={16} /></Link>
          </div>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {proximos.map((e, i) => (
              <Link key={e.id} to={`/eventos#${e.id}`} className="revelar block transition-[translate,box-shadow] duration-300 hover:-translate-y-1.5" style={retraso(i * 110)}>
                <EventoCard evento={e} compacto />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CÓMO COMPRAR */}
      <section id="como-comprar" className="contenedor py-20">
        <div className="revelar">
          <p className="eyebrow">Sin complicaciones</p>
          <h2 className="titulo-seccion mt-3">De aquí a tu mochila<span className="punto">.</span></h2>
        </div>
        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {[
            { n: "01", Icono: ShoppingBag, t: "Arma tu pedido", d: "Elige tus productos, talla y color, y agrégalos al carrito." },
            { n: "02", Icono: MessageCircle, t: "Envíalo por WhatsApp", d: "Completa tus datos y envía el pedido. Confirmamos stock y coordinamos el pago." },
            { n: "03", Icono: MapPin, t: "Retira en la facultad", d: `Pasa por la ${tienda.retiro} con tu carné y llévate tu MERKA.` },
          ].map(({ n, Icono, t, d }, i) => (
            <article key={n} className="revelar group relative border-t-2 border-tinta pt-6" style={retraso(i * 140)}>
              <span className="absolute -top-0.5 left-0 h-0.5 w-0 bg-rojo transition-all duration-700 group-hover:w-full" aria-hidden="true" />
              <span className="titulo text-6xl text-rojo transition-transform duration-500 group-hover:-translate-y-1 inline-block">{n}</span>
              <Icono className="absolute top-8 right-0 text-vino transition-transform duration-500 group-hover:scale-125 group-hover:-rotate-6" size={28} strokeWidth={1.6} />
              <h3 className="titulo mt-3 text-3xl">{t}</h3>
              <p className="mt-2 leading-relaxed text-gris">{d}</p>
            </article>
          ))}
        </div>
      </section>

      {/* PREGUNTAS */}
      <section id="preguntas" className="bg-niebla py-20">
        <div className="contenedor grid gap-10 md:grid-cols-[1fr_1.6fr]">
          <div className="revelar">
            <p className="eyebrow">Resolvemos tus dudas</p>
            <h2 className="titulo-seccion mt-3">Preguntas frecuentes<span className="punto">.</span></h2>
            <p className="mt-5 leading-relaxed text-gris">¿No encuentras tu respuesta? Escríbenos y te contestamos.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <a href={enlaceWhatsApp("Hola MERKA, tengo una pregunta:")} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp"><IconoWhatsApp /> WhatsApp</a>
              <a href={tienda.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-contorno"><IconoInstagram /> Instagram</a>
              <a href={tienda.tiktok} target="_blank" rel="noopener noreferrer" className="btn btn-contorno"><IconoTikTok /> TikTok</a>
            </div>
          </div>
          <div className="revelar divide-y divide-linea rounded-3xl bg-white px-6" style={retraso(120)}>
            {preguntas.map((f) => (
              <details key={f.p} className="acordeon group py-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-semibold transition-colors hover:text-vino">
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
