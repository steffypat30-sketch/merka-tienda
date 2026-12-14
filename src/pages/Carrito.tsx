import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { ArrowLeft, ArrowRight, CircleCheck, ShieldCheck, ShoppingBag, Trash2 } from "lucide-react";
import { tienda } from "../data/tienda";
import { useCarrito } from "../lib/carrito";
import { dinero } from "../lib/formato";
import { enlaceWhatsApp, mensajePedido, type DatosPedido } from "../lib/whatsapp";
import { usePagina } from "../lib/seo";
import { registrar } from "../lib/analitica";
import { ProductoImagen } from "../components/ProductoImagen";
import { ControlCantidad } from "../components/CarritoPanel";
import { IconoWhatsApp } from "../components/Iconos";

const ENTREGAS = [
  { valor: `Retiro en la ${tienda.retiro}`, titulo: "Retiro en la facultad", detalle: "Sin costo · presenta tu carné", costo: "Sin costo" },
  { valor: "Entrega en otro punto de Riobamba (por coordinar)", titulo: "Otro punto en Riobamba", detalle: "Lo coordinamos por WhatsApp", costo: "Por coordinar" },
];
const PAGOS = ["Transferencia bancaria", "Efectivo al retirar"];

export default function Carrito() {
  usePagina("Tu carrito");
  const { lineas, total, cantidadTotal, cambiar, quitar, vaciar } = useCarrito();
  const [datos, setDatos] = useState<DatosPedido>({ nombre: "", telefono: "", entrega: ENTREGAS[0].valor, pago: PAGOS[0], nota: "" });
  const [error, setError] = useState("");
  const [enviado, setEnviado] = useState(false);
  const entrega = ENTREGAS.find((e) => e.valor === datos.entrega) ?? ENTREGAS[0];
  const poner = (campo: keyof DatosPedido, valor: string) => setDatos((d) => ({ ...d, [campo]: valor }));

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (datos.nombre.trim().length < 3) {
      setError("Escribe tu nombre para que sepamos de quién es el pedido.");
      document.getElementById("nombre")?.focus();
      return;
    }
    setError("");
    const limpio = { ...datos, nombre: datos.nombre.trim(), telefono: datos.telefono.trim(), nota: datos.nota.trim() };
    registrar("begin_checkout", { total, productos: lineas.reduce((n, l) => n + l.linea.cantidad, 0), entrega: limpio.entrega, pago: limpio.pago }, undefined, {
      items: lineas.map(({ linea, producto }) => ({ item_id: producto.sku, item_name: producto.nombre, item_category: producto.categoria, price: producto.precio, quantity: linea.cantidad, item_variant: [linea.talla, linea.color].filter(Boolean).join(" / ") || undefined })),
    });
    window.open(enlaceWhatsApp(mensajePedido(lineas, total, limpio)), "_blank", "noopener,noreferrer");
    setEnviado(true);
    window.scrollTo({ top: 0 });
  };

  if (enviado) {
    return (
      <div className="contenedor max-w-2xl py-20 text-center">
        <CircleCheck size={56} strokeWidth={1.4} className="mx-auto text-whatsapp" />
        <h1 className="titulo mt-6 text-5xl md:text-6xl">¡Pedido listo!</h1>
        <p className="mt-4 text-lg leading-relaxed text-gris">
          Abrimos WhatsApp con tu pedido de {cantidadTotal} {cantidadTotal === 1 ? "producto" : "productos"} por {dinero(total)}. Solo falta que pulses <strong>Enviar</strong> en el chat. Te respondemos para confirmar stock y coordinar el pago.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" className="btn btn-primario" onClick={() => { vaciar(); setEnviado(false); }}>Ya lo envié, vaciar carrito</button>
          <button type="button" className="btn btn-contorno" onClick={() => setEnviado(false)}><ArrowLeft /> Volver a mi pedido</button>
        </div>
      </div>
    );
  }

  if (lineas.length === 0) {
    return (
      <div className="contenedor max-w-2xl py-24 text-center">
        <ShoppingBag size={56} strokeWidth={1} className="mx-auto text-vino" />
        <h1 className="titulo mt-6 text-5xl">Tu carrito está vacío</h1>
        <p className="mt-3 text-gris">Elige tus productos favoritos y vuelve aquí para enviar tu pedido.</p>
        <Link to="/tienda" className="btn btn-primario mt-8">Ir a la tienda <ArrowRight /></Link>
      </div>
    );
  }

  return (
    <div className="contenedor py-12 md:py-16">
      <p className="eyebrow">Finalizar pedido</p>
      <h1 className="titulo mt-3 text-5xl md:text-7xl">Tu carrito<span className="punto">.</span></h1>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <section aria-label="Productos del carrito">
          <ul className="divide-y divide-linea border-y border-linea">
            {lineas.map(({ linea, producto }) => (
              <li key={linea.clave} className="flex gap-4 py-6 md:gap-6">
                <Link to={`/producto/${producto.slug}`} className="h-32 w-26 shrink-0 overflow-hidden rounded-2xl bg-foto md:h-36 md:w-28">
                  <ProductoImagen producto={producto} mini />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="titulo text-2xl md:text-3xl"><Link to={`/producto/${producto.slug}`} className="hover:text-vino">{producto.nombre}</Link></h2>
                      <p className="mt-1 text-sm text-gris">{[producto.sku, linea.talla && `Talla ${linea.talla}`, linea.color].filter(Boolean).join(" · ")}</p>
                      <p className="mt-1 text-sm text-gris">{dinero(producto.precio)} c/u</p>
                    </div>
                    <strong className="text-lg whitespace-nowrap">{dinero(producto.precio * linea.cantidad)}</strong>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <ControlCantidad cantidad={linea.cantidad} maximo={producto.stock} nombre={producto.nombre} onCambiar={(n) => cambiar(linea.clave, n)} />
                    <button type="button" onClick={() => quitar(linea.clave)} className="flex items-center gap-1.5 text-sm text-gris hover:text-rojo">
                      <Trash2 size={15} /> Quitar
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <Link to="/tienda" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-vino hover:underline"><ArrowLeft size={16} /> Seguir comprando</Link>
        </section>

        <form onSubmit={enviar} noValidate className="h-fit rounded-3xl bg-white p-6 shadow-[0_20px_60px_-30px_rgba(60,10,20,0.35)] ring-1 ring-linea md:p-8 lg:sticky lg:top-40">
          <h2 className="titulo text-3xl">Tus datos</h2>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="nombre" className="etiqueta-campo">Nombre y apellido *</label>
              <input id="nombre" className="campo" autoComplete="name" value={datos.nombre} onChange={(e) => poner("nombre", e.target.value)} placeholder="Ej.: Ana Guamán" aria-invalid={!!error} aria-describedby={error ? "error-nombre" : undefined} />
              {error && <p id="error-nombre" role="alert" className="mt-1.5 text-sm font-semibold text-rojo">{error}</p>}
            </div>
            <div>
              <label htmlFor="telefono" className="etiqueta-campo">Celular <span className="font-normal text-gris">(opcional)</span></label>
              <input id="telefono" className="campo" type="tel" inputMode="tel" autoComplete="tel" value={datos.telefono} onChange={(e) => poner("telefono", e.target.value)} placeholder="Ej.: 0991234567" />
            </div>

            <fieldset>
              <legend className="etiqueta-campo">Entrega</legend>
              <div className="grid gap-2">
                {ENTREGAS.map((op) => (
                  <label key={op.valor} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-colors ${datos.entrega === op.valor ? "border-vino bg-vino/[0.04]" : "border-tinta/15"}`}>
                    <input type="radio" name="entrega" className="accent-vino" checked={datos.entrega === op.valor} onChange={() => poner("entrega", op.valor)} />
                    <span><strong className="block text-sm">{op.titulo}</strong><span className="text-xs text-gris">{op.detalle}</span></span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="etiqueta-campo">Forma de pago</legend>
              <div className="grid grid-cols-2 gap-2">
                {PAGOS.map((op) => (
                  <label key={op} className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3.5 text-sm font-semibold transition-colors ${datos.pago === op ? "border-vino bg-vino/[0.04]" : "border-tinta/15"}`}>
                    <input type="radio" name="pago" className="accent-vino" checked={datos.pago === op} onChange={() => poner("pago", op)} />
                    {op}
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="nota" className="etiqueta-campo">Nota <span className="font-normal text-gris">(opcional)</span></label>
              <textarea id="nota" rows={2} className="campo resize-none" value={datos.nota} onChange={(e) => poner("nota", e.target.value)} placeholder="Ej.: retiro el martes en la tarde" />
            </div>
          </div>

          <dl className="mt-6 space-y-2 border-t border-linea pt-5 text-sm">
            <div className="flex justify-between"><dt className="text-gris">Productos ({cantidadTotal})</dt><dd>{dinero(total)}</dd></div>
            <div className="flex justify-between"><dt className="text-gris">Entrega</dt><dd>{entrega.costo}</dd></div>
            <div className="flex items-baseline justify-between pt-2"><dt className="font-semibold">Total</dt><dd className="titulo text-4xl text-vino">{dinero(total)}</dd></div>
          </dl>

          <button type="submit" className="btn btn-whatsapp mt-6 w-full py-4 text-base">
            <IconoWhatsApp size={20} /> Enviar pedido por WhatsApp
          </button>
          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-gris">
            <ShieldCheck size={16} className="shrink-0 text-whatsapp" />
            No pedimos datos de tarjeta. Tu pedido llega a MERKA por WhatsApp y ahí confirmamos stock y forma de pago.
          </p>
        </form>
      </div>
    </div>
  );
}
