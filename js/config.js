/**
 * CONFIGURACIÓN CENTRAL DE LA INVITACIÓN (DEMO XV AÑOS)
 * Cambia cualquier dato aquí y toda la invitación (calendario, cuenta regresiva,
 * Google/Apple Calendar, WhatsApp, RSVP y galería) se actualiza automáticamente.
 *
 * Para probar pases personalizados abre la URL con parámetros:
 *   index.html?invitado=Familia+Morales+Ruiz&pases=6
 */
window.INVITACION_CONFIG = {
  modoDemo: true,

  evento: {
    tipo: "MIS QUINCE AÑOS",
    nombre: "Sofía",
    nombreCompleto: "Sofía Valenzuela Ortega",
    fraseHero: "Una noche para soñar",
    fechaISO: "2027-03-20T18:00:00-06:00",
    fechaFinISO: "2027-03-21T02:00:00-06:00",
    etiquetaFechaCorta: "20 · MARZO · 2027",
    etiquetaFechaLarga: "SÁBADO · 20 · MARZO · 2027",
    anio: 2027,
    hashtag: "#XVSofía2027",
    instagramUrl: "https://www.instagram.com/explore/tags/xvsofia2027/",
    pieEstudio: "DEMO INTERACTIVO · INVITACIÓN DIGITAL XV AÑOS",
  },

  bienvenida: {
    etiqueta: "UN SUEÑO HECHO REALIDAD",
    titulo: "Hay momentos que brillan para siempre.",
    parrafo:
      "Con la bendición de Dios y el amor de mi familia, ha llegado el día de celebrar quince años llenos de historia, risas y sueños cumplidos. Me hará muy feliz compartir contigo esta noche tan especial.",
    firma: "Sofía",
  },

  familia: {
    etiqueta: "QUIENES HACEN POSIBLE ESTE SUEÑO",
    titulo: "Con el amor de mi familia",
    padres: ["Ricardo Valenzuela Mora", "Elena Ortega Salazar"],
    padrinos: ["Alejandro Ruiz Campos", "Mariana Delgado Soto"],
  },

  calendario: {
    etiqueta: "RESERVA ESTE DÍA PARA MÍ",
    titulo: "Una fecha, mil emociones",
    descripcion: "El día en que celebraré mis quince años.",
    tituloCalendario: "XV años de Sofía",
    detallesCalendario:
      "Acompáñame a celebrar mis quince años. Ceremonia 6:00 p. m., recepción 7:30 p. m.",
    ubicacionCalendario: "Hacienda Santa Lucía, Camino Real 240",
  },

  ubicaciones: [
    {
      tipo: "La ceremonia",
      nombre: "Capilla de San Miguel Arcángel",
      direccion: "Camino a la Hacienda Km 4, Col. Los Encinos · [Ciudad demo]",
      hora: "6:00 p. m.",
      imagen: "assets/img/capilla-caballo.jpg",
      alt: "Capilla blanca de estilo gótico con la quinceañera y su caballo",
      objectPosition: "52% 8%",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Capilla+San+Miguel+Arcangel",
    },
    {
      tipo: "La celebración",
      nombre: "Hacienda Santa Lucía",
      direccion: "Camino Real 240, Jardines del Valle · [Ciudad demo]",
      hora: "7:30 p. m.",
      imagen: "assets/img/vaquera-hacienda.jpg",
      alt: "Quinceañera frente a la fachada blanca de una hacienda clásica",
      objectPosition: "50% 22%",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Hacienda+Santa+Lucia",
    },
  ],

  itinerario: [
    { hora: "6:00 PM", titulo: "Misa de acción de gracias", icono: "iglesia" },
    { hora: "7:30 PM", titulo: "Recepción", icono: "recepcion" },
    { hora: "8:15 PM", titulo: "Cóctel de bienvenida", icono: "coctel" },
    { hora: "9:15 PM", titulo: "Cena", icono: "cena" },
    { hora: "10:30 PM", titulo: "Vals y brindis", icono: "vals" },
    { hora: "11:30 PM", titulo: "Baile", icono: "baile" },
    { hora: "2:00 AM", titulo: "Fin de la fiesta", icono: "fin" },
  ],

  vestimenta: {
    etiqueta: "CÓDIGO DE VESTIMENTA",
    titulo: "Elegancia en cada detalle",
    estilo: "Formal",
    notaPrincipal: "Vestido largo o traje formal.",
    notaSecundaria:
      "El rojo queda reservado para la quinceañera. Gracias por acompañarme con tanta ilusión.",
    tonosSugeridos: [
      { nombre: "Negro", color: "#1d191a" },
      { nombre: "Champán", color: "#d8bf95" },
      { nombre: "Salvia", color: "#8fa38f" },
      { nombre: "Moka", color: "#6f4e3d" },
      { nombre: "Azul noche", color: "#233047" },
    ],
  },

  regalos: {
    etiqueta: "DETALLES CON CARIÑO",
    titulo: "Tu presencia es mi mejor regalo",
    subtitulo:
      "Si deseas tener un detalle conmigo, aquí te comparto algunas opciones con mucho cariño.",
    mesa: {
      tienda: "Liverpool",
      numeroEvento: "51309081 (demo)",
      url: "https://mesaderegalos.liverpool.com.mx/",
    },
    lluviaSobres: "Tendremos una caja de sobres disponible durante la recepción.",
    transferencia: {
      banco: "Banco de demostración",
      titular: "Titular de demostración",
      clabeLabel: "CLABE interbancaria · datos de demostración",
      numero: "0121 8001 2345 6789 01",
    },
  },

  infoImportante: {
    etiqueta: "UN DETALLE IMPORTANTE",
    titulo: "Para disfrutar la celebración",
    puntos: [
      "Celebración pensada para adolescentes y adultos.",
      "El color rojo estará reservado para la quinceañera.",
      "Agradecemos tu puntualidad para acompañarnos desde la ceremonia.",
    ],
  },

  whatsapp: {
    // Cambia este número (código de país + 10 dígitos, sin espacios ni "+")
    numero: "5210000000000",
    esDemo: true,
  },

  rsvp: {
    invitadoPorDefecto: "Familia invitada",
    pasesPorDefecto: 4,
    mesaPorDefecto: "Mesa 07",
    fechaLimite: "5 de marzo de 2027",
  },

  audio: {
    src: "assets/audio/musica.mp3",
    titulo: "Ark Patrol · Let Go",
    volumenInicial: 0.42,
  },

  fotos: {
    hero: {
      src: "assets/img/gala-hacienda-hero.jpg",
      alt: "Sofía con vestido rojo de quinceañera frente a la hacienda bajo un cielo azul",
      objectPosition: "52% 20%",
    },
    interludioCaballoCola: {
      src: "assets/img/gala-caballo-cola.jpg",
      alt: "Sofía con vestido rojo de larga cola junto a un caballo tordillo",
      caption: "Un sueño que empieza hoy",
      objectPosition: "36% 42%",
    },
    interludioHumoAmbar: {
      src: "assets/img/vaquera-humo-ambar.jpg",
      alt: "Retrato de Sofía con vestido color café y humo ámbar dorado",
      objectPosition: "50% 18%",
    },
    interludioCaballoLago: {
      src: "assets/img/gala-caballo-lago.jpg",
      alt: "Sofía con vestido rojo y caballo tordillo sobre muelle frente al lago",
      objectPosition: "48% 44%",
    },
    interludioHumoDorado: {
      src: "assets/img/vaquera-humo-dorado.jpg",
      alt: "Retrato de Sofía rodeada de humo dorado frente a la montaña",
      caption: "Un recuerdo para siempre",
      objectPosition: "50% 18%",
    },
    interludioCaballoCerca: {
      src: "assets/img/caballo-retrato.jpg",
      alt: "Sofía acariciando con ternura a su caballo blanco",
      objectPosition: "46% 30%",
    },
    album: [
      {
        src: "assets/img/gala-caballo-cola.jpg",
        alt: "Sofía con vestido rojo de cola larga junto al caballo",
        leyenda: "Elegancia bajo el cielo abierto",
        orientacion: "landscape",
        objectPosition: "35% 38%",
      },
      {
        src: "assets/img/gala-hacienda-hero.jpg",
        alt: "Sofía con vestido rojo de gala y ramo frente a la hacienda",
        leyenda: "Lista para una noche inolvidable",
        orientacion: "landscape",
        objectPosition: "52% 22%",
      },
      {
        src: "assets/img/vaquera-humo-ambar.jpg",
        alt: "Sofía con botas vaqueras y nube de humo ámbar",
        leyenda: "Luz, carácter y alegría",
        orientacion: "portrait",
        objectPosition: "50% 18%",
      },
      {
        src: "assets/img/capilla-caballo.jpg",
        alt: "Sofía con sombrero y vestido salvia junto a un caballo frente a la capilla",
        leyenda: "Raíces y bendiciones",
        orientacion: "portrait",
        objectPosition: "52% 30%",
      },
      {
        src: "assets/img/gala-caballo-lago.jpg",
        alt: "Sofía con vestido rojo junto a su caballo frente al lago",
        leyenda: "Instantes frente al lago",
        orientacion: "landscape",
        objectPosition: "45% 42%",
      },
      {
        src: "assets/img/vaquera-hacienda.jpg",
        alt: "Sofía con vestido café de flecos frente al patio de la hacienda",
        leyenda: "Tarde en la hacienda",
        orientacion: "portrait",
        objectPosition: "50% 20%",
      },
      {
        src: "assets/img/vaquera-humo-dorado.jpg",
        alt: "Sofía sonriendo con bengala de humo dorado",
        leyenda: "Destellos dorados",
        orientacion: "portrait",
        objectPosition: "50% 18%",
      },
      {
        src: "assets/img/hacienda-arco.jpg",
        alt: "Sofía sentada en un arco blanco de la hacienda con botas vaqueras",
        leyenda: "Mirada hacia el futuro",
        orientacion: "landscape",
        objectPosition: "52% 35%",
      },
      {
        src: "assets/img/caballo-retrato.jpg",
        alt: "Retrato cercano de Sofía con su caballo blanco",
        leyenda: "Complicidad eterna",
        orientacion: "landscape",
        objectPosition: "48% 30%",
      },
      {
        src: "assets/img/quince-globos.jpg",
        alt: "Sofía sosteniendo globos metálicos con el número quince",
        leyenda: "Celebrando mis quince años",
        orientacion: "landscape",
        objectPosition: "48% 28%",
      },
    ],
  },
};
