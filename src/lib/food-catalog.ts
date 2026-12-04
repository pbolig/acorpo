import type { MealSlot } from '@/types/metabolic';

export type FoodCategory =
  | 'infusiones'
  | 'bebidas_alcohol'
  | 'frutas'
  | 'desayuno_pan'
  | 'lacteos_huevos'
  | 'proteinas'
  | 'asado_parrilla'
  | 'fiambres_picada'
  | 'carbohidratos'
  | 'verduras'
  | 'grasas_snacks';

export interface FoodPortionOption {
  id: string;
  label: string;
  sizeHint: string;
  grams: number;
  unitLabel: string;
}

export interface FoodExtraOption {
  id: string;
  name: string;
  unitLabel: string;
  gramsPerUnit: number;
  caloriesPerUnit: number;
  proteinPerUnit: number;
  carbsPerUnit: number;
  fatPerUnit: number;
  maxQty?: number;
}

export interface CatalogFoodItem {
  id: string;
  name: string;
  emoji: string;
  category: FoodCategory;
  defaultMealSlots: MealSlot[];
  /** Valores nutricionales por cada 100 gramos (o 100 ml en bebidas) */
  per100g: {
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  };
  portions: FoodPortionOption[];
  suggestedExtras?: string[];
  keywords?: string[];
}

export const FOOD_CATEGORY_LABELS: Record<FoodCategory, string> = {
  infusiones: 'Infusiones y Bebidas sin Alcohol',
  bebidas_alcohol: 'Bebidas Alcohólicas y Tragos',
  frutas: 'Frutas',
  desayuno_pan: 'Panificados y Cereales',
  lacteos_huevos: 'Lácteos y Huevos',
  proteinas: 'Carnes, Pollo y Pescados',
  asado_parrilla: 'Asado y Parrilla (Vacuno y Cerdo)',
  fiambres_picada: 'Fiambres, Quesos y Picada',
  carbohidratos: 'Arroz, Pastas y Legumbres',
  verduras: 'Verduras y Ensaladas',
  grasas_snacks: 'Frutos Secos y Extras',
};

/** Agregados / condimentos combinables (azúcar, leche, aceite, manteca, etc.) */
export const FOOD_EXTRAS: Record<string, FoodExtraOption> = {
  azucar: {
    id: 'azucar',
    name: 'Azúcar',
    unitLabel: 'cdita (5 g)',
    gramsPerUnit: 5,
    caloriesPerUnit: 20,
    proteinPerUnit: 0,
    carbsPerUnit: 5,
    fatPerUnit: 0,
    maxQty: 6,
  },
  edulcorante: {
    id: 'edulcorante',
    name: 'Edulcorante / Stevia',
    unitLabel: 'sobre / gotas',
    gramsPerUnit: 1,
    caloriesPerUnit: 0,
    proteinPerUnit: 0,
    carbsPerUnit: 0,
    fatPerUnit: 0,
    maxQty: 4,
  },
  miel: {
    id: 'miel',
    name: 'Miel',
    unitLabel: 'cdita (7 g)',
    gramsPerUnit: 7,
    caloriesPerUnit: 21,
    proteinPerUnit: 0,
    carbsPerUnit: 5.8,
    fatPerUnit: 0,
    maxQty: 4,
  },
  leche_descremada_chorrito: {
    id: 'leche_descremada_chorrito',
    name: 'Leche descremada',
    unitLabel: 'chorrito (50 ml)',
    gramsPerUnit: 50,
    caloriesPerUnit: 18,
    proteinPerUnit: 1.7,
    carbsPerUnit: 2.5,
    fatPerUnit: 0.1,
    maxQty: 4,
  },
  leche_entera_chorrito: {
    id: 'leche_entera_chorrito',
    name: 'Leche entera',
    unitLabel: 'chorrito (50 ml)',
    gramsPerUnit: 50,
    caloriesPerUnit: 31,
    proteinPerUnit: 1.6,
    carbsPerUnit: 2.4,
    fatPerUnit: 1.7,
    maxQty: 4,
  },
  leche_almendras: {
    id: 'leche_almendras',
    name: 'Bebida de almendras',
    unitLabel: 'chorrito (60 ml)',
    gramsPerUnit: 60,
    caloriesPerUnit: 15,
    proteinPerUnit: 0.4,
    carbsPerUnit: 1.2,
    fatPerUnit: 0.9,
    maxQty: 4,
  },
  crema_leche: {
    id: 'crema_leche',
    name: 'Crema de leche',
    unitLabel: 'cda (15 g)',
    gramsPerUnit: 15,
    caloriesPerUnit: 45,
    proteinPerUnit: 0.3,
    carbsPerUnit: 0.5,
    fatPerUnit: 4.8,
    maxQty: 3,
  },
  manteca: {
    id: 'manteca',
    name: 'Manteca',
    unitLabel: 'cda té (10 g)',
    gramsPerUnit: 10,
    caloriesPerUnit: 72,
    proteinPerUnit: 0.1,
    carbsPerUnit: 0,
    fatPerUnit: 8.1,
    maxQty: 4,
  },
  queso_untable_light: {
    id: 'queso_untable_light',
    name: 'Queso untable light',
    unitLabel: 'cda (20 g)',
    gramsPerUnit: 20,
    caloriesPerUnit: 36,
    proteinPerUnit: 2.2,
    carbsPerUnit: 1.2,
    fatPerUnit: 2.4,
    maxQty: 4,
  },
  mermelada: {
    id: 'mermelada',
    name: 'Mermelada común',
    unitLabel: 'cda (20 g)',
    gramsPerUnit: 20,
    caloriesPerUnit: 52,
    proteinPerUnit: 0,
    carbsPerUnit: 13,
    fatPerUnit: 0,
    maxQty: 4,
  },
  dulce_de_leche: {
    id: 'dulce_de_leche',
    name: 'Dulce de leche',
    unitLabel: 'cda (20 g)',
    gramsPerUnit: 20,
    caloriesPerUnit: 63,
    proteinPerUnit: 1.4,
    carbsPerUnit: 11.2,
    fatPerUnit: 1.4,
    maxQty: 4,
  },
  palta_extra: {
    id: 'palta_extra',
    name: 'Palta pisada',
    unitLabel: '¼ unidad (40 g)',
    gramsPerUnit: 40,
    caloriesPerUnit: 64,
    proteinPerUnit: 0.8,
    carbsPerUnit: 3.4,
    fatPerUnit: 5.9,
    maxQty: 4,
  },
  aceite_oliva: {
    id: 'aceite_oliva',
    name: 'Aceite de oliva',
    unitLabel: 'cda sopera (10 g)',
    gramsPerUnit: 10,
    caloriesPerUnit: 88,
    proteinPerUnit: 0,
    carbsPerUnit: 0,
    fatPerUnit: 10,
    maxQty: 4,
  },
  queso_rallado: {
    id: 'queso_rallado',
    name: 'Queso rallado',
    unitLabel: 'cda (10 g)',
    gramsPerUnit: 10,
    caloriesPerUnit: 40,
    proteinPerUnit: 3.4,
    carbsPerUnit: 0.3,
    fatPerUnit: 2.8,
    maxQty: 4,
  },
  mayonesa: {
    id: 'mayonesa',
    name: 'Mayonesa',
    unitLabel: 'cda (15 g)',
    gramsPerUnit: 15,
    caloriesPerUnit: 102,
    proteinPerUnit: 0.1,
    carbsPerUnit: 0.2,
    fatPerUnit: 11.2,
    maxQty: 3,
  },
  salsa_tomate: {
    id: 'salsa_tomate',
    name: 'Salsa de tomate natural',
    unitLabel: 'cucharón (80 g)',
    gramsPerUnit: 80,
    caloriesPerUnit: 36,
    proteinPerUnit: 1.2,
    carbsPerUnit: 6.4,
    fatPerUnit: 0.6,
    maxQty: 3,
  },
  almendras_extra: {
    id: 'almendras_extra',
    name: 'Almendras / Nueces',
    unitLabel: 'puñado chico (15 g)',
    gramsPerUnit: 15,
    caloriesPerUnit: 87,
    proteinPerUnit: 3.2,
    carbsPerUnit: 3.2,
    fatPerUnit: 7.5,
    maxQty: 4,
  },
  granola_extra: {
    id: 'granola_extra',
    name: 'Granola',
    unitLabel: 'cda (20 g)',
    gramsPerUnit: 20,
    caloriesPerUnit: 90,
    proteinPerUnit: 2.2,
    carbsPerUnit: 13.5,
    fatPerUnit: 3.1,
    maxQty: 4,
  },
  // --- MIXERS PARA TRAGOS ---
  tonica_con_azucar: {
    id: 'tonica_con_azucar',
    name: 'Agua tónica común (con azúcar)',
    unitLabel: 'parte (100 ml)',
    gramsPerUnit: 100,
    caloriesPerUnit: 34,
    proteinPerUnit: 0,
    carbsPerUnit: 8.6,
    fatPerUnit: 0,
    maxQty: 4,
  },
  tonica_sin_azucar: {
    id: 'tonica_sin_azucar',
    name: 'Agua tónica sin azúcar (Zero)',
    unitLabel: 'parte (100 ml)',
    gramsPerUnit: 100,
    caloriesPerUnit: 1,
    proteinPerUnit: 0,
    carbsPerUnit: 0.1,
    fatPerUnit: 0,
    maxQty: 4,
  },
  coca_con_azucar: {
    id: 'coca_con_azucar',
    name: 'Gaseosa cola común (con azúcar)',
    unitLabel: 'parte (100 ml)',
    gramsPerUnit: 100,
    caloriesPerUnit: 42,
    proteinPerUnit: 0,
    carbsPerUnit: 10.6,
    fatPerUnit: 0,
    maxQty: 4,
  },
  coca_sin_azucar: {
    id: 'coca_sin_azucar',
    name: 'Gaseosa cola Zero / sin azúcar',
    unitLabel: 'parte (100 ml)',
    gramsPerUnit: 100,
    caloriesPerUnit: 0,
    proteinPerUnit: 0,
    carbsPerUnit: 0,
    fatPerUnit: 0,
    maxQty: 4,
  },
  jugo_naranja_mixer: {
    id: 'jugo_naranja_mixer',
    name: 'Jugo de naranja (mixer)',
    unitLabel: 'parte (100 ml)',
    gramsPerUnit: 100,
    caloriesPerUnit: 45,
    proteinPerUnit: 0.7,
    carbsPerUnit: 10.4,
    fatPerUnit: 0.2,
    maxQty: 4,
  },
  soda_hielo: {
    id: 'soda_hielo',
    name: 'Soda / Agua con gas / Hielo',
    unitLabel: 'chorro (100 ml)',
    gramsPerUnit: 100,
    caloriesPerUnit: 0,
    proteinPerUnit: 0,
    carbsPerUnit: 0,
    fatPerUnit: 0,
    maxQty: 4,
  },
  // --- EXTRAS DE PARRILLA Y ASADO ---
  chimichurri: {
    id: 'chimichurri',
    name: 'Chimichurri (con aceite)',
    unitLabel: 'cda (15 g)',
    gramsPerUnit: 15,
    caloriesPerUnit: 58,
    proteinPerUnit: 0.2,
    carbsPerUnit: 1.0,
    fatPerUnit: 6.0,
    maxQty: 5,
  },
  salsa_criolla: {
    id: 'salsa_criolla',
    name: 'Salsa criolla',
    unitLabel: '2 cdas (30 g)',
    gramsPerUnit: 30,
    caloriesPerUnit: 35,
    proteinPerUnit: 0.3,
    carbsPerUnit: 2.2,
    fatPerUnit: 2.8,
    maxQty: 5,
  },
  pan_choripan: {
    id: 'pan_choripan',
    name: 'Pan para choripán / sándwich',
    unitLabel: 'pan (75 g)',
    gramsPerUnit: 75,
    caloriesPerUnit: 205,
    proteinPerUnit: 6.6,
    carbsPerUnit: 42.0,
    fatPerUnit: 1.1,
    maxQty: 3,
  },
  aceitunas_extra: {
    id: 'aceitunas_extra',
    name: 'Aceitunas',
    unitLabel: '5 u. (25 g)',
    gramsPerUnit: 25,
    caloriesPerUnit: 36,
    proteinPerUnit: 0.3,
    carbsPerUnit: 1.0,
    fatPerUnit: 3.5,
    maxQty: 6,
  },
  grisines_tostaditas: {
    id: 'grisines_tostaditas',
    name: 'Grisines / Tostaditas de picada',
    unitLabel: '3 u. (20 g)',
    gramsPerUnit: 20,
    caloriesPerUnit: 78,
    proteinPerUnit: 2.2,
    carbsPerUnit: 14.5,
    fatPerUnit: 1.2,
    maxQty: 6,
  },
};

export const FOOD_CATALOG: CatalogFoodItem[] = [
  // --- INFUSIONES Y BEBIDAS ---
  {
    id: 'cafe',
    name: 'Café',
    emoji: '☕',
    category: 'infusiones',
    defaultMealSlots: ['desayuno', 'merienda'],
    per100g: { calories: 2, proteinG: 0.1, carbsG: 0, fatG: 0 },
    portions: [
      { id: 'pocillo', label: 'Pocillo espresso', sizeHint: '60 ml', grams: 60, unitLabel: 'pocillo' },
      { id: 'taza_chica', label: 'Taza chica / cortado', sizeHint: '150 ml', grams: 150, unitLabel: 'taza chica' },
      { id: 'taza_mediana', label: 'Taza mediana (mug)', sizeHint: '240 ml', grams: 240, unitLabel: 'taza mediana' },
      { id: 'taza_grande', label: 'Jarro grande', sizeHint: '350 ml', grams: 350, unitLabel: 'jarro grande' },
    ],
    suggestedExtras: [
      'azucar',
      'edulcorante',
      'leche_descremada_chorrito',
      'leche_entera_chorrito',
      'leche_almendras',
      'crema_leche',
      'miel',
    ],
    keywords: ['espresso', 'cortado', 'cafe con leche', 'capuccino', 'americano'],
  },
  {
    id: 'mate',
    name: 'Mate cebado',
    emoji: '🧉',
    category: 'infusiones',
    defaultMealSlots: ['desayuno', 'merienda', 'colacion'],
    per100g: { calories: 3, proteinG: 0.1, carbsG: 0.6, fatG: 0 },
    portions: [
      { id: 'medio_termo', label: 'Medio termo', sizeHint: '500 ml', grams: 500, unitLabel: 'medio termo' },
      { id: 'termo_1l', label: 'Termo completo', sizeHint: '1000 ml', grams: 1000, unitLabel: 'termo 1L' },
    ],
    suggestedExtras: ['azucar', 'edulcorante', 'miel'],
    keywords: ['yerba', 'infusion'],
  },
  {
    id: 'te',
    name: 'Té / Mate cocido',
    emoji: '🍵',
    category: 'infusiones',
    defaultMealSlots: ['desayuno', 'merienda'],
    per100g: { calories: 1, proteinG: 0, carbsG: 0.2, fatG: 0 },
    portions: [
      { id: 'taza_chica', label: 'Taza chica', sizeHint: '180 ml', grams: 180, unitLabel: 'taza chica' },
      { id: 'taza_mediana', label: 'Taza grande (mug)', sizeHint: '250 ml', grams: 250, unitLabel: 'taza' },
    ],
    suggestedExtras: [
      'azucar',
      'edulcorante',
      'miel',
      'leche_descremada_chorrito',
      'leche_entera_chorrito',
    ],
    keywords: ['te negro', 'te verde', 'mate cocido'],
  },
  {
    id: 'jugo_naranja',
    name: 'Jugo de naranja exprimido',
    emoji: '🍊',
    category: 'infusiones',
    defaultMealSlots: ['desayuno', 'merienda'],
    per100g: { calories: 45, proteinG: 0.7, carbsG: 10.4, fatG: 0.2 },
    portions: [
      { id: 'vaso_chico', label: 'Vaso chico', sizeHint: '150 ml', grams: 150, unitLabel: 'vaso chico' },
      { id: 'vaso_mediano', label: 'Vaso estándar', sizeHint: '250 ml', grams: 250, unitLabel: 'vaso' },
      { id: 'vaso_grande', label: 'Vaso grande', sizeHint: '350 ml', grams: 350, unitLabel: 'vaso grande' },
    ],
    suggestedExtras: ['azucar', 'edulcorante'],
    keywords: ['zumo', 'citrico'],
  },
  {
    id: 'amargo_serrano_con_azucar',
    name: 'Amargo serrano / Terma (con azúcar)',
    emoji: '🌿',
    category: 'infusiones',
    defaultMealSlots: ['almuerzo', 'merienda', 'cena', 'colacion'],
    per100g: { calories: 38, proteinG: 0, carbsG: 9.5, fatG: 0 },
    portions: [
      { id: 'vaso_chico', label: 'Vaso chico', sizeHint: '200 ml', grams: 200, unitLabel: 'vaso chico' },
      { id: 'vaso_estandar', label: 'Vaso estándar', sizeHint: '250 ml', grams: 250, unitLabel: 'vaso' },
      { id: 'vaso_grande', label: 'Vaso grande', sizeHint: '350 ml', grams: 350, unitLabel: 'vaso grande' },
      { id: 'botella_500', label: 'Botella individual', sizeHint: '500 ml', grams: 500, unitLabel: 'botella' },
    ],
    suggestedExtras: ['soda_hielo'],
    keywords: ['terma', 'hierbas', 'serrano', 'amargo', 'bebida sin alcohol'],
  },
  {
    id: 'amargo_serrano_sin_azucar',
    name: 'Amargo serrano / Terma Sin Azúcar (0%)',
    emoji: '🌱',
    category: 'infusiones',
    defaultMealSlots: ['almuerzo', 'merienda', 'cena', 'colacion'],
    per100g: { calories: 2, proteinG: 0, carbsG: 0.4, fatG: 0 },
    portions: [
      { id: 'vaso_estandar', label: 'Vaso estándar', sizeHint: '250 ml', grams: 250, unitLabel: 'vaso' },
      { id: 'vaso_grande', label: 'Vaso grande', sizeHint: '350 ml', grams: 350, unitLabel: 'vaso grande' },
      { id: 'botella_500', label: 'Botella individual', sizeHint: '500 ml', grams: 500, unitLabel: 'botella' },
      { id: 'litro', label: 'Jarra / 1 litro', sizeHint: '1000 ml', grams: 1000, unitLabel: 'litro' },
    ],
    suggestedExtras: ['soda_hielo'],
    keywords: ['terma', 'light', 'zero', 'diet', 'hierbas', 'serrano', 'amargo'],
  },
  {
    id: 'gaseosa_con_azucar',
    name: 'Gaseosa común con azúcar (cola / lima / pomelo)',
    emoji: '🥤',
    category: 'infusiones',
    defaultMealSlots: ['almuerzo', 'cena', 'merienda'],
    per100g: { calories: 42, proteinG: 0, carbsG: 10.6, fatG: 0 },
    portions: [
      { id: 'vaso', label: 'Vaso estándar', sizeHint: '250 ml', grams: 250, unitLabel: 'vaso' },
      { id: 'lata', label: 'Lata', sizeHint: '354 ml', grams: 354, unitLabel: 'lata' },
      { id: 'botella_500', label: 'Botella', sizeHint: '500 ml', grams: 500, unitLabel: 'botella' },
    ],
    keywords: ['coca', 'sprite', 'fanta', 'refresco', 'paso de los toros'],
  },
  {
    id: 'gaseosa_sin_azucar',
    name: 'Gaseosa Zero / Light sin azúcar',
    emoji: '🧊',
    category: 'infusiones',
    defaultMealSlots: ['almuerzo', 'cena', 'merienda', 'colacion'],
    per100g: { calories: 1, proteinG: 0, carbsG: 0, fatG: 0 },
    portions: [
      { id: 'vaso', label: 'Vaso estándar', sizeHint: '250 ml', grams: 250, unitLabel: 'vaso' },
      { id: 'lata', label: 'Lata', sizeHint: '354 ml', grams: 354, unitLabel: 'lata' },
      { id: 'botella_500', label: 'Botella', sizeHint: '500 ml', grams: 500, unitLabel: 'botella' },
    ],
    keywords: ['coca zero', 'sprite zero', 'light', 'diet', 'agua tonica sin azucar'],
  },
  {
    id: 'agua_tonica_con_azucar',
    name: 'Agua tónica común (con azúcar)',
    emoji: '🫧',
    category: 'infusiones',
    defaultMealSlots: ['almuerzo', 'merienda', 'cena'],
    per100g: { calories: 34, proteinG: 0, carbsG: 8.6, fatG: 0 },
    portions: [
      { id: 'vaso', label: 'Vaso estándar', sizeHint: '250 ml', grams: 250, unitLabel: 'vaso' },
      { id: 'lata', label: 'Lata', sizeHint: '354 ml', grams: 354, unitLabel: 'lata' },
      { id: 'botella_500', label: 'Botella', sizeHint: '500 ml', grams: 500, unitLabel: 'botella' },
    ],
    keywords: ['schweppes', 'cunnington', 'paso de los toros', 'tonica'],
  },
  {
    id: 'agua_tonica_sin_azucar',
    name: 'Agua tónica sin azúcar (Zero)',
    emoji: '💧',
    category: 'infusiones',
    defaultMealSlots: ['almuerzo', 'merienda', 'cena'],
    per100g: { calories: 1, proteinG: 0, carbsG: 0.1, fatG: 0 },
    portions: [
      { id: 'vaso', label: 'Vaso estándar', sizeHint: '250 ml', grams: 250, unitLabel: 'vaso' },
      { id: 'lata', label: 'Lata', sizeHint: '354 ml', grams: 354, unitLabel: 'lata' },
      { id: 'botella_500', label: 'Botella', sizeHint: '500 ml', grams: 500, unitLabel: 'botella' },
    ],
    keywords: ['tonica zero', 'schweppes zero', 'diet'],
  },

  // --- BEBIDAS ALCOHÓLICAS Y TRAGOS ---
  {
    id: 'gin_tonic',
    name: 'Gin (base para Gin Tonic — elegí tónica abajo)',
    emoji: '🍸',
    category: 'bebidas_alcohol',
    defaultMealSlots: ['cena', 'merienda', 'almuerzo'],
    // Gin 40% vol ≈ 222 kcal por 100 ml (7 kcal/g alcohol puro)
    per100g: { calories: 222, proteinG: 0, carbsG: 0, fatG: 0 },
    portions: [
      { id: 'simple', label: 'Medida simple (50 ml gin)', sizeHint: '50 ml gin', grams: 50, unitLabel: 'trago simple' },
      { id: 'estandar', label: 'Copón estándar (65 ml gin)', sizeHint: '65 ml gin', grams: 65, unitLabel: 'copón' },
      { id: 'doble', label: 'Copón cargado / doble (90 ml gin)', sizeHint: '90 ml gin', grams: 90, unitLabel: 'copón doble' },
    ],
    suggestedExtras: [
      'tonica_sin_azucar',
      'tonica_con_azucar',
      'soda_hielo',
      'jugo_naranja_mixer',
    ],
    keywords: ['gin tonic', 'gintonic', 'trago', 'alcohol', 'tonica', 'beefeater', 'bombay', 'heredero'],
  },
  {
    id: 'fernet',
    name: 'Fernet (elegí Coca común o Zero abajo)',
    emoji: '🥃',
    category: 'bebidas_alcohol',
    defaultMealSlots: ['cena', 'almuerzo', 'merienda'],
    // Fernet ~39% vol + extractos herbales ≈ 255 kcal/100ml
    per100g: { calories: 255, proteinG: 0, carbsG: 4.0, fatG: 0 },
    portions: [
      { id: 'suave', label: 'Medida suave (50 ml fernet)', sizeHint: '50 ml fernet', grams: 50, unitLabel: 'vaso suave' },
      { id: 'clasico', label: 'Clásico 70/30 (75 ml fernet)', sizeHint: '75 ml fernet', grams: 75, unitLabel: 'vaso 70/30' },
      { id: 'fuerte', label: 'Vaso grande / 50-50 (110 ml fernet)', sizeHint: '110 ml fernet', grams: 110, unitLabel: 'vaso grande' },
    ],
    suggestedExtras: ['coca_con_azucar', 'coca_sin_azucar', 'soda_hielo'],
    keywords: ['branca', 'fernet con coca', 'trago', 'alcohol'],
  },
  {
    id: 'vino_tinto',
    name: 'Vino Tinto (Malbec / Cabernet / Blend)',
    emoji: '🍷',
    category: 'bebidas_alcohol',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 85, proteinG: 0.1, carbsG: 2.6, fatG: 0 },
    portions: [
      { id: 'copa_chica', label: 'Copa chica', sizeHint: '120 ml', grams: 120, unitLabel: 'copa chica' },
      { id: 'copa_estandar', label: 'Copa estándar', sizeHint: '150 ml', grams: 150, unitLabel: 'copa' },
      { id: 'copa_generosa', label: 'Copa generosa', sizeHint: '200 ml', grams: 200, unitLabel: 'copa grande' },
      { id: 'media_botella', label: 'Media botella', sizeHint: '375 ml', grams: 375, unitLabel: 'media botella' },
    ],
    suggestedExtras: ['soda_hielo'],
    keywords: ['malbec', 'cabernet', 'tinto', 'vino', 'alcohol'],
  },
  {
    id: 'vino_blanco',
    name: 'Vino Blanco / Rosado seco',
    emoji: '🥂',
    category: 'bebidas_alcohol',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 82, proteinG: 0.1, carbsG: 2.6, fatG: 0 },
    portions: [
      { id: 'copa_chica', label: 'Copa chica', sizeHint: '120 ml', grams: 120, unitLabel: 'copa chica' },
      { id: 'copa_estandar', label: 'Copa estándar', sizeHint: '150 ml', grams: 150, unitLabel: 'copa' },
      { id: 'copa_generosa', label: 'Copa generosa', sizeHint: '200 ml', grams: 200, unitLabel: 'copa grande' },
      { id: 'media_botella', label: 'Media botella', sizeHint: '375 ml', grams: 375, unitLabel: 'media botella' },
    ],
    suggestedExtras: ['soda_hielo'],
    keywords: ['chardonnay', 'sauvignon', 'rosado', 'espumante', 'champagne', 'brut'],
  },
  {
    id: 'cerveza_industrial',
    name: 'Cerveza Industrial (Rubia / Lager ~4,5%)',
    emoji: '🍺',
    category: 'bebidas_alcohol',
    defaultMealSlots: ['almuerzo', 'cena', 'merienda'],
    per100g: { calories: 43, proteinG: 0.5, carbsG: 3.5, fatG: 0 },
    portions: [
      { id: 'vaso_chico', label: 'Vaso / Chop chico', sizeHint: '250 ml', grams: 250, unitLabel: 'vaso chico' },
      { id: 'porron', label: 'Porrón / Botellita', sizeHint: '330 ml', grams: 330, unitLabel: 'porrón' },
      { id: 'lata_354', label: 'Lata chica', sizeHint: '354 ml', grams: 354, unitLabel: 'lata 354ml' },
      { id: 'lata_473', label: 'Lata grande / Pinta', sizeHint: '473 ml', grams: 473, unitLabel: 'lata 473ml' },
      { id: 'litro', label: 'Botella 1 litro', sizeHint: '1000 ml', grams: 1000, unitLabel: 'litro' },
    ],
    keywords: ['birra', 'quilmes', 'stella', 'heineken', 'brahma', 'lager', 'rubia'],
  },
  {
    id: 'cerveza_artesanal',
    name: 'Cerveza Artesanal (IPA / APA / Honey / Stout ~6%)',
    emoji: '🍻',
    category: 'bebidas_alcohol',
    defaultMealSlots: ['cena', 'merienda', 'almuerzo'],
    per100g: { calories: 58, proteinG: 0.6, carbsG: 4.8, fatG: 0 },
    portions: [
      { id: 'media_pinta', label: 'Media pinta', sizeHint: '250 ml', grams: 250, unitLabel: 'media pinta' },
      { id: 'lata_473', label: 'Lata / Pinta estándar', sizeHint: '473 ml', grams: 473, unitLabel: 'pinta 473ml' },
      { id: 'pinta_500', label: 'Pinta grande', sizeHint: '500 ml', grams: 500, unitLabel: 'pinta 500ml' },
      { id: 'growler_1l', label: 'Growler / 1 litro', sizeHint: '1000 ml', grams: 1000, unitLabel: 'litro' },
    ],
    keywords: ['ipa', 'apa', 'honey', 'stout', 'scottish', 'birra', 'pinta', 'artesanal'],
  },
  {
    id: 'cerveza_sin_alcohol',
    name: 'Cerveza Sin Alcohol (0,0%)',
    emoji: '🍺',
    category: 'bebidas_alcohol',
    defaultMealSlots: ['almuerzo', 'cena', 'merienda'],
    per100g: { calories: 22, proteinG: 0.3, carbsG: 4.8, fatG: 0 },
    portions: [
      { id: 'lata_354', label: 'Lata chica', sizeHint: '354 ml', grams: 354, unitLabel: 'lata 354ml' },
      { id: 'lata_473', label: 'Lata grande', sizeHint: '473 ml', grams: 473, unitLabel: 'lata 473ml' },
    ],
    keywords: ['heineken 0', 'stella 0', 'quilmes 0', 'birra sin alcohol'],
  },
  {
    id: 'vermut_aperitivo',
    name: 'Vermut / Campari / Aperol (aperitivo)',
    emoji: '🍹',
    category: 'bebidas_alcohol',
    defaultMealSlots: ['almuerzo', 'merienda', 'cena'],
    per100g: { calories: 165, proteinG: 0, carbsG: 14.0, fatG: 0 },
    portions: [
      { id: 'medida', label: 'Medida simple', sizeHint: '60 ml', grams: 60, unitLabel: 'medida' },
      { id: 'doble', label: 'Medida generosa', sizeHint: '90 ml', grams: 90, unitLabel: 'medida grande' },
      { id: 'copa_preparada', label: 'Copa base', sizeHint: '120 ml', grams: 120, unitLabel: 'copa' },
    ],
    suggestedExtras: [
      'soda_hielo',
      'tonica_sin_azucar',
      'tonica_con_azucar',
      'jugo_naranja_mixer',
    ],
    keywords: ['cinzano', 'martini', 'campari', 'aperol', 'spritz', 'carpano', 'gancia'],
  },
  {
    id: 'whisky_destilado',
    name: 'Whisky / Vodka / Ron (destilado puro)',
    emoji: '🥃',
    category: 'bebidas_alcohol',
    defaultMealSlots: ['cena'],
    per100g: { calories: 235, proteinG: 0, carbsG: 0, fatG: 0 },
    portions: [
      { id: 'simple', label: 'Medida simple (45 ml)', sizeHint: '45 ml', grams: 45, unitLabel: 'medida' },
      { id: 'doble', label: 'Medida doble (90 ml)', sizeHint: '90 ml', grams: 90, unitLabel: 'medida doble' },
    ],
    suggestedExtras: [
      'soda_hielo',
      'coca_sin_azucar',
      'coca_con_azucar',
      'tonica_sin_azucar',
      'tonica_con_azucar',
    ],
    keywords: ['whiskey', 'scotch', 'vodka', 'ron', 'destilado', 'trago'],
  },

  // --- FRUTAS ---
  {
    id: 'manzana',
    name: 'Manzana',
    emoji: '🍎',
    category: 'frutas',
    defaultMealSlots: ['colacion', 'desayuno', 'merienda'],
    per100g: { calories: 52, proteinG: 0.3, carbsG: 13.8, fatG: 0.2 },
    portions: [
      { id: 'chica', label: 'Manzana chica', sizeHint: '120 g', grams: 120, unitLabel: 'unidad chica' },
      { id: 'mediana', label: 'Manzana mediana', sizeHint: '180 g', grams: 180, unitLabel: 'unidad mediana' },
      { id: 'grande', label: 'Manzana grande', sizeHint: '230 g', grams: 230, unitLabel: 'unidad grande' },
      { id: 'media', label: 'Media manzana', sizeHint: '90 g', grams: 90, unitLabel: 'media unidad' },
    ],
    suggestedExtras: ['miel', 'almendras_extra'],
    keywords: ['manzana roja', 'manzana verde', 'fruta'],
  },
  {
    id: 'banana',
    name: 'Banana',
    emoji: '🍌',
    category: 'frutas',
    defaultMealSlots: ['desayuno', 'colacion', 'merienda'],
    per100g: { calories: 89, proteinG: 1.1, carbsG: 22.8, fatG: 0.3 },
    portions: [
      { id: 'chica', label: 'Banana chica (sin cáscara)', sizeHint: '90 g', grams: 90, unitLabel: 'unidad chica' },
      { id: 'mediana', label: 'Banana mediana', sizeHint: '120 g', grams: 120, unitLabel: 'unidad mediana' },
      { id: 'grande', label: 'Banana grande', sizeHint: '150 g', grams: 150, unitLabel: 'unidad grande' },
    ],
    suggestedExtras: ['miel', 'dulce_de_leche', 'almendras_extra'],
    keywords: ['platano', 'potasio', 'pre entreno'],
  },
  {
    id: 'naranja',
    name: 'Naranja / Mandarina',
    emoji: '🍊',
    category: 'frutas',
    defaultMealSlots: ['colacion', 'desayuno'],
    per100g: { calories: 47, proteinG: 0.9, carbsG: 11.8, fatG: 0.1 },
    portions: [
      { id: 'chica', label: 'Mandarina / Naranja chica', sizeHint: '110 g', grams: 110, unitLabel: 'unidad chica' },
      { id: 'mediana', label: 'Naranja mediana', sizeHint: '160 g', grams: 160, unitLabel: 'unidad mediana' },
      { id: 'grande', label: 'Naranja grande', sizeHint: '210 g', grams: 210, unitLabel: 'unidad grande' },
    ],
    keywords: ['citrico', 'fruta'],
  },
  {
    id: 'frutillas',
    name: 'Frutillas / Arándanos',
    emoji: '🍓',
    category: 'frutas',
    defaultMealSlots: ['desayuno', 'colacion', 'merienda'],
    per100g: { calories: 38, proteinG: 0.7, carbsG: 9.0, fatG: 0.3 },
    portions: [
      { id: 'taza_media', label: 'Media taza', sizeHint: '80 g', grams: 80, unitLabel: 'media taza' },
      { id: 'taza', label: '1 taza', sizeHint: '150 g', grams: 150, unitLabel: 'taza' },
    ],
    suggestedExtras: ['azucar', 'miel', 'crema_leche'],
    keywords: ['fresas', 'frutos rojos', 'berries'],
  },

  // --- PANIFICADOS Y CEREALES ---
  {
    id: 'pan_integral',
    name: 'Pan integral / Tostadas',
    emoji: '🍞',
    category: 'desayuno_pan',
    defaultMealSlots: ['desayuno', 'merienda'],
    per100g: { calories: 252, proteinG: 9.5, carbsG: 45.0, fatG: 3.4 },
    portions: [
      { id: '1_rebanada', label: '1 rebanada / tostada', sizeHint: '30 g', grams: 30, unitLabel: 'rebanada' },
      { id: '2_rebanadas', label: '2 rebanadas / tostadas', sizeHint: '60 g', grams: 60, unitLabel: 'rebanadas' },
      { id: '3_rebanadas', label: '3 rebanadas', sizeHint: '90 g', grams: 90, unitLabel: 'rebanadas' },
    ],
    suggestedExtras: [
      'queso_untable_light',
      'palta_extra',
      'manteca',
      'mermelada',
      'dulce_de_leche',
      'miel',
    ],
    keywords: ['tostada', 'pan lactal', 'pan negro'],
  },
  {
    id: 'pan_frances',
    name: 'Pan francés / Mignón',
    emoji: '🥖',
    category: 'desayuno_pan',
    defaultMealSlots: ['desayuno', 'almuerzo', 'merienda', 'cena'],
    per100g: { calories: 274, proteinG: 8.8, carbsG: 56.0, fatG: 1.5 },
    portions: [
      { id: 'mignon', label: '1 mignón chico', sizeHint: '45 g', grams: 45, unitLabel: 'mignón' },
      { id: 'flautita_media', label: 'Media flautita', sizeHint: '75 g', grams: 75, unitLabel: 'media flautita' },
      { id: 'flautita', label: '1 flautita entera', sizeHint: '150 g', grams: 150, unitLabel: 'flautita' },
    ],
    suggestedExtras: ['manteca', 'queso_untable_light', 'dulce_de_leche', 'mermelada'],
    keywords: ['pan blanco', 'baguette'],
  },
  {
    id: 'avena',
    name: 'Avena arrollada (en seco)',
    emoji: '🥣',
    category: 'desayuno_pan',
    defaultMealSlots: ['desayuno', 'merienda'],
    per100g: { calories: 379, proteinG: 13.2, carbsG: 67.7, fatG: 6.5 },
    portions: [
      { id: 'chica', label: '3 cucharadas soperas', sizeHint: '30 g', grams: 30, unitLabel: 'porción chica' },
      { id: 'mediana', label: 'Media taza', sizeHint: '50 g', grams: 50, unitLabel: 'media taza' },
      { id: 'grande', label: 'Bowl deportista', sizeHint: '80 g', grams: 80, unitLabel: 'bowl grande' },
    ],
    suggestedExtras: [
      'leche_descremada_chorrito',
      'leche_entera_chorrito',
      'miel',
      'almendras_extra',
    ],
    keywords: ['porridge', 'cereal'],
  },
  {
    id: 'medialuna',
    name: 'Medialuna de manteca / grasa',
    emoji: '🥐',
    category: 'desayuno_pan',
    defaultMealSlots: ['desayuno', 'merienda'],
    per100g: { calories: 390, proteinG: 7.5, carbsG: 48.0, fatG: 18.5 },
    portions: [
      { id: 'una', label: '1 medialuna', sizeHint: '45 g', grams: 45, unitLabel: 'medialuna' },
      { id: 'dos', label: '2 medialunas', sizeHint: '90 g', grams: 90, unitLabel: 'medialunas' },
      { id: 'tres', label: '3 medialunas', sizeHint: '135 g', grams: 135, unitLabel: 'medialunas' },
    ],
    suggestedExtras: ['dulce_de_leche', 'manteca'],
    keywords: ['facturas', 'croissant'],
  },

  // --- LÁCTEOS Y HUEVOS ---
  {
    id: 'huevo',
    name: 'Huevo entero (duro / revuelto / plancha)',
    emoji: '🥚',
    category: 'lacteos_huevos',
    defaultMealSlots: ['desayuno', 'almuerzo', 'merienda', 'cena'],
    per100g: { calories: 143, proteinG: 12.6, carbsG: 0.7, fatG: 9.5 },
    portions: [
      { id: 'uno', label: '1 huevo mediano', sizeHint: '55 g', grams: 55, unitLabel: 'unidad' },
      { id: 'dos', label: '2 huevos', sizeHint: '110 g', grams: 110, unitLabel: 'unidades' },
      { id: 'tres', label: '3 huevos', sizeHint: '165 g', grams: 165, unitLabel: 'unidades' },
    ],
    suggestedExtras: ['aceite_oliva', 'queso_rallado', 'palta_extra'],
    keywords: ['omelette', 'huevo revuelto', 'claras'],
  },
  {
    id: 'yogur_griego',
    name: 'Yogur griego / natural descremado',
    emoji: '🥛',
    category: 'lacteos_huevos',
    defaultMealSlots: ['desayuno', 'colacion', 'merienda'],
    per100g: { calories: 64, proteinG: 8.5, carbsG: 4.5, fatG: 1.2 },
    portions: [
      { id: 'pote_chico', label: '1 pote chico', sizeHint: '125 g', grams: 125, unitLabel: 'pote chico' },
      { id: 'pote_estandar', label: '1 pote estándar', sizeHint: '190 g', grams: 190, unitLabel: 'pote' },
      { id: 'bowl', label: 'Bowl grande', sizeHint: '250 g', grams: 250, unitLabel: 'bowl' },
    ],
    suggestedExtras: ['granola_extra', 'almendras_extra', 'miel'],
    keywords: ['yogurt', 'lacteo'],
  },
  {
    id: 'queso_port_salut',
    name: 'Queso Port Salut light',
    emoji: '🧀',
    category: 'lacteos_huevos',
    defaultMealSlots: ['desayuno', 'colacion', 'almuerzo', 'merienda', 'cena'],
    per100g: { calories: 215, proteinG: 24.0, carbsG: 1.5, fatG: 12.5 },
    portions: [
      { id: 'feta', label: '1 feta / porción chica', sizeHint: '30 g', grams: 30, unitLabel: 'porción chica' },
      { id: 'cajita', label: 'Porción estándar (cajita)', sizeHint: '50 g', grams: 50, unitLabel: 'porción' },
      { id: 'grande', label: 'Porción grande', sizeHint: '80 g', grams: 80, unitLabel: 'porción grande' },
    ],
    keywords: ['queso fresco', 'cremoso'],
  },
  {
    id: 'whey_protein',
    name: 'Proteína Whey (batido en agua)',
    emoji: '🥤',
    category: 'lacteos_huevos',
    defaultMealSlots: ['colacion', 'merienda', 'desayuno'],
    per100g: { calories: 390, proteinG: 78.0, carbsG: 9.0, fatG: 4.5 },
    portions: [
      { id: '1_scoop', label: '1 scoop estándar', sizeHint: '32 g', grams: 32, unitLabel: 'scoop' },
      { id: '1_5_scoop', label: '1,5 scoops', sizeHint: '48 g', grams: 48, unitLabel: 'scoops' },
    ],
    suggestedExtras: ['leche_descremada_chorrito', 'leche_almendras'],
    keywords: ['suplemento', 'batido', 'post entreno'],
  },

  // --- PROTEÍNAS Y CARNES ---
  {
    id: 'pechuga_pollo',
    name: 'Pechuga de pollo a la plancha',
    emoji: '🍗',
    category: 'proteinas',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 165, proteinG: 31.0, carbsG: 0, fatG: 3.6 },
    portions: [
      { id: 'chica', label: 'Porción chica (½ pechuga)', sizeHint: '120 g', grams: 120, unitLabel: 'porción chica' },
      { id: 'mediana', label: 'Porción mediana', sizeHint: '180 g', grams: 180, unitLabel: 'porción mediana' },
      { id: 'grande', label: 'Porción deportista', sizeHint: '250 g', grams: 250, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['aceite_oliva', 'mayonesa', 'palta_extra'],
    keywords: ['pollo', 'ave', 'bife de pollo'],
  },
  {
    id: 'carne_magra',
    name: 'Bife de carne vacuna magra (lomo / cuadril)',
    emoji: '🥩',
    category: 'proteinas',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 195, proteinG: 28.0, carbsG: 0, fatG: 8.5 },
    portions: [
      { id: 'chico', label: 'Bife chico', sizeHint: '150 g', grams: 150, unitLabel: 'bife chico' },
      { id: 'mediano', label: 'Bife mediano', sizeHint: '200 g', grams: 200, unitLabel: 'bife mediano' },
      { id: 'grande', label: 'Bife grande / asado', sizeHint: '300 g', grams: 300, unitLabel: 'bife grande' },
    ],
    suggestedExtras: ['aceite_oliva', 'mayonesa'],
    keywords: ['vaca', 'asado', 'bife', 'nalga', 'peceto'],
  },
  {
    id: 'salmon',
    name: 'Salmón / Pescado azul a la plancha',
    emoji: '🐟',
    category: 'proteinas',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 208, proteinG: 20.4, carbsG: 0, fatG: 13.4 },
    portions: [
      { id: 'chico', label: 'Filete chico', sizeHint: '140 g', grams: 140, unitLabel: 'filete chico' },
      { id: 'mediano', label: 'Filete estándar', sizeHint: '190 g', grams: 190, unitLabel: 'filete' },
      { id: 'grande', label: 'Filete grande', sizeHint: '250 g', grams: 250, unitLabel: 'filete grande' },
    ],
    suggestedExtras: ['aceite_oliva', 'palta_extra'],
    keywords: ['pescado', 'omega 3', 'atun', 'merluza'],
  },
  {
    id: 'atun_agua',
    name: 'Atún al natural (escurrido)',
    emoji: '🥫',
    category: 'proteinas',
    defaultMealSlots: ['almuerzo', 'cena', 'colacion'],
    per100g: { calories: 116, proteinG: 25.5, carbsG: 0, fatG: 1.0 },
    portions: [
      { id: '1_lata', label: '1 lata escurrida', sizeHint: '120 g', grams: 120, unitLabel: 'lata' },
      { id: 'media_lata', label: 'Media lata', sizeHint: '60 g', grams: 60, unitLabel: 'media lata' },
    ],
    suggestedExtras: ['aceite_oliva', 'mayonesa', 'palta_extra'],
    keywords: ['pescado', 'lata'],
  },
  {
    id: 'milanesa_horno',
    name: 'Milanesa de carne o pollo al horno',
    emoji: '🍽️',
    category: 'proteinas',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 230, proteinG: 21.0, carbsG: 16.5, fatG: 8.5 },
    portions: [
      { id: 'chica', label: '1 milanesa chica', sizeHint: '130 g', grams: 130, unitLabel: 'unidad chica' },
      { id: 'mediana', label: '1 milanesa mediana', sizeHint: '180 g', grams: 180, unitLabel: 'unidad' },
      { id: 'napolitana', label: '1 milanesa grande', sizeHint: '240 g', grams: 240, unitLabel: 'unidad grande' },
    ],
    suggestedExtras: ['salsa_tomate', 'mayonesa', 'aceite_oliva'],
    keywords: ['rebozada', 'suprema'],
  },

  // --- ASADO Y PARRILLA (VACUNO, CERDO Y ACHURAS — TODOS LOS CORTES) ---
  {
    id: 'asado_tira_vacuno',
    name: 'Asado de tira / Costilla vacuna (parrilla)',
    emoji: '🥩',
    category: 'asado_parrilla',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 290, proteinG: 23.0, carbsG: 0, fatG: 21.5 },
    portions: [
      { id: 'chica', label: '1 tira chica (carne comestible)', sizeHint: '150 g', grams: 150, unitLabel: 'tira chica' },
      { id: 'mediana', label: 'Porción mediana (2 tiras)', sizeHint: '250 g', grams: 250, unitLabel: 'porción mediana' },
      { id: 'grande', label: 'Porción grande de asado', sizeHint: '380 g', grams: 380, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['chimichurri', 'salsa_criolla', 'pan_choripan'],
    keywords: ['asado', 'costilla', 'tira de asado', 'parrilla', 'vaca', 'vacuno'],
  },
  {
    id: 'vacio_vacuno',
    name: 'Vacío vacuno a la parrilla',
    emoji: '🥩',
    category: 'asado_parrilla',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 245, proteinG: 26.0, carbsG: 0, fatG: 15.2 },
    portions: [
      { id: 'chica', label: 'Porción chica', sizeHint: '150 g', grams: 150, unitLabel: 'porción chica' },
      { id: 'mediana', label: 'Porción mediana', sizeHint: '230 g', grams: 230, unitLabel: 'porción mediana' },
      { id: 'grande', label: 'Porción abundante', sizeHint: '350 g', grams: 350, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['chimichurri', 'salsa_criolla', 'pan_choripan'],
    keywords: ['vacio', 'asado', 'parrilla', 'vacuno'],
  },
  {
    id: 'entrana_vacuna',
    name: 'Entraña vacuna a la parrilla',
    emoji: '🥩',
    category: 'asado_parrilla',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 260, proteinG: 25.0, carbsG: 0, fatG: 17.4 },
    portions: [
      { id: 'media', label: 'Media entraña', sizeHint: '140 g', grams: 140, unitLabel: 'media entraña' },
      { id: 'estandar', label: 'Porción estándar', sizeHint: '220 g', grams: 220, unitLabel: 'porción' },
      { id: 'grande', label: 'Entraña grande', sizeHint: '320 g', grams: 320, unitLabel: 'entraña grande' },
    ],
    suggestedExtras: ['chimichurri', 'salsa_criolla'],
    keywords: ['entrana', 'asado', 'parrilla', 'vacuno'],
  },
  {
    id: 'bife_chorizo_ojo',
    name: 'Bife de chorizo / Ojo de bife (parrilla)',
    emoji: '🥩',
    category: 'asado_parrilla',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 235, proteinG: 26.5, carbsG: 0, fatG: 14.0 },
    portions: [
      { id: 'chico', label: 'Bife chico', sizeHint: '200 g', grams: 200, unitLabel: 'bife chico' },
      { id: 'estandar', label: 'Bife estándar', sizeHint: '300 g', grams: 300, unitLabel: 'bife' },
      { id: 'grande', label: 'Bife grande de parrilla', sizeHint: '420 g', grams: 420, unitLabel: 'bife grande' },
    ],
    suggestedExtras: ['chimichurri', 'salsa_criolla'],
    keywords: ['bife de chorizo', 'ojo de bife', 'entrecot', 'asado', 'vacuno'],
  },
  {
    id: 'matambre_vacuno',
    name: 'Matambre vacuno (parrilla / tiernizado)',
    emoji: '🥩',
    category: 'asado_parrilla',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 275, proteinG: 24.0, carbsG: 0, fatG: 19.5 },
    portions: [
      { id: 'chica', label: 'Porción chica', sizeHint: '130 g', grams: 130, unitLabel: 'porción chica' },
      { id: 'mediana', label: 'Porción mediana', sizeHint: '200 g', grams: 200, unitLabel: 'porción mediana' },
      { id: 'grande', label: 'Porción grande', sizeHint: '300 g', grams: 300, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['chimichurri', 'salsa_criolla', 'salsa_tomate', 'queso_rallado'],
    keywords: ['matambre', 'matambre a la pizza', 'asado', 'vacuno'],
  },
  {
    id: 'colita_picana_tapa',
    name: 'Colita de cuadril / Picaña / Tapa de asado',
    emoji: '🥩',
    category: 'asado_parrilla',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 215, proteinG: 27.0, carbsG: 0, fatG: 11.5 },
    portions: [
      { id: 'chica', label: 'Porción chica', sizeHint: '150 g', grams: 150, unitLabel: 'porción chica' },
      { id: 'mediana', label: 'Porción mediana', sizeHint: '230 g', grams: 230, unitLabel: 'porción mediana' },
      { id: 'grande', label: 'Porción grande', sizeHint: '350 g', grams: 350, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['chimichurri', 'salsa_criolla'],
    keywords: ['colita de cuadril', 'picana', 'tapa de asado', 'tapa de nalga', 'asado', 'vacuno'],
  },
  {
    id: 'lomo_parrilla',
    name: 'Lomo vacuno a la parrilla (corte magro)',
    emoji: '🥩',
    category: 'asado_parrilla',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 178, proteinG: 29.0, carbsG: 0, fatG: 6.5 },
    portions: [
      { id: 'chico', label: 'Medallón chico', sizeHint: '150 g', grams: 150, unitLabel: 'medallón chico' },
      { id: 'estandar', label: 'Porción estándar', sizeHint: '220 g', grams: 220, unitLabel: 'porción' },
      { id: 'grande', label: 'Porción grande', sizeHint: '320 g', grams: 320, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['chimichurri', 'salsa_criolla'],
    keywords: ['lomo', 'asado', 'magro', 'vacuno'],
  },
  {
    id: 'bondiola_cerdo',
    name: 'Bondiola de cerdo a la parrilla',
    emoji: '🍖',
    category: 'asado_parrilla',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 265, proteinG: 22.0, carbsG: 0, fatG: 19.5 },
    portions: [
      { id: 'chica', label: '1 feta / porción chica', sizeHint: '140 g', grams: 140, unitLabel: 'porción chica' },
      { id: 'mediana', label: 'Porción mediana', sizeHint: '220 g', grams: 220, unitLabel: 'porción mediana' },
      { id: 'grande', label: 'Porción grande', sizeHint: '330 g', grams: 330, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['chimichurri', 'salsa_criolla', 'pan_choripan'],
    keywords: ['bondiola', 'cerdo', 'chancho', 'asado de cerdo', 'parrilla'],
  },
  {
    id: 'matambrito_cerdo',
    name: 'Matambrito de cerdo a la parrilla',
    emoji: '🍖',
    category: 'asado_parrilla',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 285, proteinG: 21.0, carbsG: 0, fatG: 22.0 },
    portions: [
      { id: 'chica', label: 'Porción chica', sizeHint: '130 g', grams: 130, unitLabel: 'porción chica' },
      { id: 'mediana', label: 'Porción mediana', sizeHint: '200 g', grams: 200, unitLabel: 'porción mediana' },
      { id: 'grande', label: 'Porción grande', sizeHint: '300 g', grams: 300, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['chimichurri', 'salsa_criolla'],
    keywords: ['matambrito', 'cerdo', 'asado de cerdo', 'parrilla'],
  },
  {
    id: 'pechito_costillas_cerdo',
    name: 'Pechito / Costillitas de cerdo (ribs parrilla)',
    emoji: '🍖',
    category: 'asado_parrilla',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 295, proteinG: 22.0, carbsG: 0, fatG: 23.0 },
    portions: [
      { id: 'chica', label: '2 costillitas (carne)', sizeHint: '140 g', grams: 140, unitLabel: 'porción chica' },
      { id: 'mediana', label: 'Porción mediana', sizeHint: '240 g', grams: 240, unitLabel: 'porción mediana' },
      { id: 'grande', label: 'Porción abundante / ribs', sizeHint: '360 g', grams: 360, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['chimichurri', 'salsa_criolla'],
    keywords: ['pechito', 'costillitas', 'ribs', 'cerdo', 'asado de cerdo', 'parrilla'],
  },
  {
    id: 'solomillo_carre_cerdo',
    name: 'Solomillo / Carré de cerdo (corte magro)',
    emoji: '🍖',
    category: 'asado_parrilla',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 165, proteinG: 27.5, carbsG: 0, fatG: 5.5 },
    portions: [
      { id: 'chica', label: 'Porción chica', sizeHint: '140 g', grams: 140, unitLabel: 'porción chica' },
      { id: 'mediana', label: 'Porción estándar', sizeHint: '210 g', grams: 210, unitLabel: 'porción' },
      { id: 'grande', label: 'Porción grande', sizeHint: '300 g', grams: 300, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['chimichurri', 'salsa_criolla'],
    keywords: ['solomillo', 'carre', 'lomo de cerdo', 'cerdo', 'magro'],
  },
  {
    id: 'chorizo_parrilla',
    name: 'Chorizo criollo / puro cerdo (parrilla)',
    emoji: '🌭',
    category: 'asado_parrilla',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 315, proteinG: 15.0, carbsG: 2.0, fatG: 27.0 },
    portions: [
      { id: 'medio', label: 'Medio chorizo', sizeHint: '55 g', grams: 55, unitLabel: 'medio chorizo' },
      { id: 'uno', label: '1 chorizo estándar', sizeHint: '110 g', grams: 110, unitLabel: 'chorizo' },
      { id: 'dos', label: '2 chorizos', sizeHint: '220 g', grams: 220, unitLabel: 'chorizos' },
    ],
    suggestedExtras: ['pan_choripan', 'chimichurri', 'salsa_criolla'],
    keywords: ['choripan', 'chori', 'achuras', 'asado', 'parrilla'],
  },
  {
    id: 'morcilla_parrilla',
    name: 'Morcilla a la parrilla',
    emoji: '🍽️',
    category: 'asado_parrilla',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 290, proteinG: 14.0, carbsG: 3.0, fatG: 24.5 },
    portions: [
      { id: 'media', label: 'Media morcilla', sizeHint: '55 g', grams: 55, unitLabel: 'media morcilla' },
      { id: 'una', label: '1 morcilla entera', sizeHint: '110 g', grams: 110, unitLabel: 'morcilla' },
    ],
    suggestedExtras: ['pan_choripan', 'chimichurri'],
    keywords: ['morci', 'achuras', 'asado', 'parrilla'],
  },
  {
    id: 'molleja_parrilla',
    name: 'Molleja a la parrilla',
    emoji: '🔥',
    category: 'asado_parrilla',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 310, proteinG: 18.0, carbsG: 0, fatG: 26.0 },
    portions: [
      { id: 'chica', label: 'Porción chica (entrada)', sizeHint: '80 g', grams: 80, unitLabel: 'porción chica' },
      { id: 'mediana', label: 'Porción mediana', sizeHint: '130 g', grams: 130, unitLabel: 'porción mediana' },
      { id: 'grande', label: 'Porción grande', sizeHint: '200 g', grams: 200, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['chimichurri', 'salsa_criolla'],
    keywords: ['achuras', 'asado', 'parrilla', 'corazon', 'degolladura'],
  },
  {
    id: 'chinchulines_rinon',
    name: 'Chinchulines / Riñón a la parrilla',
    emoji: '🔥',
    category: 'asado_parrilla',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 210, proteinG: 19.0, carbsG: 0, fatG: 14.5 },
    portions: [
      { id: 'chica', label: 'Porción chica', sizeHint: '90 g', grams: 90, unitLabel: 'porción chica' },
      { id: 'mediana', label: 'Porción mediana', sizeHint: '150 g', grams: 150, unitLabel: 'porción mediana' },
      { id: 'grande', label: 'Porción grande', sizeHint: '220 g', grams: 220, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['chimichurri', 'salsa_criolla'],
    keywords: ['chinchulin', 'rinon', 'achuras', 'asado', 'parrilla'],
  },
  {
    id: 'provoleta_parrilla',
    name: 'Provoleta a la parrilla',
    emoji: '🧀',
    category: 'asado_parrilla',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 355, proteinG: 25.0, carbsG: 2.0, fatG: 27.0 },
    portions: [
      { id: 'media', label: 'Media provoleta (compartida)', sizeHint: '75 g', grams: 75, unitLabel: 'media provoleta' },
      { id: 'entera', label: '1 provoleta entera', sizeHint: '150 g', grams: 150, unitLabel: 'provoleta' },
    ],
    suggestedExtras: ['chimichurri', 'aceite_oliva'],
    keywords: ['queso provolone', 'asado', 'parrilla', 'entrada'],
  },

  // --- FIAMBRES, EMBUTIDOS, QUESOS Y PICADA ---
  {
    id: 'salame_salamin',
    name: 'Salame / Salamín (picado grueso o fino)',
    emoji: '🥓',
    category: 'fiambres_picada',
    defaultMealSlots: ['colacion', 'merienda', 'cena', 'almuerzo'],
    per100g: { calories: 405, proteinG: 22.0, carbsG: 1.5, fatG: 34.0 },
    portions: [
      { id: 'rodajas', label: '4 rodajas (picada chica)', sizeHint: '30 g', grams: 30, unitLabel: '4 rodajas' },
      { id: 'picada', label: 'Porción de picada', sizeHint: '60 g', grams: 60, unitLabel: 'porción' },
      { id: 'grande', label: 'Porción abundante', sizeHint: '100 g', grams: 100, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['grisines_tostaditas', 'aceitunas_extra', 'pan_choripan'],
    keywords: ['salame', 'salamin', 'milan', 'embutido', 'fiambre', 'picada'],
  },
  {
    id: 'jamon_crudo',
    name: 'Jamón crudo (Serrano / Parma)',
    emoji: '🥓',
    category: 'fiambres_picada',
    defaultMealSlots: ['desayuno', 'colacion', 'almuerzo', 'merienda', 'cena'],
    per100g: { calories: 245, proteinG: 30.0, carbsG: 0.5, fatG: 13.5 },
    portions: [
      { id: '2_fetas', label: '2 fetas', sizeHint: '30 g', grams: 30, unitLabel: '2 fetas' },
      { id: '4_fetas', label: '4 fetas (picada / sándwich)', sizeHint: '60 g', grams: 60, unitLabel: '4 fetas' },
      { id: 'grande', label: 'Porción grande', sizeHint: '100 g', grams: 100, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['grisines_tostaditas', 'aceitunas_extra', 'pan_choripan'],
    keywords: ['jamon crudo', 'serrano', 'prosciutto', 'fiambre', 'picada'],
  },
  {
    id: 'bondiola_fiambre',
    name: 'Bondiola curada (fiambre feteado)',
    emoji: '🥓',
    category: 'fiambres_picada',
    defaultMealSlots: ['colacion', 'merienda', 'cena', 'almuerzo'],
    per100g: { calories: 330, proteinG: 27.0, carbsG: 1.0, fatG: 24.0 },
    portions: [
      { id: '3_fetas', label: '3 fetas', sizeHint: '35 g', grams: 35, unitLabel: '3 fetas' },
      { id: 'picada', label: 'Porción picada (5–6 fetas)', sizeHint: '60 g', grams: 60, unitLabel: 'porción' },
      { id: 'grande', label: 'Porción grande', sizeHint: '100 g', grams: 100, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['grisines_tostaditas', 'aceitunas_extra', 'pan_choripan'],
    keywords: ['bondiola', 'fiambre', 'embutido', 'picada'],
  },
  {
    id: 'jamon_cocido',
    name: 'Jamón cocido natural',
    emoji: '🍖',
    category: 'fiambres_picada',
    defaultMealSlots: ['desayuno', 'colacion', 'almuerzo', 'merienda', 'cena'],
    per100g: { calories: 125, proteinG: 19.0, carbsG: 1.5, fatG: 4.5 },
    portions: [
      { id: '2_fetas', label: '2 fetas', sizeHint: '40 g', grams: 40, unitLabel: '2 fetas' },
      { id: '4_fetas', label: '4 fetas', sizeHint: '80 g', grams: 80, unitLabel: '4 fetas' },
      { id: 'porcion', label: 'Porción grande', sizeHint: '120 g', grams: 120, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['queso_untable_light', 'mayonesa', 'pan_choripan'],
    keywords: ['jamon cocido', 'paleta', 'fiambre', 'sandwich', 'tostado'],
  },
  {
    id: 'mortadela',
    name: 'Mortadela (común / con pistacho)',
    emoji: '🥓',
    category: 'fiambres_picada',
    defaultMealSlots: ['colacion', 'merienda', 'almuerzo', 'cena'],
    per100g: { calories: 310, proteinG: 15.0, carbsG: 2.5, fatG: 26.5 },
    portions: [
      { id: '2_fetas', label: '2 fetas', sizeHint: '40 g', grams: 40, unitLabel: '2 fetas' },
      { id: '4_fetas', label: '4 fetas / porción picada', sizeHint: '80 g', grams: 80, unitLabel: '4 fetas' },
      { id: 'grande', label: 'Porción grande', sizeHint: '120 g', grams: 120, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['pan_choripan', 'grisines_tostaditas', 'aceitunas_extra'],
    keywords: ['mortadela', 'pistacho', 'fiambre', 'embutido', 'picada'],
  },
  {
    id: 'longaniza_cantimpalo',
    name: 'Longaniza / Cantimpalo / Chorizo colorado',
    emoji: '🌶️',
    category: 'fiambres_picada',
    defaultMealSlots: ['colacion', 'merienda', 'cena', 'almuerzo'],
    per100g: { calories: 430, proteinG: 23.0, carbsG: 2.0, fatG: 36.5 },
    portions: [
      { id: 'rodajas', label: '4 rodajas', sizeHint: '30 g', grams: 30, unitLabel: '4 rodajas' },
      { id: 'picada', label: 'Porción picada', sizeHint: '60 g', grams: 60, unitLabel: 'porción' },
      { id: 'grande', label: 'Porción grande', sizeHint: '100 g', grams: 100, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['grisines_tostaditas', 'aceitunas_extra', 'pan_choripan'],
    keywords: ['longaniza', 'cantimpalo', 'chorizo seco', 'fiambre', 'embutido', 'picada'],
  },
  {
    id: 'lomo_ahumado_pastron',
    name: 'Lomo ahumado / Pastrón / Lomito feteado',
    emoji: '🍖',
    category: 'fiambres_picada',
    defaultMealSlots: ['desayuno', 'colacion', 'almuerzo', 'merienda', 'cena'],
    per100g: { calories: 138, proteinG: 22.0, carbsG: 1.0, fatG: 5.0 },
    portions: [
      { id: '2_fetas', label: '2 fetas', sizeHint: '40 g', grams: 40, unitLabel: '2 fetas' },
      { id: '4_fetas', label: '4 fetas', sizeHint: '80 g', grams: 80, unitLabel: '4 fetas' },
      { id: 'porcion', label: 'Porción grande', sizeHint: '120 g', grams: 120, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['grisines_tostaditas', 'pan_choripan'],
    keywords: ['lomito', 'pastron', 'lomo ahumado', 'pechuga de pavo', 'fiambre magro'],
  },
  {
    id: 'leberwurst_pate',
    name: 'Leberwurst / Paté de hígado',
    emoji: '🥖',
    category: 'fiambres_picada',
    defaultMealSlots: ['merienda', 'cena', 'colacion'],
    per100g: { calories: 320, proteinG: 14.0, carbsG: 3.0, fatG: 28.0 },
    portions: [
      { id: 'untada', label: '1 cucharada / untada', sizeHint: '20 g', grams: 20, unitLabel: 'cucharada' },
      { id: 'picada', label: 'Porción picada', sizeHint: '45 g', grams: 45, unitLabel: 'porción' },
      { id: 'grande', label: 'Porción grande', sizeHint: '75 g', grams: 75, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['grisines_tostaditas', 'pan_choripan'],
    keywords: ['leber', 'pate', 'fiambre', 'embutido', 'picada'],
  },
  {
    id: 'queso_azul_roquefort',
    name: 'Queso Azul / Roquefort',
    emoji: '🧀',
    category: 'fiambres_picada',
    defaultMealSlots: ['almuerzo', 'merienda', 'cena', 'colacion'],
    per100g: { calories: 355, proteinG: 21.5, carbsG: 2.0, fatG: 29.0 },
    portions: [
      { id: 'chica', label: 'Porción chica', sizeHint: '30 g', grams: 30, unitLabel: 'porción chica' },
      { id: 'picada', label: 'Porción picada', sizeHint: '50 g', grams: 50, unitLabel: 'porción' },
      { id: 'cuna', label: 'Cuña grande', sizeHint: '80 g', grams: 80, unitLabel: 'cuña grande' },
    ],
    suggestedExtras: ['miel', 'almendras_extra', 'grisines_tostaditas'],
    keywords: ['roquefort', 'queso azul', 'gorgonzola', 'picada', 'queso'],
  },
  {
    id: 'queso_pategras_fontina',
    name: 'Queso Pategrás / Mar del Plata / Fontina',
    emoji: '🧀',
    category: 'fiambres_picada',
    defaultMealSlots: ['colacion', 'almuerzo', 'merienda', 'cena'],
    per100g: { calories: 360, proteinG: 25.0, carbsG: 1.5, fatG: 28.0 },
    portions: [
      { id: '3_dados', label: '3 dados chicos', sizeHint: '35 g', grams: 35, unitLabel: '3 dados' },
      { id: 'picada', label: 'Porción picada (5–6 dados)', sizeHint: '60 g', grams: 60, unitLabel: 'porción' },
      { id: 'grande', label: 'Porción grande', sizeHint: '100 g', grams: 100, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['aceitunas_extra', 'grisines_tostaditas', 'miel'],
    keywords: ['pategras', 'mar del plata', 'fontina', 'gruyere', 'holanda', 'picada', 'queso'],
  },
  {
    id: 'queso_sardo_reggianito',
    name: 'Queso Sardo / Reggianito / Parmesano (duro)',
    emoji: '🧀',
    category: 'fiambres_picada',
    defaultMealSlots: ['almuerzo', 'merienda', 'cena', 'colacion'],
    per100g: { calories: 395, proteinG: 34.0, carbsG: 1.5, fatG: 28.0 },
    portions: [
      { id: 'trozos', label: '3 trozos chicos', sizeHint: '30 g', grams: 30, unitLabel: '3 trozos' },
      { id: 'picada', label: 'Porción picada', sizeHint: '55 g', grams: 55, unitLabel: 'porción' },
      { id: 'grande', label: 'Porción grande', sizeHint: '90 g', grams: 90, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['aceitunas_extra', 'grisines_tostaditas', 'miel'],
    keywords: ['sardo', 'reggianito', 'parmesano', 'queso duro', 'picada'],
  },
  {
    id: 'queso_tybo_gouda',
    name: 'Queso Tybo / Dambo / Gouda / Barra',
    emoji: '🧀',
    category: 'fiambres_picada',
    defaultMealSlots: ['desayuno', 'colacion', 'almuerzo', 'merienda', 'cena'],
    per100g: { calories: 335, proteinG: 24.0, carbsG: 1.5, fatG: 26.0 },
    portions: [
      { id: '2_fetas', label: '2 fetas', sizeHint: '35 g', grams: 35, unitLabel: '2 fetas' },
      { id: 'picada', label: '4 fetas / dados de picada', sizeHint: '70 g', grams: 70, unitLabel: 'porción' },
      { id: 'grande', label: 'Porción grande', sizeHint: '100 g', grams: 100, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['aceitunas_extra', 'grisines_tostaditas'],
    keywords: ['tybo', 'dambo', 'gouda', 'queso de maquina', 'cheddar', 'tostado', 'picada'],
  },
  {
    id: 'queso_brie_camembert',
    name: 'Queso Brie / Camembert',
    emoji: '🧀',
    category: 'fiambres_picada',
    defaultMealSlots: ['merienda', 'cena', 'almuerzo'],
    per100g: { calories: 334, proteinG: 20.5, carbsG: 0.5, fatG: 27.5 },
    portions: [
      { id: 'chica', label: 'Porción chica', sizeHint: '35 g', grams: 35, unitLabel: 'porción chica' },
      { id: 'picada', label: 'Porción picada', sizeHint: '60 g', grams: 60, unitLabel: 'porción' },
      { id: 'grande', label: 'Media horma', sizeHint: '100 g', grams: 100, unitLabel: 'media horma' },
    ],
    suggestedExtras: ['miel', 'almendras_extra', 'grisines_tostaditas'],
    keywords: ['brie', 'camembert', 'queso blando', 'picada'],
  },
  {
    id: 'aceitunas_picada',
    name: 'Aceitunas verdes / negras',
    emoji: '🫒',
    category: 'fiambres_picada',
    defaultMealSlots: ['almuerzo', 'merienda', 'cena', 'colacion'],
    per100g: { calories: 145, proteinG: 1.0, carbsG: 4.0, fatG: 14.0 },
    portions: [
      { id: '5_u', label: '5 aceitunas', sizeHint: '25 g', grams: 25, unitLabel: '5 unidades' },
      { id: '10_u', label: '10 aceitunas', sizeHint: '50 g', grams: 50, unitLabel: '10 unidades' },
      { id: 'cazuela', label: 'Cazuela de picada', sizeHint: '80 g', grams: 80, unitLabel: 'cazuela' },
    ],
    keywords: ['olivas', 'picada'],
  },
  {
    id: 'mani_salado_picada',
    name: 'Maní salado / tostado de picada',
    emoji: '🥜',
    category: 'fiambres_picada',
    defaultMealSlots: ['merienda', 'cena', 'colacion'],
    per100g: { calories: 590, proteinG: 25.0, carbsG: 16.0, fatG: 50.0 },
    portions: [
      { id: 'punado', label: 'Puñado chico', sizeHint: '25 g', grams: 25, unitLabel: 'puñado' },
      { id: 'cazuela', label: 'Cazuela mediana', sizeHint: '50 g', grams: 50, unitLabel: 'cazuela' },
      { id: 'grande', label: 'Cazuela grande', sizeHint: '85 g', grams: 85, unitLabel: 'cazuela grande' },
    ],
    keywords: ['mani', 'cervecero', 'picada', 'snack'],
  },
  {
    id: 'snacks_salados_picada',
    name: 'Papas fritas de paquete / Palitos salados',
    emoji: '🍟',
    category: 'fiambres_picada',
    defaultMealSlots: ['merienda', 'cena', 'colacion'],
    per100g: { calories: 530, proteinG: 6.5, carbsG: 52.0, fatG: 33.0 },
    portions: [
      { id: 'punado', label: 'Puñado chico', sizeHint: '30 g', grams: 30, unitLabel: 'puñado' },
      { id: 'bowl', label: 'Bowl de picada', sizeHint: '60 g', grams: 60, unitLabel: 'bowl' },
      { id: 'bolsa', label: 'Bolsa mediana', sizeHint: '100 g', grams: 100, unitLabel: 'bolsa' },
    ],
    keywords: ['papas lays', 'palitos', 'chizitos', 'nachos', 'picada'],
  },

  // --- CARBOHIDRATOS Y GUARNICIONES ---
  {
    id: 'arroz_cocido',
    name: 'Arroz blanco / integral (cocido)',
    emoji: '🍚',
    category: 'carbohidratos',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 128, proteinG: 2.7, carbsG: 28.0, fatG: 0.4 },
    portions: [
      { id: 'guarnicion', label: 'Guarnición chica (½ taza)', sizeHint: '100 g', grams: 100, unitLabel: 'guarnición' },
      { id: 'taza', label: '1 taza cocida', sizeHint: '160 g', grams: 160, unitLabel: 'taza' },
      { id: 'plato', label: 'Plato abundante', sizeHint: '250 g', grams: 250, unitLabel: 'plato' },
    ],
    suggestedExtras: ['aceite_oliva', 'queso_rallado', 'manteca'],
    keywords: ['yamani', 'basmati', 'guarnicion'],
  },
  {
    id: 'fideos_cocidos',
    name: 'Fideos / Pasta cocida',
    emoji: '🍝',
    category: 'carbohidratos',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 157, proteinG: 5.8, carbsG: 30.9, fatG: 0.9 },
    portions: [
      { id: 'chico', label: 'Porción chica', sizeHint: '150 g', grams: 150, unitLabel: 'porción chica' },
      { id: 'plato', label: 'Plato estándar', sizeHint: '230 g', grams: 230, unitLabel: 'plato' },
      { id: 'deportista', label: 'Plato deportista', sizeHint: '320 g', grams: 320, unitLabel: 'plato grande' },
    ],
    suggestedExtras: ['salsa_tomate', 'queso_rallado', 'aceite_oliva', 'manteca', 'crema_leche'],
    keywords: ['tallarines', 'spaghetti', 'pastas'],
  },
  {
    id: 'papa_batata',
    name: 'Papa / Batata al horno o hervida',
    emoji: '🥔',
    category: 'carbohidratos',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 87, proteinG: 1.9, carbsG: 20.1, fatG: 0.1 },
    portions: [
      { id: 'chica', label: '1 unidad chica', sizeHint: '130 g', grams: 130, unitLabel: 'unidad chica' },
      { id: 'mediana', label: '1 unidad mediana', sizeHint: '200 g', grams: 200, unitLabel: 'unidad mediana' },
      { id: 'grande', label: 'Porción grande / puré', sizeHint: '300 g', grams: 300, unitLabel: 'porción grande' },
    ],
    suggestedExtras: ['aceite_oliva', 'manteca', 'queso_rallado'],
    keywords: ['camote', 'boniato', 'pure'],
  },
  {
    id: 'lentejas_legumbres',
    name: 'Lentejas / Garbanzos cocidos',
    emoji: '🫘',
    category: 'carbohidratos',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 116, proteinG: 9.0, carbsG: 20.1, fatG: 0.4 },
    portions: [
      { id: 'media_taza', label: 'Guarnición (½ taza)', sizeHint: '100 g', grams: 100, unitLabel: 'media taza' },
      { id: 'taza', label: '1 taza cocida', sizeHint: '190 g', grams: 190, unitLabel: 'taza' },
    ],
    suggestedExtras: ['aceite_oliva', 'salsa_tomate'],
    keywords: ['porotos', 'legumbre'],
  },

  // --- VERDURAS Y ENSALADAS ---
  {
    id: 'ensalada_mixta',
    name: 'Ensalada mixta (lechuga, tomate, zanahoria)',
    emoji: '🥗',
    category: 'verduras',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 22, proteinG: 1.1, carbsG: 4.2, fatG: 0.2 },
    portions: [
      { id: 'chica', label: 'Bowl chico', sizeHint: '150 g', grams: 150, unitLabel: 'bowl chico' },
      { id: 'mediana', label: 'Plato estándar', sizeHint: '250 g', grams: 250, unitLabel: 'plato' },
      { id: 'grande', label: 'Ensaladera grande', sizeHint: '380 g', grams: 380, unitLabel: 'ensaladera' },
    ],
    suggestedExtras: ['aceite_oliva', 'palta_extra', 'queso_rallado', 'mayonesa'],
    keywords: ['verdes', 'rucula', 'tomate', 'brocoli'],
  },
  {
    id: 'verduras_horno',
    name: 'Vegetales grillados / Brócoli al vapor',
    emoji: '🥦',
    category: 'verduras',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 38, proteinG: 2.6, carbsG: 6.8, fatG: 0.4 },
    portions: [
      { id: 'guarnicion', label: 'Guarnición', sizeHint: '150 g', grams: 150, unitLabel: 'guarnición' },
      { id: 'plato', label: 'Plato abundante', sizeHint: '260 g', grams: 260, unitLabel: 'plato' },
    ],
    suggestedExtras: ['aceite_oliva', 'queso_rallado'],
    keywords: ['calabaza', 'zapallito', 'berenjena'],
  },

  // --- GRASAS SALUDABLES Y SNACKS ---
  {
    id: 'frutos_secos',
    name: 'Almendras / Nueces / Mix frutos secos',
    emoji: '🥜',
    category: 'grasas_snacks',
    defaultMealSlots: ['colacion', 'desayuno', 'merienda'],
    per100g: { calories: 605, proteinG: 19.0, carbsG: 18.0, fatG: 53.0 },
    portions: [
      { id: 'chico', label: 'Puñado chico (10–12 u.)', sizeHint: '15 g', grams: 15, unitLabel: 'puñado chico' },
      { id: 'mediano', label: 'Puñado estándar', sizeHint: '30 g', grams: 30, unitLabel: 'puñado' },
      { id: 'grande', label: 'Porción grande', sizeHint: '50 g', grams: 50, unitLabel: 'porción grande' },
    ],
    keywords: ['mani', 'castanas', 'snack'],
  },
  {
    id: 'palta',
    name: 'Palta / Aguacate',
    emoji: '🥑',
    category: 'grasas_snacks',
    defaultMealSlots: ['desayuno', 'almuerzo', 'merienda', 'cena'],
    per100g: { calories: 160, proteinG: 2.0, carbsG: 8.5, fatG: 14.7 },
    portions: [
      { id: 'cuarto', label: '¼ de palta', sizeHint: '40 g', grams: 40, unitLabel: 'cuarto' },
      { id: 'media', label: '½ palta mediana', sizeHint: '80 g', grams: 80, unitLabel: 'media unidad' },
      { id: 'entera', label: '1 palta mediana entera', sizeHint: '160 g', grams: 160, unitLabel: 'unidad' },
    ],
    suggestedExtras: ['aceite_oliva'],
    keywords: ['aguacate', 'guacamole'],
  },
  {
    id: 'empanada',
    name: 'Empanada de carne / jamón y queso al horno',
    emoji: '🥟',
    category: 'grasas_snacks',
    defaultMealSlots: ['almuerzo', 'cena'],
    per100g: { calories: 270, proteinG: 11.0, carbsG: 28.0, fatG: 12.5 },
    portions: [
      { id: 'una', label: '1 empanada', sizeHint: '95 g', grams: 95, unitLabel: 'empanada' },
      { id: 'dos', label: '2 empanadas', sizeHint: '190 g', grams: 190, unitLabel: 'empanadas' },
      { id: 'tres', label: '3 empanadas', sizeHint: '285 g', grams: 285, unitLabel: 'empanadas' },
    ],
    keywords: ['tarta', 'pizza'],
  },
];

export interface ComposedFoodCalculation {
  displayName: string;
  grams: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  unitLabel: string;
}

/**
 * Calcula calorías, gramos y macros combinando un alimento base del catálogo,
 * la medida elegida, multiplicador de cantidad y los agregados (azúcar, leche, aceite, etc.).
 */
export function calculateComposedFood(params: {
  food: CatalogFoodItem;
  portion: FoodPortionOption;
  quantity: number;
  extrasQty: Record<string, number>;
}): ComposedFoodCalculation {
  const { food, portion, quantity, extrasQty } = params;
  const qty = Math.max(0.25, quantity || 1);
  const baseGrams = portion.grams * qty;
  const factor = baseGrams / 100;

  let grams = baseGrams;
  let calories = food.per100g.calories * factor;
  let proteinG = food.per100g.proteinG * factor;
  let carbsG = food.per100g.carbsG * factor;
  let fatG = food.per100g.fatG * factor;

  const activeExtrasText: string[] = [];

  for (const [extraId, count] of Object.entries(extrasQty)) {
    if (!count || count <= 0) continue;
    const extra = FOOD_EXTRAS[extraId];
    if (!extra) continue;
    grams += extra.gramsPerUnit * count;
    calories += extra.caloriesPerUnit * count;
    proteinG += extra.proteinPerUnit * count;
    carbsG += extra.carbsPerUnit * count;
    fatG += extra.fatPerUnit * count;
    activeExtrasText.push(
      count === 1
        ? extra.name.toLowerCase()
        : `${count}× ${extra.name.toLowerCase()}`
    );
  }

  const displayName =
    activeExtrasText.length > 0
      ? `${food.name} (${portion.label}) + ${activeExtrasText.join(', ')}`
      : `${food.name} (${portion.label})`;

  return {
    displayName,
    grams: Math.round(grams),
    calories: Math.round(calories),
    proteinG: Number(proteinG.toFixed(1)),
    carbsG: Number(carbsG.toFixed(1)),
    fatG: Number(fatG.toFixed(1)),
    unitLabel: portion.unitLabel,
  };
}
