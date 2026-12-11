// Eventos MERKA: calendario propuesto, generado con IA a partir de la
// identidad de la tienda. Fechas y detalles se confirman en redes sociales.

export type TipoEvento = "Lanzamiento" | "Taller" | "Comunidad" | "Feria" | "Concurso" | "Pop-up";

export type Evento = {
  id: string;
  titulo: string;
  tipo: TipoEvento;
  fecha: string; // AAAA-MM-DD
  inicio?: string; // HH:MM (hora de Ecuador)
  fin?: string;
  lugar: string;
  resumen: string;
  incluye: string[];
};

export const eventos: Evento[] = [
  {
    id: "lanzamiento-coleccion-2027",
    titulo: "Lanzamiento Colección MKT 2027",
    tipo: "Lanzamiento",
    fecha: "2027-01-20",
    inicio: "10:00",
    fin: "16:00",
    lugar: "Facultad de Administración de Empresas, ESPOCH",
    resumen: "Presentamos los nuevos hoodies, chompas y camisetas de la carrera. Ven a verlos, pruébate tu talla y aparta el tuyo antes que nadie.",
    incluye: ["Probador de tallas S a XL", "Preventa de la colección", "Rincón de fotos MERKA"],
  },
  {
    id: "taller-marca-personal",
    titulo: "Taller: tu marca personal en redes",
    tipo: "Taller",
    fecha: "2027-02-03",
    inicio: "18:00",
    fin: "19:30",
    lugar: "En vivo por Instagram @merkaespoch",
    resumen: "Un taller corto y práctico para presentar tu perfil profesional en Instagram, TikTok y LinkedIn como lo haría un estudiante de Marketing.",
    incluye: ["Checklist de perfil profesional", "Ejemplos de biografías que venden", "Preguntas en vivo"],
  },
  {
    id: "dia-del-hoodie",
    titulo: "Día del Hoodie MKT",
    tipo: "Comunidad",
    fecha: "2027-02-18",
    lugar: "Campus ESPOCH, Riobamba",
    resumen: "Ese día todos a clases con el hoodie de la carrera. Tómate una foto con tu grupo, etiquétanos y las mejores aparecen en nuestras redes.",
    incluye: ["Foto grupal por paralelo", "Publicación en @merkaespoch", "Stickers para quienes participen"],
  },
  {
    id: "feria-emprendimiento-merch",
    titulo: "Feria de Emprendimiento y Merch",
    tipo: "Feria",
    fecha: "2027-03-10",
    inicio: "09:00",
    fin: "15:00",
    lugar: "Patio de la Facultad de Administración de Empresas",
    resumen: "Stand de MERKA con todo el catálogo para ver, tocar y llevar en el momento, junto a los emprendimientos de estudiantes de la facultad.",
    incluye: ["Catálogo completo en exhibición", "Compra y retiro en el stand", "Charlas cortas de emprendedores"],
  },
  {
    id: "concurso-diseno",
    titulo: "Concurso: diseña el próximo producto MERKA",
    tipo: "Concurso",
    fecha: "2027-03-24",
    lugar: "En línea · envía tu propuesta por WhatsApp",
    resumen: "Propón el diseño de una camiseta o de un sticker con la identidad de Marketing ESPOCH. La comunidad vota en Instagram por su favorito.",
    incluye: ["Categoría camiseta y categoría sticker", "Votación abierta en Instagram", "Reconocimiento en nuestras redes"],
  },
  {
    id: "bienvenida-nuevos",
    titulo: "Pop-up MERKA: bienvenida a nuevos estudiantes",
    tipo: "Pop-up",
    fecha: "2027-04-14",
    inicio: "10:00",
    fin: "13:00",
    lugar: "Facultad de Administración de Empresas, ESPOCH",
    resumen: "Para quienes empiezan la carrera: arma tu kit de inicio de semestre con lanyard, agenda, esfero y stickers, y conoce a la comunidad MERKA.",
    incluye: ["Kit de inicio de semestre", "Recorrido por la facultad", "Asesoría para elegir tu talla"],
  },
];
