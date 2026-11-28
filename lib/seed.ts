/** Campañas de ejemplo para que la plataforma no arranque vacía. */
export const SEED_CAMPAIGNS = [
  {
    business: "Salsas Doña Mary",
    product:
      "Salsa macha artesanal de cacahuate y chile de árbol, hecha en casa en Toluca. Frasco de 250 g a $120. Se vende por WhatsApp e Instagram con envío a todo México.",
    draft: {
      title: "Ponle macha a todo",
      brief:
        "Muestra cómo le pones Salsa Macha Doña Mary a tu comida de todos los días: tacos, huevos, pizza, lo que sea. Háblale a quien ama el picante y cierra invitando a pedir su frasco con tu cupón.",
      hooks: [
        "Esto le cambió el sabor a mis tacos para siempre",
        "Si te gusta el picante, no veas este video con hambre",
        "Probé la salsa macha que todos piden por WhatsApp",
      ],
      rules: [
        "Menciona «Salsa Macha Doña Mary» en el video o en la descripción",
        "Muestra el frasco en cámara",
        "Di tu cupón al final",
        "Duración máxima de 60 segundos",
      ],
      budget: 2500,
      days: 7,
    },
  },
  {
    business: "Café Nube",
    product:
      "Cold brew embotellado de café de Veracruz, 12 horas de extracción en frío. Botella de 500 ml a $85. Entrega a domicilio en CDMX los martes y viernes.",
    draft: {
      title: "Tu mañana con Cold Brew Nube",
      brief:
        "Enseña tu rutina de la mañana o tu momento de trabajo con una botella de Cold Brew Nube. Háblale a quien necesita energía sin complicarse y pídele que haga su pedido semanal con tu cupón.",
      hooks: [
        "Dejé de hacer fila por café y ahora hago esto",
        "El cold brew que me llega a la puerta cada martes",
        "Así empiezo el día sin tocar la cafetera",
      ],
      rules: [
        "Menciona «Cold Brew Nube»",
        "Muestra la botella y cómo lo sirves",
        "Di tu cupón y los días de entrega",
      ],
      budget: 1800,
      days: 7,
    },
  },
  {
    business: "Tacos El Compa",
    product:
      "Taquería de barrio en Guadalajara con tacos de birria y quesabirrias con consomé. Orden de 5 tacos a $95. Pedidos para llevar y por WhatsApp.",
    draft: {
      title: "Reto del consomé",
      brief:
        "Graba tu primera mordida de una quesabirria de Tacos El Compa bañada en consomé. Háblale a los que buscan dónde comer el fin de semana y pídeles que ordenen con tu cupón.",
      hooks: [
        "La quesabirria más crujiente que he probado",
        "Vine por unos tacos y me quedé por el consomé",
        "Tacos de birria: beef tacos crujientes que tienes que probar",
      ],
      rules: [
        "Menciona «Tacos El Compa» o muestra tacos de birria (beef tacos)",
        "Muestra el momento de mojar el taco en el consomé",
        "Di tu cupón al final",
      ],
      budget: 3000,
      days: 7,
    },
  },
];
