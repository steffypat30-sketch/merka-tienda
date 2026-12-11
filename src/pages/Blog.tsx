import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { articles, blogIntro } from "../data/blog";
import { usePagina } from "../lib/seo";

export default function Blog() {
  usePagina("Blog", "Artículos sobre busos, ropa deportiva, gorras, tomatodos y mochilas en Ecuador y Latinoamérica, con sus fuentes.");
  const categorias = ["Todos", ...Array.from(new Set(articles.map((a) => a.category)))];
  const [filtro, setFiltro] = useState("Todos");
  const lista = filtro === "Todos" ? articles : articles.filter((a) => a.category === filtro);

  return (
    <div className="contenedor py-12 md:py-16">
      <p className="eyebrow">Blog MERKA</p>
      <h1 className="titulo mt-3 text-5xl md:text-7xl">Tendencias de merch<span className="punto">.</span></h1>
      <p className="mt-4 max-w-3xl text-lg leading-relaxed text-gris">{blogIntro}</p>

      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoría">
        {categorias.map((c) => (
          <button key={c} type="button" className="chip" aria-pressed={filtro === c} onClick={() => setFiltro(c)}>{c}</button>
        ))}
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {lista.map((a) => (
          <article key={a.n} className="flex flex-col overflow-hidden rounded-3xl border border-linea bg-white">
            <div className="aspect-16/10 bg-niebla">
              <img src={a.image} alt={a.title} loading="lazy" className="h-full w-full object-cover" />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <p className="text-xs font-semibold tracking-wider text-gris uppercase"><span className="text-rojo">{a.category}</span> · {a.region}</p>
              <h2 className="titulo mt-2 text-3xl">{a.title}</h2>
              <h3 className="mt-4 text-sm font-semibold">Lo más importante</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-tinta/80 marker:text-rojo">
                {a.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
              <div className="mt-auto border-t border-linea pt-4 text-sm">
                <strong>{a.sources.length > 1 ? "Fuentes" : "Fuente"}:</strong>
                {a.sources.map((s) => (
                  <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="mt-1 flex items-center gap-1 text-vino hover:underline">
                    {s.label} <ArrowUpRight size={13} className="shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
