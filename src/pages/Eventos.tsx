import { useState } from "react";
import { ArrowUpRight, CalendarDays, Sparkles } from "lucide-react";
import { eventos, type TipoEvento } from "../data/eventos";
import { tienda } from "../data/tienda";
import { EventoCard, cuentaRegresiva } from "../components/EventoCard";
import { IconoInstagram } from "../components/Iconos";
import { diasHasta, fechaLarga } from "../lib/formato";
import { usePagina } from "../lib/seo";

export default function Eventos() {
  usePagina("Eventos", "Agenda de eventos MERKA: lanzamientos, ferias, talleres y concursos para la comunidad de Marketing ESPOCH.");
  const tipos = Array.from(new Set(eventos.map((e) => e.tipo)));
  const [tipo, setTipo] = useState<TipoEvento | null>(null);
  const lista = eventos.filter((e) => !tipo || e.tipo === tipo);
  const siguiente = eventos.find((e) => diasHasta(e.fecha) >= 0);

  return (
    <>
      <section className="bg-tinta text-white">
        <div className="contenedor grid gap-10 py-16 md:grid-cols-[1.2fr_1fr] md:items-end md:py-24">
          <div>
            <p className="eyebrow text-white/60">Agenda MERKA</p>
            <h1 className="titulo mt-4 text-6xl md:text-8xl">Eventos<span className="text-rojo">.</span></h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/75">
              Lanzamientos, ferias, talleres y concursos para vivir la carrera más allá del aula. Guarda la fecha en tu calendario o escríbenos para más detalles.
            </p>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/8 px-4 py-2 text-xs text-white/70">
              <Sparkles size={14} className="text-rojo" /> Calendario propuesto con ayuda de IA · fechas por confirmar en {tienda.instagramUsuario}
            </p>
          </div>
          {siguiente && (
            <a href={`#${siguiente.id}`} className="block rounded-3xl bg-rojo p-7 transition-transform hover:-translate-y-1">
              <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase"><CalendarDays size={15} /> Próximo evento</p>
              <p className="titulo mt-4 text-4xl">{siguiente.titulo}</p>
              <p className="mt-2 text-white/85 first-letter:uppercase">{fechaLarga(siguiente.fecha)}</p>
              <p className="titulo mt-6 text-5xl">{cuentaRegresiva(siguiente.fecha)}</p>
            </a>
          )}
        </div>
      </section>

      <div className="contenedor py-12 md:py-16">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar eventos por tipo">
          <button type="button" className="chip" aria-pressed={!tipo} onClick={() => setTipo(null)}>Todos</button>
          {tipos.map((t) => (
            <button key={t} type="button" className="chip" aria-pressed={tipo === t} onClick={() => setTipo(t)}>{t}</button>
          ))}
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {lista.map((e) => (
            <div key={e.id} id={e.id} className="scroll-mt-44">
              <EventoCard evento={e} />
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-3xl bg-niebla p-8 md:flex-row md:items-center">
          <div>
            <h2 className="titulo text-3xl md:text-4xl">¿Tienes una idea para un evento?</h2>
            <p className="mt-2 text-gris">Síguenos para enterarte primero de fechas, cambios y sorteos.</p>
          </div>
          <a href={tienda.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-primario"><IconoInstagram /> Seguir a {tienda.instagramUsuario} <ArrowUpRight /></a>
        </div>
      </div>
    </>
  );
}
