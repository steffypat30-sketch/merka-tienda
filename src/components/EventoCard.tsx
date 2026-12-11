import { CalendarPlus, Clock, MapPin } from "lucide-react";
import type { Evento } from "../data/eventos";
import { diaDelMes, diasHasta, fechaLarga, mesCorto } from "../lib/formato";
import { descargarEvento } from "../lib/ics";
import { registrar } from "../lib/analitica";
import { enlaceWhatsApp, mensajeEvento } from "../lib/whatsapp";
import { IconoWhatsApp } from "./Iconos";

export const mayuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

export function cuentaRegresiva(fecha: string) {
  const dias = diasHasta(fecha);
  if (dias < 0) return "Finalizado";
  if (dias === 0) return "¡Es hoy!";
  if (dias === 1) return "Mañana";
  return `Faltan ${dias} días`;
}

export function EventoCard({ evento, compacto = false }: { evento: Evento; compacto?: boolean }) {
  const pasado = diasHasta(evento.fecha) < 0;
  return (
    <article className={`flex gap-5 rounded-3xl border border-linea bg-white p-5 md:p-6 ${pasado ? "opacity-60" : ""}`}>
      <div className="flex w-16 shrink-0 flex-col items-center self-start rounded-2xl bg-vino py-3 text-white md:w-20">
        <span className="text-[11px] font-semibold tracking-[0.2em] uppercase">{mesCorto(evento.fecha)}</span>
        <span className="titulo text-4xl md:text-5xl">{diaDelMes(evento.fecha)}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-niebla px-2.5 py-1 text-[11px] font-semibold tracking-wider text-vino uppercase">{evento.tipo}</span>
          <span className="text-xs font-semibold text-rojo">{cuentaRegresiva(evento.fecha)}</span>
        </div>
        <h3 className="titulo mt-3 text-2xl md:text-3xl">{evento.titulo}</h3>
        <ul className="mt-2 space-y-1 text-sm text-gris">
          <li className="flex items-start gap-2">
            <Clock size={15} className="mt-0.5 shrink-0" />
            <span>{mayuscula(fechaLarga(evento.fecha))}{evento.inicio && ` · ${evento.inicio} a ${evento.fin}`}</span>
          </li>
          <li className="flex items-start gap-2"><MapPin size={15} className="mt-0.5 shrink-0" /> <span>{evento.lugar}</span></li>
        </ul>
        {!compacto && (
          <>
            <p className="mt-4 text-[15px] leading-relaxed">{evento.resumen}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {evento.incluye.map((i) => (
                <li key={i} className="rounded-full border border-linea px-3 py-1 text-xs text-gris">{i}</li>
              ))}
            </ul>
            {!pasado && (
              <div className="mt-5 flex flex-wrap gap-2">
                <a href={enlaceWhatsApp(mensajeEvento(evento))} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp px-5 py-2.5">
                  <IconoWhatsApp /> Me interesa
                </a>
                <button type="button" onClick={() => { descargarEvento(evento); registrar("guardar_evento", { evento: evento.titulo }); }} className="btn btn-contorno px-5 py-2.5">
                  <CalendarPlus /> Agregar a mi calendario
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </article>
  );
}
