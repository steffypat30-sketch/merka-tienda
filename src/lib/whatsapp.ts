import { tienda } from "../data/tienda";
import type { Evento } from "../data/eventos";
import { dinero, fechaLarga } from "./formato";
import type { LineaDetallada } from "./carrito";

export const enlaceWhatsApp = (texto?: string) =>
  `https://wa.me/${tienda.whatsapp}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;

export type DatosPedido = { nombre: string; telefono: string; entrega: string; pago: string; nota: string };

export function mensajePedido(lineas: LineaDetallada[], total: number, datos?: DatosPedido) {
  const detalle = lineas.map(({ producto, linea }) => {
    const opciones = [linea.talla && `Talla ${linea.talla}`, linea.color && `Color ${linea.color}`].filter(Boolean).join(" · ");
    return `• ${linea.cantidad} × ${producto.nombre} (${producto.sku})${opciones ? ` — ${opciones}` : ""} — ${dinero(producto.precio * linea.cantidad)}`;
  });
  const partes = ["Hola MERKA, quiero hacer este pedido:", "", ...detalle, "", `Total: ${dinero(total)}`];
  if (datos) {
    partes.push("", `Nombre: ${datos.nombre}`);
    if (datos.telefono) partes.push(`Teléfono: ${datos.telefono}`);
    partes.push(`Entrega: ${datos.entrega}`, `Pago: ${datos.pago}`);
    if (datos.nota) partes.push(`Nota: ${datos.nota}`);
  }
  return partes.join("\n");
}

export const mensajeEvento = (evento: Evento) =>
  `Hola MERKA, me interesa el evento "${evento.titulo}" del ${fechaLarga(evento.fecha)}. ¿Me pueden dar más información?`;
