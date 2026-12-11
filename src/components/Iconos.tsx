import type { SVGProps } from "react";
import {
  Backpack, CircleDashed, Coffee, CupSoda, GlassWater, IdCard, KeyRound, Mouse, Notebook, NotebookPen,
  PenLine, Shirt, ShoppingBag, Snowflake, Sticker, Usb, type LucideIcon,
} from "lucide-react";
import type { IconoProducto } from "../data/productos";

type P = SVGProps<SVGSVGElement> & { size?: number };

export const IconoInstagram = ({ size = 18, ...p }: P) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" aria-hidden="true" {...p}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.4" cy="6.6" r="0.6" fill="currentColor" />
  </svg>
);

export const IconoTikTok = ({ size = 18, ...p }: P) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" {...p}>
    <path d="M16.6 2h-3.3v13.2a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .8.1V9a6.2 6.2 0 1 0 5.4 6.2V8.6a7.6 7.6 0 0 0 4.4 1.4V6.7a4.4 4.4 0 0 1-4.4-4.4V2Z" />
  </svg>
);

export const IconoWhatsApp = ({ size = 18, ...p }: P) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" {...p}>
    <path d="M12 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.2-1.4A9.9 9.9 0 1 0 12 2Zm0 18.1a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.1Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.2 5 5 0 0 0 1.1 2.7 11.5 11.5 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3Z" />
  </svg>
);

const ICONOS: Record<IconoProducto, LucideIcon> = {
  camiseta: Shirt,
  gorra: Shirt,
  gorro: Snowflake,
  mochila: Backpack,
  bolso: ShoppingBag,
  llavero: KeyRound,
  carnet: IdCard,
  pulsera: CircleDashed,
  cuaderno: Notebook,
  agenda: NotebookPen,
  esfero: PenLine,
  sticker: Sticker,
  taza: Coffee,
  termo: CupSoda,
  botella: GlassWater,
  mouse: Mouse,
  usb: Usb,
};

export const iconoDe = (nombre: IconoProducto) => ICONOS[nombre];
