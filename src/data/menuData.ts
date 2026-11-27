import type { Language } from './translations';

export type MenuCategory =
  | 'Todos'
  | 'Focaccias'
  | 'Burratas'
  | 'Ensaladas'
  | 'Sopas y Clásicos';

export interface DishExtra {
  id: string;
  label: string;
  labelEn: string;
  price: number;
}

export interface Dish {
  id: string;
  name: string;
  nameEn: string;
  category: Exclude<MenuCategory, 'Todos'>;
  price: number;
  prepNote: string;
  prepNoteEn: string;
  shortDescription: string;
  shortDescriptionEn: string;
  fullDescription: string;
  fullDescriptionEn: string;
  ingredients: string[];
  ingredientsEn: string[];
  image: string;
  model3d?: string;
  isHouseFavorite?: boolean;
  extras: DishExtra[];
}

export const MENU_CATEGORIES: MenuCategory[] = [
  'Todos',
  'Focaccias',
  'Burratas',
  'Ensaladas',
  'Sopas y Clásicos',
];

export const CATEGORY_LABELS: Record<MenuCategory, Record<Language, string>> = {
  Todos: { es: 'Todos', en: 'All' },
  Focaccias: { es: 'Focaccias', en: 'Focaccias' },
  Burratas: { es: 'Burratas', en: 'Burratas' },
  Ensaladas: { es: 'Ensaladas', en: 'Salads' },
  'Sopas y Clásicos': { es: 'Sopas y Clásicos', en: 'Soups & Classics' },
};

export const DISHES: Dish[] = [
  {
    id: 'focaccia-firenze',
    name: 'Focaccia Firenze',
    nameEn: 'Focaccia Firenze',
    category: 'Focaccias',
    price: 50000,
    prepNote: 'Masa madre 48h · Especialidad',
    prepNoteEn: '48h Sourdough · Signature',
    shortDescription:
      'Mortadela italiana, stracciatella cremosa, crema de pistacho, rúgula fresca y alcachofa.',
    shortDescriptionEn:
      'Italian mortadella, creamy stracciatella, pistachio crema, wild arugula, and artichoke hearts.',
    fullDescription:
      'Horneada cada mañana en bandeja de hierro con aceite de oliva virgen extra y romero fresco. Rellena al momento con láminas finas de mortadela artesanal italiana, stracciatella cremosa, nuestra crema de pistacho tostado, corazones de alcachofa y rúgula baby.',
    fullDescriptionEn:
      'Baked every morning in cast-iron trays with extra virgin olive oil and fresh rosemary. Filled to order with thinly sliced Italian mortadella, creamy stracciatella, toasted pistachio crema, marinated artichoke hearts, and baby arugula.',
    ingredients: [
      'Focaccia artesanal de romero',
      'Mortadela italiana con pistacho',
      'Stracciatella fresca',
      'Crema de pistacho',
      'Alcachofas marinadas',
      'Rúgula fresca',
    ],
    ingredientsEn: [
      'Artisanal rosemary focaccia',
      'Italian mortadella with pistachio',
      'Fresh stracciatella',
      'Roasted pistachio crema',
      'Marinated artichokes',
      'Wild arugula',
    ],
    image: '/src/assets/images/dish_grill_cheese_tomato_1795709608710.jpg',
    model3d: '/models/focaccia_sandwich_model.glb',
    isHouseFavorite: true,
    extras: [
      {
        id: 'extra-stracciatella',
        label: 'Extra stracciatella fresca',
        labelEn: 'Extra fresh stracciatella',
        price: 9000,
      },
      {
        id: 'extra-pistacho',
        label: 'Porción extra crema de pistacho',
        labelEn: 'Extra pistachio crema',
        price: 6500,
      },
      {
        id: 'aceite-trufado',
        label: 'Toque de aceite trufado',
        labelEn: 'Truffle olive oil drizzle',
        price: 5000,
      },
    ],
  },
  {
    id: 'burrata-pomodoro',
    name: 'Burrata Pomodoro Pelati',
    nameEn: 'Burrata Pomodoro Pelati',
    category: 'Burratas',
    price: 48000,
    prepNote: 'Para compartir · Vegetariano',
    prepNoteEn: 'To share · Vegetarian',
    shortDescription:
      'Burrata de búfala fresca sobre pomodoro italiano, aceite trufado, albahaca y semillas de calabaza.',
    shortDescriptionEn:
      'Fresh buffalo burrata over Italian pomodoro sauce, truffle oil, sweet basil, and toasted pumpkin seeds.',
    fullDescription:
      'Cremosa burrata de leche de búfala servida tibia sobre salsa lenta de tomates pomodoro pelati, perfumada con aceite de trufa blanca, hojas de albahaca genovesa, semillas de calabaza tostadas y rebanadas de focaccia al carbón.',
    fullDescriptionEn:
      'Creamy buffalo milk burrata served over slow-simmered Italian pomodoro pelati sauce, finished with white truffle olive oil, fresh Genovese basil, toasted pumpkin seeds, and charred sourdough focaccia slices.',
    ingredients: [
      'Burrata de búfala 180g',
      'Salsa pomodoro pelati',
      'Aceite de oliva trufado',
      'Albahaca fresca',
      'Semillas de calabaza tostadas',
      'Tostadas de focaccia',
    ],
    ingredientsEn: [
      '180g Buffalo burrata',
      'Pomodoro pelati sauce',
      'Truffle olive oil',
      'Fresh sweet basil',
      'Toasted pumpkin seeds',
      'Charred focaccia slices',
    ],
    image: '/src/assets/images/dish_burrata_pomodoro_1795709607678.jpg',
    isHouseFavorite: true,
    extras: [
      {
        id: 'extra-pan-focaccia',
        label: 'Porción extra de focaccia tostada',
        labelEn: 'Extra toasted focaccia',
        price: 7000,
      },
      {
        id: 'extra-prosciutto',
        label: 'Láminas de prosciutto curado',
        labelEn: 'Cured prosciutto slices',
        price: 12000,
      },
      {
        id: 'pesto-albahaca',
        label: 'Pesto artesanal de la casa',
        labelEn: 'House artisanal basil pesto',
        price: 5500,
      },
    ],
  },
  {
    id: 'focaccia-prosciutto',
    name: 'Focaccia Prosciutto',
    nameEn: 'Focaccia Prosciutto',
    category: 'Focaccias',
    price: 44000,
    prepNote: 'Masa madre 48h · Clásico',
    prepNoteEn: '48h Sourdough · Classic',
    shortDescription:
      'Prosciutto curado, queso de búfala, pesto verde, rúgula y reducción de balsámico.',
    shortDescriptionEn:
      'Cured prosciutto, fresh buffalo mozzarella, green basil pesto, wild arugula, and balsamic glaze.',
    fullDescription:
      'Balance clásico de nuestra focaccería: corteza crujiente y miga aireada rellena de prosciutto curado cortado al momento, bocconcini de búfala, pesto fresco de albahaca, rúgula picante y reducción dulce de aceto balsámico.',
    fullDescriptionEn:
      'A signature focacceria classic: blistered golden crust and airy crumb filled with freshly sliced cured prosciutto, fresh buffalo mozzarella, house basil pesto, peppery arugula, and aged balsamic reduction.',
    ingredients: [
      'Focaccia de sal marina y romero',
      'Prosciutto di Parma',
      'Queso de búfala fresco',
      'Pesto de albahaca y nueces',
      'Rúgula orgánica',
      'Reducción de balsámico',
    ],
    ingredientsEn: [
      'Sea salt & rosemary focaccia',
      'Prosciutto di Parma',
      'Fresh buffalo mozzarella',
      'Basil & walnut pesto',
      'Organic arugula',
      'Aged balsamic glaze',
    ],
    image: '/src/assets/images/dish_focaccia_prosciutto_1795709608185.jpg',
    isHouseFavorite: true,
    extras: [
      {
        id: 'extra-búfala',
        label: 'Extra queso de búfala',
        labelEn: 'Extra buffalo mozzarella',
        price: 8500,
      },
      {
        id: 'tomates-confit',
        label: 'Tomates cherry confitados',
        labelEn: 'Confit cherry tomatoes',
        price: 6000,
      },
      {
        id: 'balsamico-extra',
        label: 'Reducción balsámica aparte',
        labelEn: 'Side balsamic reduction',
        price: 3000,
      },
    ],
  },
  {
    id: 'ensalada-marroqui',
    name: 'Ensalada Marroquí',
    nameEn: 'Moroccan Harvest Salad',
    category: 'Ensaladas',
    price: 39000,
    prepNote: 'Fresco · Opción vegana',
    prepNoteEn: 'Fresh · Vegan option',
    shortDescription:
      'Rúgula, aguacate hass, hummus de remolacha, quinua tricolor, garbanzos especiados y almendras.',
    shortDescriptionEn:
      'Wild arugula, ripe avocado, ruby beetroot hummus, tricolor quinoa, spiced chickpeas, and toasted almonds.',
    fullDescription:
      'Bowl colorido lleno de textura: base de rúgula fresca con aguacate en láminas, cremoso hummus artesanal de remolacha asada, quinua tibia, garbanzos crocantes con especias mediterráneas, rábanos, queso feta y vinagreta cítrica de hierbas.',
    fullDescriptionEn:
      'A vibrant Mediterranean bowl layered with wild arugula, sliced Hass avocado, roasted ruby beetroot hummus, warm tricolor quinoa, crispy spiced chickpeas, crisp radishes, crumbled feta, and citrus herb vinaigrette.',
    ingredients: [
      'Rúgula y tomates cherry',
      'Hummus de remolacha asada',
      'Aguacate hass',
      'Quinua tricolor',
      'Garbanzos rostizados',
      'Almendras laminadas y queso feta',
    ],
    ingredientsEn: [
      'Arugula & cherry tomatoes',
      'Roasted beetroot hummus',
      'Hass avocado',
      'Tricolor quinoa',
      'Spiced roasted chickpeas',
      'Sliced almonds & feta cheese',
    ],
    image: '/src/assets/images/dish_ensalada_marroqui_1795709608743.jpg',
    extras: [
      {
        id: 'sin-feta',
        label: 'Preparar sin queso feta (100% vegano)',
        labelEn: 'Prepare without feta (100% vegan)',
        price: 0,
      },
      {
        id: 'extra-aguacate',
        label: 'Porción extra de aguacate',
        labelEn: 'Extra avocado portion',
        price: 6500,
      },
      {
        id: 'focaccia-acompanamiento',
        label: 'Tiras de focaccia de romero',
        labelEn: 'Rosemary focaccia strips',
        price: 7000,
      },
    ],
  },
  {
    id: 'grill-cheese-tomato-soup',
    name: 'Grill Cheese & Sopa de Tomate',
    nameEn: 'Grilled Cheese & Tomato Soup',
    category: 'Sopas y Clásicos',
    price: 44000,
    prepNote: 'Caliente · Favorito de mediodía',
    prepNoteEn: 'Served hot · Midday favorite',
    shortDescription:
      'Sándwich dorado de mezcla de quesos madurados servido con sopa cremosa de tomate y stracciatella.',
    shortDescriptionEn:
      'Golden aged-cheese sourdough melt served alongside velvety roasted tomato soup topped with fresh stracciatella.',
    fullDescription:
      'Pan rústico sellado en mantequilla noisette con mezcla fundida de tres quesos madurados, acompañado de nuestra reconfortante sopa de tomates asados al horno coronada con stracciatella fresca, aceite de albahaca y pimienta negra recién molida.',
    fullDescriptionEn:
      'Rustic sourdough griddled in brown butter with a melted blend of three aged cheeses, paired with oven-roasted tomato bisque topped with cool stracciatella, green basil oil, and cracked black pepper.',
    ingredients: [
      'Pan rústico de masa madre',
      'Mezcla de tres quesos fundidos',
      'Sopa de tomate asado al horno',
      'Stracciatella fresca',
      'Aceite verde de albahaca',
    ],
    ingredientsEn: [
      'Rustic sourdough bread',
      'Three-cheese melted blend',
      'Oven-roasted tomato soup',
      'Fresh stracciatella',
      'Green basil oil',
    ],
    image: '/src/assets/images/dish_grill_cheese_tomato_1795709608710.jpg',
    model3d: '/models/grill-cheese-soup.glb',
    isHouseFavorite: true,
    extras: [
      {
        id: 'extra-stracciatella-sopa',
        label: 'Extra stracciatella en la sopa',
        labelEn: 'Extra stracciatella in soup',
        price: 8000,
      },
      {
        id: 'tocineta-crocante',
        label: 'Agregar tocineta crocante',
        labelEn: 'Add crispy bacon',
        price: 8500,
      },
      {
        id: 'cebolla-caramelizada',
        label: 'Cebollas caramelizadas dentro',
        labelEn: 'Caramelized onions inside',
        price: 4500,
      },
    ],
  },
  {
    id: 'burrata-aceitunas',
    name: 'Burrata con Aceitunas',
    nameEn: 'Burrata with Marinated Olives',
    category: 'Burratas',
    price: 47000,
    prepNote: 'Para compartir · Vegetariano',
    prepNoteEn: 'To share · Vegetarian',
    shortDescription:
      'Burrata de búfala con aceitunas aliñadas, tomates cherry confitados, pesto y crostinis de focaccia.',
    shortDescriptionEn:
      'Buffalo burrata with herb-marinated olives, confit cherry tomatoes, basil pesto, and crisp focaccia crostini.',
    fullDescription:
      'Burrata fresca de textura sedosa servida sobre cama de pesto verde de albahaca, acompañada de aceitunas kalamata y verdes aliñadas al romero, tomates cherry rostizados lentamente, glaseado balsámico y crostinis tibios de nuestra focaccia.',
    fullDescriptionEn:
      'Silky fresh buffalo burrata plated over house basil pesto, garnished with rosemary-marinated kalamata and green olives, blistered confit cherry tomatoes, aged balsamic glaze, and warm focaccia crostini.',
    ingredients: [
      'Burrata fresca de búfala',
      'Aceitunas kalamata y verdes aliñadas',
      'Tomates cherry confitados',
      'Pesto genovés artesanal',
      'Reducción de balsámico',
      'Crostinis de focaccia',
    ],
    ingredientsEn: [
      'Fresh buffalo burrata',
      'Marinated kalamata & green olives',
      'Confit cherry tomatoes',
      'Artisanal basil pesto',
      'Aged balsamic glaze',
      'Focaccia crostini',
    ],
    image: '/src/assets/images/dish_burrata_aceitunas_1795709609317.jpg',
    extras: [
      {
        id: 'extra-pan-crostinis',
        label: 'Crostinis adicionales de focaccia',
        labelEn: 'Extra focaccia crostini',
        price: 7000,
      },
      {
        id: 'extra-aceitunas',
        label: 'Porción extra de aceitunas aliñadas',
        labelEn: 'Extra marinated olives',
        price: 5500,
      },
      {
        id: 'extra-prosciutto-burrata',
        label: 'Acompañar con prosciutto curado',
        labelEn: 'Side of cured prosciutto',
        price: 12000,
      },
    ],
  },
];

export function formatCOP(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export const FRANCOOK_WHATSAPP_NUMBER = '573245075239';

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${FRANCOOK_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
