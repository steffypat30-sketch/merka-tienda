import type { Evento } from "../data/eventos";

const dosDigitos = (n: number) => String(n).padStart(2, "0");
const escapar = (texto: string) => texto.replace(/\\/g, "\\\\").replace(/[,;]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");

/** Descarga un archivo .ics para guardar el evento en el calendario del celular o computador. */
export function descargarEvento(evento: Evento) {
  const fecha = evento.fecha.replace(/-/g, "");
  let cuando: string[];
  if (evento.inicio && evento.fin) {
    const hora = (h: string) => `${fecha}T${h.replace(":", "")}00`;
    cuando = [`DTSTART;TZID=America/Guayaquil:${hora(evento.inicio)}`, `DTEND;TZID=America/Guayaquil:${hora(evento.fin)}`];
  } else {
    const [a, m, d] = evento.fecha.split("-").map(Number);
    const siguiente = new Date(a, m - 1, d + 1);
    const fin = `${siguiente.getFullYear()}${dosDigitos(siguiente.getMonth() + 1)}${dosDigitos(siguiente.getDate())}`;
    cuando = [`DTSTART;VALUE=DATE:${fecha}`, `DTEND;VALUE=DATE:${fin}`];
  }
  const ahora = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//MERKA//Eventos//ES", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
    `UID:${evento.id}@merka`, `DTSTAMP:${ahora}`, ...cuando,
    `SUMMARY:${escapar(evento.titulo)}`, `LOCATION:${escapar(evento.lugar)}`, `DESCRIPTION:${escapar(evento.resumen)}`,
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = `${evento.id}.ics`;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
