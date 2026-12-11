// Catálogo MERKA: 20 productos tomados de "Catalogo MERKA 20 productos.xlsx".
// Precio y stock vienen del Excel. Los textos son descripciones de venta.

export type CategoriaSlug = "ropa" | "accesorios" | "papeleria" | "hogar-y-bebidas" | "tecnologia";

export type Categoria = {
  slug: CategoriaSlug;
  nombre: string;
  descripcion: string;
  icono: IconoProducto;
};

export type IconoProducto =
  | "camiseta" | "gorra" | "gorro" | "mochila" | "bolso" | "llavero" | "carnet" | "pulsera"
  | "cuaderno" | "agenda" | "esfero" | "sticker" | "taza" | "termo" | "botella" | "mouse" | "usb";

export type Color = { nombre: string; hex: string };

export type Producto = {
  sku: string;
  slug: string;
  nombre: string;
  categoria: CategoriaSlug;
  precio: number;
  stock: number;
  descripcionCorta: string;
  descripcion: string;
  tallas?: string[];
  colores: Color[];
  imagen?: string;
  icono: IconoProducto;
  etiquetas: string[];
  destacado?: boolean;
};

const C = {
  vino: { nombre: "Vino", hex: "#6b1229" },
  rojo: { nombre: "Rojo", hex: "#b3122e" },
  negro: { nombre: "Negro", hex: "#161616" },
  blanco: { nombre: "Blanco", hex: "#f4f2ef" },
  marino: { nombre: "Azul marino", hex: "#1c2540" },
  natural: { nombre: "Natural", hex: "#e3d6bd" },
  grafito: { nombre: "Grafito con tapa roja", hex: "#2f3033" },
  plata: { nombre: "Plateado", hex: "#c4c7cc" },
} satisfies Record<string, Color>;

const TALLAS_ROPA = ["S", "M", "L", "XL"];

export const categorias: Categoria[] = [
  { slug: "ropa", nombre: "Ropa", descripcion: "Camisetas, polos, hoodies y chompas de corte unisex con la identidad MKT.", icono: "camiseta" },
  { slug: "accesorios", nombre: "Accesorios", descripcion: "Gorras, mochilas, tote bags y detalles para llevar tu carrera a todas partes.", icono: "mochila" },
  { slug: "papeleria", nombre: "Papelería", descripcion: "Cuadernos, agendas, esferos y stickers para tus clases y entregas.", icono: "cuaderno" },
  { slug: "hogar-y-bebidas", nombre: "Hogar y bebidas", descripcion: "Tazas, termos y botellas que te acompañan de clase en clase.", icono: "termo" },
  { slug: "tecnologia", nombre: "Tecnología", descripcion: "Mouse pads y memorias USB para tus trabajos y presentaciones.", icono: "usb" },
];

export const productos: Producto[] = [
  {
    sku: "MK-001", slug: "camiseta-con-logo", nombre: "Camiseta con logo", categoria: "ropa", precio: 12, stock: 30,
    descripcionCorta: "Camiseta de corte unisex con el logo MKT Marketing ESPOCH al frente. Básica, cómoda y lista para el campus.",
    descripcion: "La prenda más versátil de la colección. Una camiseta de corte unisex con el logo MKT Marketing ESPOCH al frente, pensada para usarla en clases, salidas de campo y eventos de la carrera. Combínala con jean, jogger o debajo de tu hoodie.",
    tallas: TALLAS_ROPA, colores: [C.blanco, C.negro, C.vino], imagen: "/fotos/camiseta-con-logo.webp", icono: "camiseta",
    etiquetas: ["camiseta", "ropa", "logo MKT", "unisex"],
  },
  {
    sku: "MK-002", slug: "camiseta-polo-bordada", nombre: "Camiseta polo bordada", categoria: "ropa", precio: 18, stock: 20,
    descripcionCorta: "Polo con el logo MKT bordado en el pecho. Un look más formal para exposiciones, ferias y eventos de la carrera.",
    descripcion: "Cuando necesitas verte profesional sin dejar de ser tú. El polo MERKA lleva el logo MKT bordado en el pecho y es ideal para exposiciones, ferias de emprendimiento, casas abiertas y prácticas. Corte unisex.",
    tallas: TALLAS_ROPA, colores: [C.vino, C.blanco, C.marino], imagen: "/fotos/camiseta-polo-bordada.webp", icono: "camiseta",
    etiquetas: ["polo", "bordado", "formal", "unisex"],
  },
  {
    sku: "MK-003", slug: "hoodie-universitario", nombre: "Hoodie universitario", categoria: "ropa", precio: 28, stock: 20,
    descripcionCorta: "El clásico de la carrera: hoodie con capucha y el logo MKT Marketing ESPOCH al frente. El que ves en el campus.",
    descripcion: "El hoodie que identifica a la carrera. Capucha, bolsillo canguro y el logo MKT Marketing ESPOCH al frente. Abriga en las mañanas de Riobamba y se ve bien en cualquier foto del campus. Disponible en rojo, azul marino y negro.",
    tallas: TALLAS_ROPA, colores: [C.rojo, C.marino, C.negro], imagen: "/fotos/hoodie.webp", icono: "camiseta",
    etiquetas: ["hoodie", "buzo", "capucha", "unisex"], destacado: true,
  },
  {
    sku: "MK-004", slug: "chompa-con-cierre", nombre: "Chompa con cierre", categoria: "ropa", precio: 32, stock: 15,
    descripcionCorta: "Chompa con cierre completo y logo MKT. Abriga en las mañanas frías de Riobamba sin perder estilo.",
    descripcion: "Para los días de viento a la sombra del Chimborazo. Chompa con cierre completo, cuello alto y el logo MKT. Fácil de poner y quitar entre clase y clase, y perfecta para viajes de estudio. Corte unisex.",
    tallas: TALLAS_ROPA, colores: [C.negro, C.vino], imagen: "/fotos/chompa-con-cierre.webp", icono: "camiseta",
    etiquetas: ["chompa", "cierre", "abrigo", "unisex"],
  },
  {
    sku: "MK-005", slug: "gorra-bordada", nombre: "Gorra bordada", categoria: "accesorios", precio: 9, stock: 30,
    descripcionCorta: "Gorra ajustable con el logo MKT bordado en relieve. El toque final para tu look universitario.",
    descripcion: "La gorra roja de la carrera, con el logo MKT Marketing ESPOCH bordado en relieve. Tiene cierre ajustable atrás, así que le queda bien a cualquiera. Ideal para el sol del mediodía en el campus.",
    tallas: ["Única (ajustable)"], colores: [C.rojo], imagen: "/fotos/gorra.webp", icono: "gorra",
    etiquetas: ["gorra", "bordado", "ajustable"], destacado: true,
  },
  {
    sku: "MK-006", slug: "gorro-de-lana", nombre: "Gorro de lana", categoria: "accesorios", precio: 8, stock: 20,
    descripcionCorta: "Gorro tejido con el logo MKT. Indispensable para las mañanas frías de Riobamba.",
    descripcion: "Un gorro tejido que abriga sin apretar, con el logo MKT al frente. Talla única que se adapta a todos. Perfecto para las clases de las siete de la mañana y las salidas de campo.",
    tallas: ["Única"], colores: [C.negro, C.vino], imagen: "/fotos/gorro-de-lana.webp", icono: "gorro",
    etiquetas: ["gorro", "lana", "frío"],
  },
  {
    sku: "MK-007", slug: "mochila-universitaria", nombre: "Mochila universitaria", categoria: "accesorios", precio: 22, stock: 15,
    descripcionCorta: "Compartimento acolchado para laptop, bolsillo frontal y logo bordado. Todo tu día en un solo lugar.",
    descripcion: "Lleva laptop, cuadernos y tomatodo sin complicarte. La mochila MERKA tiene compartimento acolchado para laptop, bolsillo frontal para lo que usas a cada rato y el logo bordado. En color vino, el color de la carrera.",
    colores: [C.vino], imagen: "/fotos/mochila.webp", icono: "mochila",
    etiquetas: ["mochila", "laptop", "bordado"], destacado: true,
  },
  {
    sku: "MK-008", slug: "tote-bag-de-lona", nombre: "Tote bag de lona", categoria: "accesorios", precio: 6, stock: 40,
    descripcionCorta: "Lona de algodón resistente con logo bordado. Ligera, práctica y lista para tu día.",
    descripcion: "La bolsa que va con todo. Tote bag de lona de algodón con el logo bordado, ideal para cuadernos, la compra del día o tus cosas del gimnasio. Ligera, resistente y reutilizable.",
    colores: [C.natural], imagen: "/fotos/tote-bag.webp", icono: "bolso",
    etiquetas: ["tote bag", "lona", "reutilizable"], destacado: true,
  },
  {
    sku: "MK-009", slug: "llavero-metalico", nombre: "Llavero metálico", categoria: "accesorios", precio: 2.5, stock: 60,
    descripcionCorta: "Llavero metálico con el logo MKT. Un detalle pequeño para llevar tu carrera a todas partes.",
    descripcion: "Pequeño, resistente y con el logo MKT. Un llavero metálico para tus llaves, tu mochila o para regalar a quien está por entrar a la carrera.",
    colores: [C.plata], imagen: "/fotos/llavero-metalico.webp", icono: "llavero",
    etiquetas: ["llavero", "metal", "regalo"],
  },
  {
    sku: "MK-010", slug: "lanyard-portacarnet", nombre: "Lanyard portacarnet", categoria: "accesorios", precio: 2, stock: 80,
    descripcionCorta: "Cinta portacarnet con la marca MKT Marketing ESPOCH. Tu carné siempre a la mano en la facultad.",
    descripcion: "Tu carné siempre visible y a la mano. Lanyard con la marca MKT Marketing ESPOCH, útil para clases, eventos, congresos y prácticas preprofesionales.",
    colores: [C.vino], imagen: "/fotos/lanyard-portacarnet.webp", icono: "carnet",
    etiquetas: ["lanyard", "carné", "eventos"],
  },
  {
    sku: "MK-011", slug: "pulsera-de-silicona", nombre: "Pulsera de silicona", categoria: "accesorios", precio: 1, stock: 100,
    descripcionCorta: "Pulsera de silicona con el mensaje MKT ESPOCH. Ideal para ferias, eventos y bienvenidas.",
    descripcion: "El accesorio más fácil de compartir. Pulsera de silicona con el mensaje MKT ESPOCH, perfecta para identificar a tu grupo en ferias, casas abiertas y bienvenidas a nuevos estudiantes.",
    colores: [C.rojo, C.negro], imagen: "/fotos/pulsera-de-silicona.webp", icono: "pulsera",
    etiquetas: ["pulsera", "silicona", "eventos"],
  },
  {
    sku: "MK-012", slug: "cuaderno-anillado", nombre: "Cuaderno anillado", categoria: "papeleria", precio: 3.5, stock: 60,
    descripcionCorta: "Cuaderno anillado con portada MERKA para tus apuntes, mapas mentales y lluvias de ideas.",
    descripcion: "Para apuntes de clase, mapas mentales y la próxima gran campaña. Cuaderno anillado con portada MERKA que se abre por completo sobre la mesa para escribir cómodo.",
    colores: [C.vino], imagen: "/fotos/cuaderno-anillado.webp", icono: "cuaderno",
    etiquetas: ["cuaderno", "apuntes", "clases"],
  },
  {
    sku: "MK-013", slug: "agenda-universitaria", nombre: "Agenda universitaria", categoria: "papeleria", precio: 9, stock: 25,
    descripcionCorta: "Tapa dura con acabado tipo cuero y hojas rayadas. Tus entregas y exposiciones, siempre organizadas.",
    descripcion: "Organiza tu semestre: entregas, exposiciones, exámenes y reuniones de grupo. La agenda MERKA tiene tapa dura con acabado tipo cuero y hojas rayadas. Tus ideas, siempre contigo.",
    colores: [C.vino], imagen: "/fotos/agenda.webp", icono: "agenda",
    etiquetas: ["agenda", "organización", "tapa dura"], destacado: true,
  },
  {
    sku: "MK-014", slug: "esfero-personalizado", nombre: "Esfero personalizado", categoria: "papeleria", precio: 1, stock: 150,
    descripcionCorta: "Esfero con el logo MKT. Escribe tus mejores ideas con la marca de tu carrera.",
    descripcion: "El esfero que siempre te piden prestado. Con el logo MKT, ideal para tomar apuntes, firmar asistencias y llevar en el kit de bienvenida.",
    colores: [C.negro], imagen: "/fotos/esfero-personalizado.webp", icono: "esfero",
    etiquetas: ["esfero", "bolígrafo", "papelería"],
  },
  {
    sku: "MK-015", slug: "set-de-stickers", nombre: "Set de stickers", categoria: "papeleria", precio: 1.5, stock: 100,
    descripcionCorta: "Stickers con frases y diseños de Marketing ESPOCH para tu laptop, cuaderno o termo.",
    descripcion: "Personaliza tu laptop, tu cuaderno o tu termo. Un set de stickers con frases y diseños de Marketing ESPOCH para mostrar con orgullo de qué carrera eres.",
    colores: [C.vino], imagen: "/fotos/set-de-stickers.webp", icono: "sticker",
    etiquetas: ["stickers", "laptop", "diseño"],
  },
  {
    sku: "MK-016", slug: "taza-de-ceramica", nombre: "Taza de cerámica", categoria: "hogar-y-bebidas", precio: 6, stock: 30,
    descripcionCorta: "Taza de cerámica con el logo MKT. Para el café de la mañana o las noches de entregas.",
    descripcion: "Para el café antes de clases o la noche antes de la entrega final. Taza de cerámica con el logo MKT, un regalo que siempre queda bien.",
    colores: [C.blanco], imagen: "/fotos/taza-de-ceramica.webp", icono: "taza",
    etiquetas: ["taza", "café", "regalo"],
  },
  {
    sku: "MK-017", slug: "termo-de-acero", nombre: "Termo de acero", categoria: "hogar-y-bebidas", precio: 14, stock: 20,
    descripcionCorta: "Acero inoxidable con tapa roja. Mantiene tu bebida fría o caliente de clase en clase.",
    descripcion: "Tu bebida a la temperatura que te gusta durante toda la jornada. Termo de acero inoxidable con tapa roja y el logo MKT Marketing ESPOCH. Cabe en el bolsillo lateral de la mochila.",
    colores: [C.grafito], imagen: "/fotos/tomatodo.webp", icono: "termo",
    etiquetas: ["termo", "tomatodo", "acero inoxidable"], destacado: true,
  },
  {
    sku: "MK-018", slug: "botella-deportiva", nombre: "Botella deportiva", categoria: "hogar-y-bebidas", precio: 7, stock: 30,
    descripcionCorta: "Botella deportiva reutilizable con logo MKT. Hidratación para el gimnasio, la cancha o el campus.",
    descripcion: "Reutilizable y ligera, para el gimnasio, los interfacultades o el día a día en el campus. Botella deportiva con el logo MKT.",
    colores: [C.negro, C.rojo], imagen: "/fotos/botella-deportiva.webp", icono: "botella",
    etiquetas: ["botella", "deporte", "reutilizable"],
  },
  {
    sku: "MK-019", slug: "mouse-pad", nombre: "Mouse pad", categoria: "tecnologia", precio: 4, stock: 40,
    descripcionCorta: "Mouse pad con diseño MERKA. Dale identidad a tu escritorio mientras trabajas en tus proyectos.",
    descripcion: "Dale identidad a tu escritorio. Mouse pad con diseño MERKA para tus horas de diseño de campañas, análisis de datos y trabajos en grupo.",
    colores: [C.negro], imagen: "/fotos/mouse-pad.webp", icono: "mouse",
    etiquetas: ["mouse pad", "escritorio", "tecnología"],
  },
  {
    sku: "MK-020", slug: "memoria-usb-32-gb", nombre: "Memoria USB 32 GB", categoria: "tecnologia", precio: 10, stock: 20,
    descripcionCorta: "Memoria USB de 32 GB con la marca MKT. Lleva tus presentaciones y trabajos finales a todas partes.",
    descripcion: "Tus presentaciones, videos y trabajos finales siempre contigo. Memoria USB de 32 GB con la marca MKT, práctica para exposiciones y defensas.",
    colores: [C.plata], imagen: "/fotos/memoria-usb-32-gb.webp", icono: "usb",
    etiquetas: ["USB", "32 GB", "almacenamiento"],
  },
];

export const buscarProducto = (slug: string) => productos.find((p) => p.slug === slug);
export const categoriaDe = (slug: CategoriaSlug) => categorias.find((c) => c.slug === slug)!;
export const productosDe = (slug: CategoriaSlug) => productos.filter((p) => p.categoria === slug);
