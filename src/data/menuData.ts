export interface Dish {
  nombre: string;
  descripcion?: string;
  imagen?: string;
  precio: string;
  tamano?: string;
  tag?: string;
  destacado?: boolean;
}

export interface Category {
  id: string;
  nombre: string;
  descripcion?: string;
  items: Dish[];
}

export const DEFAULT_MENU_DATA: Category[] = [
  {
    id: "caldos-de-gallina",
    nombre: "Caldos de Gallina",
    descripcion: "Reconfortantes caldos de gallina con fideos, papa, huevo duro y presa a tu elección.",
    items: [
      {
        nombre: "Caldo de Gallina con Presa Grande",
        descripcion: "Caldo de gallina en presentación grande, servido con una jugosa presa grande, fideos, papa y huevo. Puede solicitarse acevichado por un pago adicional de S/.3.00.",
        precio: "S/.30.00",
        tamano: "Grande",
        tag: "Acevichado + S/.3.00",
        imagen: "/caldo_gallina.png",
        destacado: true
      },
      {
        nombre: "Caldo de Gallina con Presa Mediana",
        descripcion: "Caldo de gallina servido con una presa mediana, acompañamientos tradicionales y caldo sustancioso. Puede solicitarse acevichado por un pago adicional de S/.3.00.",
        precio: "S/.20.00",
        tamano: "Mediana",
        tag: "Acevichado + S/.3.00",
        imagen: "/caldo_gallina.png",
        destacado: true
      },
      {
        nombre: "Caldo de Gallina con Presa Chica",
        descripcion: "Caldo de gallina reconfortante servido con una presa chica y sus acompañamientos caseros.",
        precio: "S/.15.00",
        tamano: "Chica",
        imagen: "/caldo_gallina.png"
      },
      {
        nombre: "Caldo de Gallina Junior",
        descripcion: "Porción junior de caldo de gallina, ideal para una porción ligera y reconfortante.",
        precio: "S/.10.00",
        tamano: "Junior",
        imagen: "/caldo_gallina.png"
      }
    ]
  },
  {
    id: "broaster",
    nombre: "Broaster",
    descripcion: "Crujiente pollo broaster acompañado de papas doradas amarillas, arroz blanco y ensalada fresca.",
    items: [
      {
        nombre: "Alita Broaster",
        descripcion: "Alita de pollo preparada al estilo broaster súper crocante, acompañada de arroz blanco, papas fritas amarillas y ensalada fresca. Opción de cambio a arroz chaufa (+S/.2.00).",
        precio: "S/.12.00",
        tag: "Chaufa + S/.2.00",
        imagen: "/pollo_broaster.png"
      },
      {
        nombre: "Rabadilla Broaster",
        descripcion: "Rabadilla de pollo sazonada al estilo broaster, acompañada de arroz blanco, papas fritas amarillas y ensalada fresca. Opción de cambio a arroz chaufa (+S/.2.00).",
        precio: "S/.14.00",
        tag: "Chaufa + S/.2.00",
        imagen: "/pollo_broaster.png"
      },
      {
        nombre: "Pierna Broaster",
        descripcion: "Jugosa pierna de pollo frita al estilo broaster crocante, servida con arroz blanco, papas amarillas y ensalada. Opción de cambio a arroz chaufa (+S/.2.00).",
        precio: "S/.14.00",
        tag: "Chaufa + S/.2.00",
        imagen: "/pollo_broaster.png",
        destacado: true
      },
      {
        nombre: "Pecho Broaster",
        descripcion: "Generoso pecho de pollo broaster súper crocante y jugoso, acompañado de arroz blanco, papas fritas amarillas y ensalada. Opción de cambio a arroz chaufa (+S/.2.00).",
        precio: "S/.17.00",
        tag: "Chaufa + S/.2.00",
        imagen: "/pollo_broaster.png",
        destacado: true
      }
    ]
  },
  {
    id: "chaufas-y-aeropuertos",
    nombre: "Chaufas y Aeropuertos",
    descripcion: "Especialidades al wok con auténtico sazón chifa-criollo.",
    items: [
      {
        nombre: "Chaufa de Pollo",
        descripcion: "Sabroso arroz chaufa salteado al wok con trozos de pollo sazonados, cebollita china y cebollitas sésamo.",
        precio: "S/.18.00"
      },
      {
        nombre: "Chaufa de Carne",
        descripcion: "Arroz chaufa preparado al wok con finos trozos de carne salteada y vegetales.",
        precio: "S/.20.00"
      },
      {
        nombre: "Chaufa de Gallina",
        descripcion: "Arroz chaufa salteado con jugosa carne de gallina deshilachada y sazón casera.",
        precio: "S/.20.00"
      },
      {
        nombre: "Chaufa de Chancho",
        descripcion: "Arroz chaufa crujiente preparado con generosa carne de chancho dorada.",
        precio: "S/.20.00"
      },
      {
        nombre: "Chaufa de Cecina",
        descripcion: "Arroz chaufa regional preparado con sabrosa cecina ahumada.",
        precio: "S/.20.00"
      },
      {
        nombre: "Aeropuerto de Pollo",
        descripcion: "Combinado contundente de arroz chaufa y tallarines salteados al wok con trozos de pollo.",
        precio: "S/.20.00",
        destacado: true
      },
      {
        nombre: "Aeropuerto de Carne",
        descripcion: "Fusión especial de chaufa y tallarines salteados con carne de res al wok.",
        precio: "S/.22.00"
      },
      {
        nombre: "Aeropuerto de Gallina",
        descripcion: "Plato tipo aeropuerto salteado al wok con carne de gallina y sabor ahumado.",
        precio: "S/.21.00"
      },
      {
        nombre: "Aeropuerto de Chancho",
        descripcion: "Aeropuerto contundente con crujientes trozos de chancho salteados al wok.",
        precio: "S/.22.00"
      },
      {
        nombre: "Aeropuerto de Cecina",
        descripcion: "Especialidad de aeropuerto preparado con cecina ahumada salteada al wok.",
        precio: "S/.22.00"
      }
    ]
  },
  {
    id: "criollos",
    nombre: "Criollos",
    descripcion: "Clásicos platos de la gastronomía criolla peruana preparados al momento.",
    items: [
      {
        nombre: "Pollo Saltado",
        descripcion: "Jugosos trozos de pollo salteados a fuego alto con cebollas, tomates, ají amarillo, servidos con papas fritas y arroz blanco.",
        precio: "S/.20.00"
      },
      {
        nombre: "Lomo Saltado",
        descripcion: "Clásico lomo saltado peruano a la sartén con cebollas gruesas, tomates, cilantro, servido con papas doradas y arroz.",
        precio: "S/.22.00",
        destacado: true
      },
      {
        nombre: "Cecina Saltada",
        descripcion: "Trozos de cecina ahumada salteados al estilo criollo con verduras frescas.",
        precio: "S/.22.00"
      },
      {
        nombre: "Tallarín Saltado de Pollo",
        descripcion: "Tallarines salteados al fuego con trozos de pollo, verduras crujientes y salsa de la casa.",
        precio: "S/.20.00"
      },
      {
        nombre: "Tallarín Saltado de Carne",
        descripcion: "Tallarines salteados con tiras de carne jugosa, verduras y toque ahumado.",
        precio: "S/.22.00"
      },
      {
        nombre: "Tallarín Saltado de Cecina",
        descripcion: "Tallarines salteados al estilo peruano con cecina ahumada de la selva.",
        precio: "S/.22.00"
      },
      {
        nombre: "Pollo a la Plancha con Ensalada",
        descripcion: "Filete de pollo a la plancha dorado en su punto, acompañado de ensalada fresca y guarnición.",
        precio: "S/.20.00"
      }
    ]
  },
  {
    id: "chicharrones",
    nombre: "Chicharrones",
    descripcion: "Crujientes bocados fritos en su punto exacto con sazón criollo.",
    items: [
      {
        nombre: "Chicharrón de Pollo",
        descripcion: "Trozos de pollo marinados en especias criollas y fritos hasta obtener una textura crocante y dorada.",
        precio: "S/.22.00"
      },
      {
        nombre: "Chicharrón de Gallina",
        descripcion: "Trozos seleccionados de gallina sazonados y fritos a la perfección con doradito especial.",
        precio: "S/.35.00",
        destacado: true
      },
      {
        nombre: "Chicharrón de Chancho",
        descripcion: "Crujientes trozos de carne de chancho dorados, acompañados de camote frito y salsa criolla.",
        precio: "S/.35.00",
        destacado: true
      }
    ]
  },
  {
    id: "horneados",
    nombre: "Horneados",
    descripcion: "Carnes asadas lentamente al horno con jugosa marinada tradicional.",
    items: [
      {
        nombre: "Chancho al Horno",
        descripcion: "Carne de chancho horneada a baja temperatura con corteza dorada y jugoso interior.",
        precio: "S/.30.00"
      },
      {
        nombre: "Pollo al Horno",
        descripcion: "Presas de pollo horneadas al estilo casero con especias aromáticas.",
        precio: "S/.23.00"
      },
      {
        nombre: "Cuy Entero al Horno",
        descripcion: "Cuy entero doradito al horno con especias andinas tradicionales y guarniciones caseras.",
        precio: "S/.60.00",
        destacado: true
      },
      {
        nombre: "Gallina Dorada",
        descripcion: "Gallina horneada y dorada a fuego lento con fina sazón de la casa.",
        precio: "S/.25.00"
      }
    ]
  },
  {
    id: "adicionales",
    nombre: "Adicionales",
    descripcion: "Complementos y extras para personalizar tu plato.",
    items: [
      {
        nombre: "Preparación Acevichada",
        descripcion: "Opción adicional para solicitar tu caldo de gallina grande o mediano con una fresca cobertura acevichada.",
        precio: "S/.3.00",
        tag: "Acevichado + S/.3.00"
      },
      {
        nombre: "Cambio a Arroz Chaufa",
        descripcion: "Adicional para reemplazar el arroz blanco tradicional de tu plato broaster por sabroso arroz chaufa.",
        precio: "S/.2.00",
        tag: "Chaufa + S/.2.00"
      }
    ]
  },
  {
    id: "promociones",
    nombre: "Promociones",
    descripcion: "¡Aprovecha nuestras ofertas especiales!",
    items: [
      {
        nombre: "Gaseosa Gratis",
        descripcion: "Disfruta de una gaseosa gratis por la compra de tus platos Broaster seleccionados.",
        precio: "Gratis",
        tag: "Gaseosa Gratis",
        destacado: true
      }
    ]
  }
];
