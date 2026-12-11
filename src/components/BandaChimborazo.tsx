import { MapPin } from "lucide-react";

/** Franja de marca con la silueta del Chimborazo (del diseño de clase). */
export function BandaChimborazo() {
  return (
    <div className="bg-vino text-white">
      <div className="contenedor flex flex-col items-center gap-4 py-6 text-center md:flex-row md:justify-between md:text-left">
        <svg viewBox="0 0 340 75" role="img" aria-label="Silueta del Chimborazo con cima nevada" className="h-10 w-auto shrink-0">
          <path fill="rgba(255,255,255,.28)" d="M0 75 25 62 52 56 79 38 101 33 122 19 151 8 165 3 177 7 195 15 217 30 239 39 260 53 290 58 317 69 340 75Z" />
          <path fill="#fff" d="m98 35 24-16 29-11 14-5 12 4 18 8 24 17-22-7-11 4-12-7-10 5-15-5-15 9-12-4Z" />
        </svg>
        <span className="titulo text-2xl md:text-3xl">Hecho a la sombra del Chimborazo</span>
        <span className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.2em] text-white/70 uppercase">
          <MapPin size={14} /> Riobamba · 2.754 m s. n. m.
        </span>
      </div>
    </div>
  );
}
