import { categorias, productos, type CategoriaSlug, type Producto } from "../data/productos";
import { eventos } from "../data/eventos";
import { tienda } from "../data/tienda";
import { normalizar } from "./filtros";
import { dinero, diasHasta, fechaLarga } from "./formato";

/**
 * Merky, el asistente de MERKA.
 * Responde con reglas y con los datos de la tienda (catálogo, eventos, entregas y pagos),
 * sin servidor ni inteligencia artificial en vivo: funciona igual en Cloudflare Pages
 * y no envía tus mensajes a ningún lado.
 */

/** Frases grabadas con la voz de Merky (ElevenLabs). */
export type Voz = "saludo" | "carrito" | "encontre" | "whatsapp" | "despedida";

export type Accion =
  | { tipo: "ir"; etiqueta: string; a: string }
  | { tipo: "whatsapp"; etiqueta: string; texto?: string }
  | { tipo: "carrito"; etiqueta: string };

export type Respuesta = {
  tema: string;
  texto: string;
  productos?: string[]; // SKU
  eventos?: string[]; // id
  acciones?: Accion[];
  sugerencias?: string[];
  voz?: Voz;
  color?: string; // color que pidió el visitante: queda elegido en las tarjetas
};

export const SUGERENCIAS_INICIO = ["Ver productos", "¿Qué tallas tienen?", "¿Cómo compro?", "Próximos eventos", "Hablar con una persona"];

export const SALUDO: Respuesta = {
  tema: "saludo",
  texto: "¡Hola! Soy Merky, el asistente de MERKA. ¿En qué puedo ayudarte hoy? Puedo buscarte productos, decirte precios y tallas, explicarte cómo comprar o contarte de los próximos eventos.",
  sugerencias: SUGERENCIAS_INICIO,
  voz: "saludo",
};

// ——— Texto ———

const PALABRAS_VACIAS = new Set(
  "a al algo alguna alguno algun ante como con cual cuales cuanto cuanta cuantos cuantas de del donde el ella en es esa ese esta este esto estan hay la las le lo los me mi mis muy necesito para pero por porfa porfavor puedo que quiero quisiera se sea si sin sobre son su sus te tiene tienen tienes tu un una uno unos unas usted ver y ya busco buscando dame muestrame quiero mostrar favor hola merky gracias tambien otra otro mas menos lo cuesta cuestan vale valen precio precios dolar dolares".split(" "),
);

/** Palabras que la gente usa y su equivalente en el catálogo. */
const SINONIMOS: Record<string, string> = {
  buzo: "hoodie", buso: "hoodie", busos: "hoodie", sudadera: "hoodie", hodie: "hoodie", hoddie: "hoodie", capucha: "hoodie",
  chaqueta: "chompa", casaca: "chompa", campera: "chompa", saco: "chompa", chamarra: "chompa",
  polera: "camiseta", playera: "camiseta", remera: "camiseta", camisetas: "camiseta", tshirt: "camiseta", camisa: "polo",
  tomatodo: "termo", termico: "termo", vaso: "taza", jarro: "taza", jarra: "taza", mug: "taza",
  boligrafo: "esfero", lapicero: "esfero", pluma: "esfero", lapiz: "esfero", esferos: "esfero",
  libreta: "cuaderno", cuadernos: "cuaderno", calcomanias: "stickers", pegatinas: "stickers", sticker: "stickers",
  maleta: "mochila", morral: "mochila", bolso: "tote", bolsa: "tote", totebag: "tote",
  cachucha: "gorra", visera: "gorra", gorras: "gorra", beanie: "gorro",
  flash: "usb", pendrive: "usb", memoria: "usb", raton: "mouse", mousepad: "mouse",
  credencial: "lanyard", carnet: "lanyard", carne: "lanyard", manilla: "pulsera", brazalete: "pulsera",
  agendas: "agenda", llaveros: "llavero", botellas: "botella", tazas: "taza", termos: "termo",
};

const CATEGORIA_POR_PALABRA: Record<string, CategoriaSlug> = {
  ropa: "ropa", prenda: "ropa", prendas: "ropa", vestir: "ropa",
  accesorio: "accesorios", accesorios: "accesorios",
  papeleria: "papeleria", utiles: "papeleria", oficina: "papeleria",
  hogar: "hogar-y-bebidas", bebida: "hogar-y-bebidas", bebidas: "hogar-y-bebidas", cafe: "hogar-y-bebidas",
  tecnologia: "tecnologia", tecnologico: "tecnologia", tecnologicos: "tecnologia", tech: "tecnologia",
};

const limpiar = (t: string) => normalizar(t).replace(/[¿?¡!.,;:()"']/g, " ").replace(/\s+/g, " ").trim();
const palabras = (t: string) => limpiar(t).split(" ").filter(Boolean);
const singular = (p: string) => (p.length > 4 && p.endsWith("es") ? p.slice(0, -2) : p.length > 3 && p.endsWith("s") ? p.slice(0, -1) : p);
const tiene = (texto: string, patron: RegExp) => patron.test(texto);

// Índice de búsqueda: palabras del nombre (pesan más) y de las etiquetas.
const INDICE = productos.map((p) => ({
  producto: p,
  nombre: new Set(palabras(p.nombre).map(singular)),
  extra: new Set(p.etiquetas.flatMap(palabras).concat(palabras(p.slug.replace(/-/g, " "))).map(singular)),
}));

function coincide(token: string, conjunto: Set<string>) {
  if (conjunto.has(token)) return true;
  if (token.length < 4) return false;
  for (const w of conjunto) if (w.length >= 4 && (w.startsWith(token) || token.startsWith(w))) return true;
  return false;
}

/** Productos que coinciden con lo que escribió el visitante, del más al menos parecido. */
export function buscarProductos(texto: string): Producto[] {
  const tokens = palabras(texto)
    .filter((w) => !CATEGORIA_POR_PALABRA[w]) // "ropa", "accesorios"… se responden como sección
    .map((w) => SINONIMOS[w] ?? SINONIMOS[singular(w)] ?? w)
    .map(singular)
    .filter((w) => !PALABRAS_VACIAS.has(w) && w.length > 1);
  if (!tokens.length) return [];
  return INDICE.map(({ producto, nombre, extra }) => ({
    producto,
    puntos: tokens.reduce((s, t) => s + (coincide(t, nombre) ? 2 : coincide(t, extra) ? 1 : 0), 0),
  }))
    .filter((r) => r.puntos > 0)
    .sort((a, b) => b.puntos - a.puntos || Number(!!b.producto.destacado) - Number(!!a.producto.destacado))
    .filter((r, _, todos) => r.puntos >= todos[0].puntos - 1)
    .map((r) => r.producto);
}

function categoriaMencionada(texto: string): CategoriaSlug | undefined {
  for (const w of palabras(texto)) if (CATEGORIA_POR_PALABRA[w]) return CATEGORIA_POR_PALABRA[w];
  return undefined;
}

/** "menos de 10", "hasta $15", "máximo 20 dólares" → 10 / 15 / 20 */
function precioMaximo(texto: string) {
  const m = limpiar(texto).match(/(?:menos de|hasta|maximo|bajo|no mas de|por debajo de|con)\s*\$?\s*(\d+(?:[.,]\d+)?)/);
  return m ? Number(m[1].replace(",", ".")) : undefined;
}

const skus = (lista: Producto[], max = 3) => lista.slice(0, max).map((p) => p.sku);
const listaNombres = (lista: Producto[]) => lista.map((p) => `${p.nombre} (${dinero(p.precio)})`).join(", ");
const tallasDe = (p: Producto) => (p.tallas?.length ? p.tallas.join(", ") : "talla única");
const coloresDe = (p: Producto) => p.colores.map((c) => c.nombre.toLowerCase()).join(", ");

const COLORES_PEDIDOS: [RegExp, string][] = [[/\bnegr[oa]s?\b/, "Negro"], [/\bblanc[oa]s?\b/, "Blanco"], [/\broj[oa]s?\b/, "Rojo"], [/\bvino\b/, "Vino"], [/\bazul(es)?\b/, "Azul marino"]];
const colorPedido = (texto: string) => COLORES_PEDIDOS.find(([re]) => re.test(texto))?.[1];

const WHATSAPP: Accion = { tipo: "whatsapp", etiqueta: "Escribir por WhatsApp", texto: "Hola MERKA, vengo del asistente de la tienda y tengo una pregunta:" };
const IR_TIENDA: Accion = { tipo: "ir", etiqueta: "Ver la tienda", a: "/tienda" };

// ——— Respuestas por tema ———

function sobreProductos(texto: string, encontrados: Producto[]): Respuesta {
  const p = encontrados[0];
  const varios = encontrados.length > 1;

  if (tiene(texto, /\b(talla|tallas|medida|medidas|size|queda|quedara)\b/)) {
    return {
      tema: "tallas_producto",
      texto: varios
        ? `Estas son las tallas: ${encontrados.slice(0, 3).map((x) => `${x.nombre}: ${tallasDe(x)}`).join(" · ")}. Las prendas son de corte unisex.`
        : `${p.nombre} viene en ${tallasDe(p)}.${p.tallas && p.tallas.length > 1 ? " Es de corte unisex; si dudas entre dos tallas, te ayudamos por WhatsApp." : ""}`,
      productos: skus(encontrados),
      sugerencias: ["¿Cómo elijo mi talla?", "¿Cómo compro?"],
    };
  }
  if (tiene(texto, /\b(color|colores|negr[oa]s?|blanc[oa]s?|roj[oa]s?|vino|azul|gris)\b/)) {
    return {
      tema: "colores_producto",
      texto: varios ? `Colores disponibles: ${encontrados.slice(0, 3).map((x) => `${x.nombre}: ${coloresDe(x)}`).join(" · ")}.` : `${p.nombre} está en ${coloresDe(p)}.`,
      productos: skus(encontrados),
    };
  }
  if (tiene(texto, /\b(hay|stock|disponible|disponibles|quedan|unidades|existencia|agotado)\b/)) {
    return {
      tema: "stock_producto",
      texto: varios
        ? `Ahora mismo: ${encontrados.slice(0, 3).map((x) => `${x.nombre}, ${x.stock} unidades`).join(" · ")}. Igual confirmamos tu pedido por WhatsApp antes de cerrarlo.`
        : `Sí, de ${p.nombre} quedan ${p.stock} unidades${p.stock <= 15 ? ", ¡son las últimas!" : "."} Igual confirmamos tu pedido por WhatsApp antes de cerrarlo.`,
      productos: skus(encontrados),
    };
  }
  return {
    tema: "producto",
    texto: varios
      ? `Mira, esto es lo que encontré: ${listaNombres(encontrados.slice(0, 3))}. Toca uno para verlo o agrégalo desde aquí.`
      : `${p.nombre} cuesta ${dinero(p.precio)}. ${p.descripcionCorta}${p.tallas?.length ? ` Tallas: ${tallasDe(p)}.` : ""}`,
    productos: skus(encontrados),
    voz: "encontre",
  };
}

const proximos = () => eventos.filter((e) => diasHasta(e.fecha) >= 0);

/** Respuesta de Merky para lo que escribió el visitante. */
export function responder(entrada: string): Respuesta {
  const texto = limpiar(entrada);
  if (!texto) return { tema: "vacio", texto: "Cuéntame qué buscas y te ayudo.", sugerencias: SUGERENCIAS_INICIO };

  // Conversación
  if (tiene(texto, /\b(quien eres|que eres|como te llamas|tu nombre|eres un bot|eres robot|eres real|eres humano)\b/)) {
    return { tema: "quien_eres", texto: "Soy Merky, el asistente virtual de MERKA, la tienda de merch de Marketing de la ESPOCH. Te ayudo a encontrar productos y a hacer tu pedido. Para algo especial, te paso con una persona del equipo.", sugerencias: SUGERENCIAS_INICIO };
  }
  if (tiene(texto, /\b(chao|adios|hasta luego|bye|nos vemos|hasta pronto)\b/)) {
    return { tema: "despedida", texto: "¡Gracias por visitar MERKA! Aquí estaré si me necesitas.", voz: "despedida" };
  }

  if (tiene(texto, /\b(que es merka|sobre merka|quienes son|quienes somos|que venden ustedes)\b/)) {
    return { tema: "sobre_merka", texto: `MERKA es el merch de la carrera de Marketing de la ESPOCH, en Riobamba: ropa, accesorios, papelería, termos y tecnología con la identidad MKT, a precios para estudiantes.`, sugerencias: ["Ver productos", "Lo más vendido"] };
  }
  if (tiene(texto, /\b(horario|horarios|hora de atencion|atienden|abierto|abren)\b/)) {
    return { tema: "horario", texto: "Recibimos pedidos por WhatsApp a cualquier hora y te respondemos lo antes posible. El día y la hora para retirar en la facultad los coordinamos contigo.", acciones: [WHATSAPP] };
  }

  // Personas y redes
  if (tiene(texto, /\b(whatsapp|wasap|wsp|humano|persona|asesor|asesora|agente|vendedor|contacto|contactar|telefono|celular|numero|llamar|hablar con)\b/)) {
    return { tema: "whatsapp", texto: `Claro. Si prefieres, te paso con una persona de MERKA por WhatsApp: ${tienda.whatsappVisible}. Te responden para confirmar stock, tallas y pagos.`, acciones: [WHATSAPP], voz: "whatsapp" };
  }
  if (tiene(texto, /\b(instagram|insta|tiktok|redes|red social|redes sociales|facebook)\b/)) {
    return { tema: "redes", texto: `Nos encuentras en Instagram como ${tienda.instagramUsuario} y en TikTok como ${tienda.tiktokUsuario}. Ahí anunciamos lanzamientos y eventos.` };
  }

  // Compra, pago y entrega
  if (tiene(texto, /\b(como (compro|pido|hago|comprar|pedir|funciona)|hacer (un |mi )?pedido|proceso de compra|quiero comprar|quiero pedir|pasos)\b/)) {
    return {
      tema: "como_comprar",
      texto: "Es muy fácil: 1) agrega los productos al carrito y elige talla y color, 2) en el carrito completa tu nombre, la entrega y el pago, 3) toca «Enviar pedido» y se abre WhatsApp con todo listo. Te respondemos para confirmar.",
      acciones: [IR_TIENDA, { tipo: "carrito", etiqueta: "Ver mi carrito" }],
    };
  }
  if (tiene(texto, /\b(pago|pagos|pagar|transferencia|efectivo|tarjeta|deuna|deposito|banco)\b/)) {
    return { tema: "pago", texto: "Puedes pagar por transferencia bancaria o en efectivo al retirar. El pago se coordina por WhatsApp; en la página nunca te pedimos datos de tarjeta." };
  }
  if (tiene(texto, /\b(envio|envios|entrega|entregas|retiro|retirar|domicilio|delivery|llega|despacho|enviar a)\b/)) {
    return { tema: "entrega", texto: `Puedes retirar sin costo en la ${tienda.retiro} (presenta tu carné), o coordinar la entrega en otro punto de Riobamba por WhatsApp.` };
  }
  if (tiene(texto, /\b(donde (estan|queda|quedan|ubican|los encuentro)|ubicacion|direccion|local|tienda fisica)\b/)) {
    return { tema: "ubicacion", texto: `Estamos en la ${tienda.retiro}, ${tienda.ciudad}. Ahí puedes retirar tus pedidos.` };
  }
  if (tiene(texto, /\b(cambio|cambiar|devolucion|devolver|no me queda|garantia)\b/)) {
    return { tema: "cambios", texto: "Si una prenda no te queda, escríbenos por WhatsApp y coordinamos el cambio según las tallas disponibles.", acciones: [WHATSAPP] };
  }
  if (tiene(texto, /\b(carrito|mi pedido|mi compra|que llevo|que tengo)\b/)) {
    return { tema: "carrito", texto: "Aquí tienes tu carrito.", acciones: [{ tipo: "carrito", etiqueta: "Ver mi carrito" }, { tipo: "ir", etiqueta: "Ir a pagar", a: "/carrito" }] };
  }

  // Eventos
  if (tiene(texto, /\b(evento|eventos|lanzamiento|taller|talleres|feria|concurso|pop up|popup|actividad|actividades)\b/)) {
    const lista = proximos().slice(0, 2);
    if (!lista.length) return { tema: "eventos", texto: "Por ahora no hay eventos próximos publicados. Síguenos en Instagram para enterarte primero.", acciones: [{ tipo: "ir", etiqueta: "Ver eventos", a: "/eventos" }] };
    return {
      tema: "eventos",
      texto: `Se viene: ${lista.map((e) => `«${e.titulo}», el ${fechaLarga(e.fecha)}${e.inicio ? ` a las ${e.inicio}` : ""} en ${e.lugar}`).join("; y ")}.`,
      eventos: lista.map((e) => e.id),
      acciones: [{ tipo: "ir", etiqueta: "Ver todos los eventos", a: "/eventos" }],
    };
  }

  // Privacidad
  if (tiene(texto, /\b(cookie|cookies|privacidad|mis datos|datos personales|analytics|analitica)\b/)) {
    return { tema: "privacidad", texto: "Solo usamos analítica si la aceptas en el aviso de cookies, y puedes cambiarlo cuando quieras. Este chat no guarda tus mensajes en ningún servidor.", acciones: [{ tipo: "ir", etiqueta: "Política de privacidad", a: "/privacidad" }, { tipo: "ir", etiqueta: "Política de cookies", a: "/cookies" }] };
  }

  // Catálogo
  const encontrados = buscarProductos(texto);
  if (encontrados.length && encontrados.length < productos.length / 2) return { ...sobreProductos(texto, encontrados), color: colorPedido(texto) };

  const categoria = categoriaMencionada(texto);
  if (categoria) {
    const cat = categorias.find((c) => c.slug === categoria)!;
    const lista = productos.filter((p) => p.categoria === categoria);
    return { tema: "categoria", texto: `En ${cat.nombre} tenemos ${lista.length} productos: ${listaNombres(lista)}.`, productos: skus(lista, 4), acciones: [{ tipo: "ir", etiqueta: `Ver ${cat.nombre}`, a: `/tienda?categoria=${categoria}` }], voz: "encontre" };
  }

  if (tiene(texto, /\b(talla|tallas|medida|medidas|size)\b/)) {
    return { tema: "tallas", texto: "Las prendas (camisetas, polos, hoodies y chompas) son de corte unisex en tallas S, M, L y XL. Gorras y gorros son talla única. Si dudas entre dos tallas, pregúntanos por WhatsApp antes de confirmar.", sugerencias: ["Ver ropa", "Hablar con una persona"] };
  }

  const tope = precioMaximo(texto);
  if (tope !== undefined || tiene(texto, /\b(barato|barata|baratos|economico|economica|economicos|precio bajo|poco dinero)\b/)) {
    const lista = productos.filter((p) => tope === undefined || p.precio <= tope).sort((a, b) => a.precio - b.precio);
    if (!lista.length) return { tema: "precio", texto: `No tenemos productos de ${dinero(tope!)} o menos. El más económico cuesta ${dinero(Math.min(...productos.map((p) => p.precio)))}.` };
    return {
      tema: "precio",
      texto: tope !== undefined ? `Tengo ${lista.length} productos de ${dinero(tope)} o menos. Los más económicos son: ${listaNombres(lista.slice(0, 3))}.` : `Los más económicos son: ${listaNombres(lista.slice(0, 3))}.`,
      productos: skus(lista),
      acciones: [{ tipo: "ir", etiqueta: "Ver en la tienda", a: `/tienda?orden=precio-asc${tope !== undefined ? `&max=${Math.max(1, Math.floor(tope))}` : ""}` }],
      voz: "encontre",
    };
  }

  if (tiene(texto, /\b(recomienda|recomiendas|recomendacion|popular|populares|vendido|vendidos|favorito|favoritos|regalo|regalar|mejor|top|destacado)\b/)) {
    const lista = productos.filter((p) => p.destacado);
    return { tema: "recomendados", texto: `Los favoritos de MERKA son: ${listaNombres(lista.slice(0, 4))}.`, productos: skus(lista, 4), voz: "encontre" };
  }

  if (tiene(texto, /\b(productos|producto|catalogo|que venden|que tienen|que hay|todo|ver productos|merch)\b/)) {
    return {
      tema: "catalogo",
      texto: `Tenemos ${productos.length} productos en 5 secciones: ${categorias.map((c) => `${c.nombre} (${productos.filter((p) => p.categoria === c.slug).length})`).join(", ")}. ¿Cuál quieres ver?`,
      sugerencias: categorias.map((c) => `Ver ${c.nombre.toLowerCase()}`).concat("Lo más vendido"),
      acciones: [IR_TIENDA],
    };
  }

  if (tiene(texto, /^(hola|holi|holaa|buenas|buenos dias|buenas tardes|buenas noches|buen dia|hey|que tal|saludos)\b/)) {
    return { ...SALUDO, voz: undefined, texto: "¡Hola! ¿En qué puedo ayudarte hoy?" };
  }
  if (tiene(texto, /\b(gracias|grax|chevere|genial|excelente|perfecto|buenisimo|ok|vale|listo)\b/)) {
    return { tema: "gracias", texto: "¡Con gusto! ¿Te ayudo con algo más?", sugerencias: ["Ver productos", "¿Cómo compro?"] };
  }

  return {
    tema: "no_entendido",
    texto: "Mmm, no estoy seguro de haberte entendido. Puedo ayudarte con productos, precios, tallas, pedidos y eventos. Si prefieres, te paso con una persona por WhatsApp.",
    sugerencias: SUGERENCIAS_INICIO,
    acciones: [WHATSAPP],
  };
}

/** Respuesta después de agregar un producto desde el chat. */
export const respuestaAgregado = (p: Producto, opciones: string, cantidadTotal: number, total: number): Respuesta => ({
  tema: "agregado",
  texto: `¡Excelente elección! Ya agregué ${p.nombre}${opciones ? ` (${opciones})` : ""} a tu carrito. Llevas ${cantidadTotal} ${cantidadTotal === 1 ? "producto" : "productos"} por ${dinero(total)}.`,
  acciones: [{ tipo: "ir", etiqueta: "Ir a pagar", a: "/carrito" }],
  sugerencias: ["Ver productos", "¿Cómo compro?"],
  voz: "carrito",
});
