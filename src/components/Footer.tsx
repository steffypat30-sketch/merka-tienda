import { Link } from "react-router";
import { ArrowUpRight, MapPin } from "lucide-react";
import { categorias } from "../data/productos";
import { tienda } from "../data/tienda";
import { enlaceWhatsApp } from "../lib/whatsapp";
import { abrirPreferenciasCookies } from "../lib/consentimiento";
import { IconoInstagram, IconoTikTok, IconoWhatsApp } from "./Iconos";

export function Footer() {
  return (
    <footer id="contacto" className="bg-tinta text-white">
      <div className="contenedor grid gap-12 py-16 md:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div>
          <Link to="/" aria-label="MERKA, ir al inicio" className="inline-block rounded-xl bg-white px-4 py-3">
            <img src="/fotos/merka-logo.webp" alt="MERKA — Merch & Marketing" width={1263} height={323} loading="lazy" className="h-9 w-auto" />
          </Link>
          <p className="titulo mt-6 text-3xl leading-tight">
            La carrera se vive.<br /><span className="text-white/45">También se lleva.</span>
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold tracking-[0.2em] text-white/50 uppercase">Secciones</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categorias.map((c) => (
              <li key={c.slug}><Link to={`/tienda?categoria=${c.slug}`} className="text-white/80 hover:text-white">{c.nombre}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold tracking-[0.2em] text-white/50 uppercase">MERKA</h2>
          <p className="mt-4 text-xs leading-relaxed text-white/50">Precios en dólares (USD). Pedidos y pagos se confirman por WhatsApp.</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/tienda" className="text-white/80 hover:text-white">Tienda</Link></li>
            <li><Link to="/eventos" className="text-white/80 hover:text-white">Eventos</Link></li>
            <li><Link to="/blog" className="text-white/80 hover:text-white">Blog</Link></li>
            <li><Link to="/carrito" className="text-white/80 hover:text-white">Mi carrito</Link></li>
            <li><Link to="/#preguntas" className="text-white/80 hover:text-white">Preguntas frecuentes</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold tracking-[0.2em] text-white/50 uppercase">Contacto</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a href={enlaceWhatsApp()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-white/85 hover:text-white">
                <IconoWhatsApp /> {tienda.whatsappVisible} <ArrowUpRight size={14} />
              </a>
            </li>
            <li>
              <a href={tienda.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-white/85 hover:text-white">
                <IconoInstagram /> {tienda.instagramUsuario} <ArrowUpRight size={14} />
              </a>
            </li>
            <li>
              <a href={tienda.tiktok} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-white/85 hover:text-white">
                <IconoTikTok /> {tienda.tiktokUsuario} <ArrowUpRight size={14} />
              </a>
            </li>
            <li className="flex items-start gap-2.5 text-white/70">
              <MapPin size={18} className="mt-0.5 shrink-0" /> {tienda.retiro}. {tienda.ciudad}.
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="contenedor flex flex-col gap-2 py-6 text-xs text-white/50 md:flex-row md:justify-between">
          <span>© {new Date().getFullYear()} MERKA · Merch & Marketing · Carrera de Marketing, ESPOCH</span>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link to="/privacidad" className="hover:text-white">Política de privacidad</Link>
            <Link to="/cookies" className="hover:text-white">Política de cookies</Link>
            <button type="button" onClick={abrirPreferenciasCookies} className="hover:text-white">Configurar cookies</button>
            <Link to="/analitica" className="hover:text-white">Panel de analítica</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
