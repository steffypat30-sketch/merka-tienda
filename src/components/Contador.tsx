import { useEffect, useRef, useState } from "react";

/** Número que cuenta desde 0 hasta su valor cuando aparece en pantalla. */
export function Contador({ valor, formato = (n) => String(Math.round(n)), duracion = 1400 }: { valor: number; formato?: (n: number) => string; duracion?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(valor);
      return;
    }
    let cuadro = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const inicio = performance.now();
      const paso = (t: number) => {
        const avance = Math.min(1, (t - inicio) / duracion);
        setN(valor * (1 - Math.pow(1 - avance, 3)));
        if (avance < 1) cuadro = requestAnimationFrame(paso);
      };
      cuadro = requestAnimationFrame(paso);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(cuadro);
    };
  }, [valor, duracion]);

  return (
    <span ref={ref} className="tabular-nums" aria-label={formato(valor)}>
      <span aria-hidden="true">{formato(n)}</span>
    </span>
  );
}
