import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { Check, ChevronRight, CreditCard, MapPin, MessageCircle, Plus, Ruler } from "lucide-react";
import { buscarProducto, categoriaDe, productos, type Producto } from "../data/productos";
import { tienda } from "../data/tienda";
import { ProductoImagen } from "../components/ProductoImagen";
import { ProductoCard, pocasUnidades } from "../components/ProductoCard";
import { ControlCantidad } from "../components/CarritoPanel";
import { IconoWhatsApp } from "../components/Iconos";
import { useCarrito } from "../lib/carrito";
import { dinero } from "../lib/formato";
import { enlaceWhatsApp } from "../lib/whatsapp";
import { usePagina } from "../lib/seo";
import { registrar } from "../lib/analitica";
import NoEncontrado from "./NoEncontrado";

export default function PaginaProducto() {
  const { slug = "" } = useParams();
  const producto = buscarProducto(slug);
  if (!producto) return <NoEncontrado />;
  // La clave reinicia la selección al pasar de un producto a otro.
  return <DetalleProducto key={producto.sku} producto={producto} />;
}

function DetalleProducto({ producto }: { producto: Producto }) {
  usePagina(producto.nombre, `${producto.nombre} MERKA por ${dinero(producto.precio)}. ${producto.descripcionCorta}`);
  const { agregar, abrir } = useCarrito();
  const categoria = categoriaDe(producto.categoria);
  useEffect(() => registrar("view_item", { sku: producto.sku, producto: producto.nombre, precio: producto.precio, categoria: producto.categoria }), [producto]);
  const tallas = producto.tallas ?? [];
  const [talla, setTalla] = useState<string | undefined>(tallas.length === 1 ? tallas[0] : undefined);
  const [color, setColor] = useState(producto.colores[0]?.nombre);
  const [cantidad, setCantidad] = useState(1);
  const [faltaTalla, setFaltaTalla] = useState(false);
  const [agregado, setAgregado] = useState(false);

  const alAgregar = () => {
    if (tallas.length > 1 && !talla) {
      setFaltaTalla(true);
      document.getElementById("selector-talla")?.focus();
      return;
    }
    agregar(producto, { talla, color, cantidad });
    setAgregado(true);
  };

  const mensajeDirecto = `Hola MERKA, me interesa: ${producto.nombre} (${producto.sku})${talla ? `, talla ${talla}` : ""}${color ? `, color ${color}` : ""}. Cantidad: ${cantidad}. ¿Está disponible?`;

  const relacionados = [
    ...productos.filter((p) => p.categoria === producto.categoria && p.sku !== producto.sku),
    ...productos.filter((p) => p.destacado && p.categoria !== producto.categoria),
  ].slice(0, 4);

  return (
    <div className="contenedor py-8 md:py-12">
      <nav aria-label="Ruta" className="flex flex-wrap items-center gap-1.5 text-sm text-gris">
        <Link to="/" className="hover:text-vino">Inicio</Link><ChevronRight size={14} />
        <Link to="/tienda" className="hover:text-vino">Tienda</Link><ChevronRight size={14} />
        <Link to={`/tienda?categoria=${categoria.slug}`} className="hover:text-vino">{categoria.nombre}</Link><ChevronRight size={14} />
        <span className="text-tinta" aria-current="page">{producto.nombre}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="lg:sticky lg:top-40 lg:self-start">
          <div className="aspect-4/5 overflow-hidden rounded-[2rem] bg-foto">
            <ProductoImagen producto={producto} grande prioridad />
          </div>
          {producto.imagen && <p className="mt-3 text-center text-xs text-gris">Imagen referencial. El producto final puede variar ligeramente.</p>}
        </div>

        <div>
          <p className="eyebrow">{categoria.nombre} · {producto.sku}</p>
          <h1 className="titulo mt-3 text-5xl md:text-7xl">{producto.nombre}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <strong className="titulo text-5xl text-vino">{dinero(producto.precio)}</strong>
            <span className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${pocasUnidades(producto) ? "bg-rojo/10 text-rojo" : "bg-whatsapp/10 text-whatsapp"}`}>
              <span className="size-2 rounded-full bg-current" />
              {pocasUnidades(producto) ? `Últimas ${producto.stock} unidades` : `En stock · ${producto.stock} unidades`}
            </span>
          </div>
          <p className="mt-5 text-lg leading-relaxed text-tinta/80">{producto.descripcionCorta}</p>

          {/* Color */}
          <fieldset className="mt-8">
            <legend className="text-sm font-semibold">Color: <span className="font-normal text-gris">{color}</span></legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {producto.colores.map((c) => (
                <button
                  key={c.nombre}
                  type="button"
                  aria-pressed={color === c.nombre}
                  onClick={() => { setColor(c.nombre); setAgregado(false); }}
                  className={`flex items-center gap-2 rounded-full border py-1.5 pr-4 pl-1.5 text-sm font-medium transition-colors ${color === c.nombre ? "border-vino bg-white ring-1 ring-vino" : "border-tinta/15 hover:border-vino"}`}
                >
                  <span className="size-7 rounded-full ring-1 ring-tinta/15" style={{ background: c.hex }} /> {c.nombre}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Talla */}
          {tallas.length > 0 && (
            <fieldset className="mt-7">
              <legend className="flex w-full items-center justify-between text-sm font-semibold">
                <span>Talla: <span className="font-normal text-gris">{talla ?? "elige una"}</span></span>
              </legend>
              <div id="selector-talla" tabIndex={-1} className="mt-3 flex flex-wrap gap-2 outline-none">
                {tallas.map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={talla === t}
                    onClick={() => { setTalla(t); setFaltaTalla(false); setAgregado(false); }}
                    className={`min-w-14 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${talla === t ? "border-vino bg-vino text-white" : "border-tinta/15 bg-white hover:border-vino"}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {faltaTalla && <p role="alert" className="mt-2 text-sm font-semibold text-rojo">Elige una talla para agregar al carrito.</p>}
              {tallas.length > 1 && (
                <p className="mt-3 flex items-start gap-2 text-sm text-gris">
                  <Ruler size={16} className="mt-0.5 shrink-0" />
                  <span>Corte unisex. ¿Dudas entre dos tallas? <a className="font-semibold text-vino underline" href={enlaceWhatsApp(`Hola MERKA, ¿qué talla me recomiendan para ${producto.nombre}?`)} target="_blank" rel="noopener noreferrer">Pregúntanos por WhatsApp</a>.</span>
                </p>
              )}
            </fieldset>
          )}

          {/* Cantidad y compra */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ControlCantidad minimoUno cantidad={cantidad} maximo={producto.stock} nombre={producto.nombre} onCambiar={(n) => { setCantidad(Math.max(1, n)); setAgregado(false); }} />
            <button type="button" onClick={alAgregar} className="btn btn-primario flex-1 py-3.5 sm:flex-none sm:px-10">
              {agregado ? <><Check /> Agregado</> : <>Agregar al carrito <Plus /></>}
            </button>
          </div>
          {agregado && (
            <button type="button" onClick={abrir} className="mt-3 text-sm font-semibold text-vino underline">Ver mi carrito y finalizar pedido</button>
          )}
          <a href={enlaceWhatsApp(mensajeDirecto)} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp mt-4 w-full py-3.5 sm:w-auto sm:px-8">
            <IconoWhatsApp /> Consultar por WhatsApp
          </a>

          <ul className="mt-8 grid gap-3 rounded-2xl bg-niebla p-5 text-sm sm:grid-cols-3">
            <li className="flex items-start gap-2.5"><MapPin size={18} className="shrink-0 text-vino" /> Retiro sin costo en la facultad</li>
            <li className="flex items-start gap-2.5"><CreditCard size={18} className="shrink-0 text-vino" /> Transferencia o efectivo al retirar</li>
            <li className="flex items-start gap-2.5"><MessageCircle size={18} className="shrink-0 text-vino" /> Confirmación por WhatsApp</li>
          </ul>

          <section className="mt-10">
            <h2 className="titulo text-3xl">Descripción</h2>
            <p className="mt-3 leading-relaxed text-tinta/80">{producto.descripcion}</p>
          </section>

          <section className="mt-8">
            <h2 className="titulo text-3xl">Detalles</h2>
            <dl className="mt-3 divide-y divide-linea border-y border-linea text-sm">
              {[
                ["Código (SKU)", producto.sku],
                ["Sección", categoria.nombre],
                ["Precio", `${dinero(producto.precio)} (USD)`],
                ["Tallas", tallas.length ? tallas.join(", ") : "No aplica"],
                ["Colores", producto.colores.map((c) => c.nombre).join(", ")],
                ["Disponibles", `${producto.stock} unidades`],
                ["Retiro", tienda.retiro],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[9rem_1fr] gap-4 py-3">
                  <dt className="text-gris">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              {producto.etiquetas.map((e) => (
                <Link key={e} to={`/tienda?q=${encodeURIComponent(e)}`} className="rounded-full bg-niebla px-3 py-1 text-xs text-gris hover:text-vino">#{e}</Link>
              ))}
            </div>
          </section>
        </div>
      </div>

      <section className="mt-24">
        <h2 className="titulo-seccion">También te puede gustar<span className="punto">.</span></h2>
        <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {relacionados.map((p) => <ProductoCard key={p.sku} producto={p} />)}
        </div>
      </section>
    </div>
  );
}
