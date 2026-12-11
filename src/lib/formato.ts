export const dinero = (valor: number) => `$${valor.toFixed(2).replace(".", ",")}`;

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MESES_LARGOS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

/** Lee "AAAA-MM-DD" como fecha local, sin desfase de zona horaria. */
export function leerFecha(iso: string) {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(a, m - 1, d);
}

export const mesCorto = (iso: string) => MESES[leerFecha(iso).getMonth()];
export const diaDelMes = (iso: string) => leerFecha(iso).getDate();
export function fechaLarga(iso: string) {
  const f = leerFecha(iso);
  return `${DIAS[f.getDay()]} ${f.getDate()} de ${MESES_LARGOS[f.getMonth()]} de ${f.getFullYear()}`;
}

/** Días completos desde hoy hasta la fecha (negativo si ya pasó). */
export function diasHasta(iso: string, hoy = new Date()) {
  const base = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  return Math.round((leerFecha(iso).getTime() - base.getTime()) / 86_400_000);
}
