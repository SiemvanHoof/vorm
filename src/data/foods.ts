/**
 * Voedingsmiddelen met waarden per 100 g (eetbaar deel, rauw/droog tenzij anders vermeld).
 * BRON: richtwaarden op basis van NEVO-online (RIVM). Nog te controleren tegen de officiële
 * NEVO-export (nevo-online.rivm.nl → Downloaden); vervang dan alleen de getallen in deze lijst.
 * Productnamen = gewone Jumbo-huismerkproducten.
 */

export type Afdeling =
  | 'Groente & fruit' | 'Vlees, kip & vis' | 'Zuivel & eieren' | 'Kaas & vleeswaren' | 'Brood & ontbijt'
  | 'Pasta, rijst & wereldkeuken' | 'Conserven & sauzen' | 'Diepvries' | 'Noten & snacks' | 'Olie & smaakmakers' | 'Vega & plantaardig'

export const AFDELING_ORDER: Afdeling[] = [
  'Groente & fruit', 'Vlees, kip & vis', 'Vega & plantaardig', 'Zuivel & eieren', 'Kaas & vleeswaren', 'Brood & ontbijt',
  'Pasta, rijst & wereldkeuken', 'Conserven & sauzen', 'Diepvries', 'Noten & snacks', 'Olie & smaakmakers',
]

export type Allergen = 'Pinda' | 'Noten' | 'Gluten' | 'Lactose' | 'Melk (koemelkeiwit)' | 'Ei' | 'Soja' | 'Vis' | 'Schaaldieren' | 'Sesam' | 'Selderij' | 'Mosterd'
/** Voor dieetfilters */
export type FoodTag = 'vlees' | 'varken' | 'vis' | 'zuivel' | 'ei'

export type SwapGroup =
  | 'groente' | 'fruit' | 'zuivel-eiwit' | 'wit-vlees' | 'rood-vlees' | 'vis' | 'vega-eiwit' | 'peulvrucht'
  | 'graan' | 'knol' | 'brood' | 'vet' | 'noten' | 'kaas' | 'beleg' | 'melk' | 'smaak' | 'ei'

export interface Food {
  id: string
  name: string
  jumbo: string
  afdeling: Afdeling
  kcal: number; p: number; c: number; f: number // per 100 g
  /** Stuk-eenheid, bijv. 1 snee = 35 g */
  unit?: { name: string; plural: string; g: number }
  /** Afronden op dit aantal gram (als er geen eenheid is) */
  step?: number
  allergens: Allergen[]
  tags: FoodTag[]
  group: SwapGroup
  /** Woorden waarop 'niet lusten' matcht */
  keywords: string[]
}

type R = [id: string, name: string, jumbo: string, afd: Afdeling, kcal: number, p: number, c: number, f: number, group: SwapGroup, allergens: Allergen[], tags: FoodTag[], keywords: string[], extra?: Partial<Food>]

const ROWS: R[] = [
  // Groente & fruit
  ['broccoli', 'broccoli', 'Jumbo Broccoli', 'Groente & fruit', 34, 3, 3, 0.4, 'groente', [], [], ['broccoli']],
  ['sperziebonen', 'sperziebonen', 'Jumbo Sperziebonen', 'Groente & fruit', 30, 2, 4, 0.2, 'groente', [], [], ['sperziebonen', 'boontjes']],
  ['spinazie', 'spinazie', 'Jumbo Spinazie', 'Groente & fruit', 23, 2.5, 1, 0.4, 'groente', [], [], ['spinazie']],
  ['paprika', 'paprika', 'Jumbo Paprika Rood', 'Groente & fruit', 28, 1, 5, 0.3, 'groente', [], [], ['paprika'], { unit: { name: 'paprika', plural: 'paprika\'s', g: 150 } }],
  ['ui', 'ui', 'Jumbo Uien', 'Groente & fruit', 30, 1, 6, 0.2, 'groente', [], [], ['ui', 'uien'], { unit: { name: 'ui', plural: 'uien', g: 80 } }],
  ['tomaat', 'tomaat', 'Jumbo Tomaten', 'Groente & fruit', 18, 0.8, 3, 0.2, 'groente', [], [], ['tomaat', 'tomaten']],
  ['komkommer', 'komkommer', 'Jumbo Komkommer', 'Groente & fruit', 12, 0.7, 1.8, 0.1, 'groente', [], [], ['komkommer']],
  ['champignons', 'champignons', 'Jumbo Champignons', 'Groente & fruit', 20, 2.5, 0.5, 0.3, 'groente', [], [], ['champignons', 'champignon', 'paddenstoelen']],
  ['courgette', 'courgette', 'Jumbo Courgette', 'Groente & fruit', 18, 1.3, 2.5, 0.3, 'groente', [], [], ['courgette']],
  ['bloemkool', 'bloemkool', 'Jumbo Bloemkool', 'Groente & fruit', 25, 2, 2.6, 0.3, 'groente', [], [], ['bloemkool']],
  ['sla', 'sla', 'Jumbo Sla Melange', 'Groente & fruit', 15, 1.5, 1.5, 0.3, 'groente', [], [], ['sla', 'rucola']],
  ['wortel', 'wortel', 'Jumbo Winterpeen', 'Groente & fruit', 33, 0.6, 6.5, 0.2, 'groente', [], [], ['wortel', 'wortels', 'peen']],
  ['wokgroente', 'wokgroente', 'Jumbo Wokgroente Oosters', 'Groente & fruit', 30, 1.5, 4, 0.3, 'groente', [], [], ['wokgroente']],
  ['banaan', 'banaan', 'Jumbo Bananen', 'Groente & fruit', 95, 1.2, 21, 0.3, 'fruit', [], [], ['banaan', 'bananen'], { unit: { name: 'banaan', plural: 'bananen', g: 115 } }],
  ['appel', 'appel', 'Jumbo Elstar Appels', 'Groente & fruit', 54, 0.3, 12, 0.1, 'fruit', [], [], ['appel', 'appels'], { unit: { name: 'appel', plural: 'appels', g: 150 } }],
  ['zoete-aardappel', 'zoete aardappel', 'Jumbo Zoete Aardappel', 'Groente & fruit', 86, 1.6, 18, 0.1, 'knol', [], [], ['zoete aardappel']],
  ['aardappelen', 'aardappelen', 'Jumbo Kruimige Aardappelen', 'Groente & fruit', 85, 2, 17.5, 0.1, 'knol', [], [], ['aardappel', 'aardappelen']],
  ['avocado', 'avocado', 'Jumbo Avocado Eetrijp', 'Groente & fruit', 160, 2, 2, 15, 'vet', [], [], ['avocado'], { unit: { name: 'halve avocado', plural: 'halve avocado\'s', g: 70 } }],
  // Vlees, kip & vis
  ['kipfilet', 'kipfilet', 'Jumbo Kipfilet', 'Vlees, kip & vis', 108, 23.5, 0, 1.5, 'wit-vlees', [], ['vlees'], ['kip', 'kipfilet']],
  ['kipdij', 'kipdijfilet', 'Jumbo Kipdijfilet', 'Vlees, kip & vis', 165, 19, 0, 10, 'wit-vlees', [], ['vlees'], ['kip', 'kipdij']],
  ['kalkoen', 'kalkoenfilet', 'Jumbo Kalkoenfilet', 'Vlees, kip & vis', 105, 23, 0, 1.2, 'wit-vlees', [], ['vlees'], ['kalkoen']],
  ['gehakt', 'mager rundergehakt', 'Jumbo Rundergehakt Mager', 'Vlees, kip & vis', 164, 20, 0, 9, 'rood-vlees', [], ['vlees'], ['gehakt', 'rundergehakt', 'rundvlees']],
  ['biefreepjes', 'biefreepjes', 'Jumbo Biefreepjes', 'Vlees, kip & vis', 120, 22, 0, 3.5, 'rood-vlees', [], ['vlees'], ['biefstuk', 'rundvlees', 'biefreepjes']],
  ['varkenshaas', 'varkenshaas', 'Jumbo Varkenshaas', 'Vlees, kip & vis', 110, 22, 0, 2.5, 'rood-vlees', [], ['vlees', 'varken'], ['varken', 'varkenshaas', 'varkensvlees']],
  ['zalm', 'zalmfilet', 'Jumbo Zalmfilet', 'Vlees, kip & vis', 195, 20, 0, 12.6, 'vis', ['Vis'], ['vis'], ['zalm', 'vis']],
  ['kabeljauw', 'kabeljauwfilet', 'Jumbo Kabeljauwfilet', 'Vlees, kip & vis', 80, 18, 0, 0.7, 'vis', ['Vis'], ['vis'], ['kabeljauw', 'witvis', 'vis']],
  // Vega
  ['tofu', 'tofu', 'Jumbo Tofu Naturel', 'Vega & plantaardig', 125, 12.5, 1.5, 7.5, 'vega-eiwit', ['Soja'], [], ['tofu']],
  ['tempeh', 'tempeh', 'Jumbo Tempeh', 'Vega & plantaardig', 190, 19, 8, 10, 'vega-eiwit', ['Soja'], [], ['tempeh']],
  ['vegagehakt', 'vegetarisch gehakt', 'Jumbo Vega Gehakt', 'Vega & plantaardig', 175, 18, 5, 9, 'vega-eiwit', ['Soja'], [], ['vegagehakt', 'vleesvervanger']],
  ['sojayoghurt', 'sojayoghurt naturel', 'Jumbo Plantaardige Variatie op Yoghurt Naturel', 'Vega & plantaardig', 50, 4, 2, 2.3, 'zuivel-eiwit', ['Soja'], [], ['sojayoghurt', 'soja yoghurt']],
  ['sojadrink', 'sojadrink ongezoet', 'Jumbo Sojadrink Ongezoet', 'Vega & plantaardig', 33, 3.3, 0.2, 1.8, 'melk', ['Soja'], [], ['sojamelk', 'sojadrink']],
  // Zuivel & eieren
  ['kwark', 'magere kwark', 'Jumbo Magere Kwark Naturel', 'Zuivel & eieren', 57, 8.8, 3.6, 0.2, 'zuivel-eiwit', ['Lactose', 'Melk (koemelkeiwit)'], ['zuivel'], ['kwark']],
  ['skyr', 'skyr naturel', 'Jumbo Skyr Naturel', 'Zuivel & eieren', 63, 11, 4, 0.2, 'zuivel-eiwit', ['Lactose', 'Melk (koemelkeiwit)'], ['zuivel'], ['skyr']],
  ['yoghurt', 'magere yoghurt', 'Jumbo Magere Yoghurt', 'Zuivel & eieren', 37, 4.2, 4.4, 0.1, 'zuivel-eiwit', ['Lactose', 'Melk (koemelkeiwit)'], ['zuivel'], ['yoghurt']],
  ['huttenkase', 'hüttenkäse', 'Jumbo Hüttenkäse Naturel', 'Zuivel & eieren', 98, 11.5, 3, 4.5, 'zuivel-eiwit', ['Lactose', 'Melk (koemelkeiwit)'], ['zuivel'], ['huttenkase', 'hüttenkäse', 'cottage cheese']],
  ['melk', 'halfvolle melk', 'Jumbo Halfvolle Melk', 'Zuivel & eieren', 46, 3.5, 4.8, 1.5, 'melk', ['Lactose', 'Melk (koemelkeiwit)'], ['zuivel'], ['melk']],
  ['ei', 'ei', 'Jumbo Scharreleieren M', 'Zuivel & eieren', 135, 12.5, 0.5, 9.5, 'ei', ['Ei'], ['ei'], ['ei', 'eieren'], { unit: { name: 'ei', plural: 'eieren', g: 55 } }],
  ['mozzarella', 'mozzarella light', 'Jumbo Mozzarella Light', 'Zuivel & eieren', 160, 18, 1, 9, 'kaas', ['Lactose', 'Melk (koemelkeiwit)'], ['zuivel'], ['mozzarella', 'kaas']],
  // Kaas & vleeswaren
  ['kaas', '30+ kaas', 'Jumbo Goudse 30+ Kaas Plakken', 'Kaas & vleeswaren', 291, 31, 0, 18, 'kaas', ['Melk (koemelkeiwit)'], ['zuivel'], ['kaas'], { unit: { name: 'plak', plural: 'plakken', g: 20 } }],
  ['kipbeleg', 'kipfilet (beleg)', 'Jumbo Kipfilet Gerookt Plakken', 'Kaas & vleeswaren', 105, 21, 1, 1.7, 'beleg', [], ['vlees'], ['kip', 'kipfilet', 'vleeswaren'], { unit: { name: 'plakje', plural: 'plakjes', g: 15 } }],
  ['hummus', 'hummus', 'Jumbo Hummus Naturel', 'Kaas & vleeswaren', 290, 7.5, 12, 23, 'beleg', ['Sesam'], [], ['hummus', 'kikkererwten']],
  // Brood & ontbijt
  ['brood', 'volkorenbrood', 'Jumbo Volkoren Tarwebrood', 'Brood & ontbijt', 226, 9.5, 38, 2.6, 'brood', ['Gluten'], [], ['brood', 'volkorenbrood'], { unit: { name: 'snee', plural: 'sneetjes', g: 35 } }],
  ['wrap', 'volkoren wrap', 'Jumbo Volkoren Wraps', 'Brood & ontbijt', 300, 9, 47, 7, 'brood', ['Gluten'], [], ['wrap', 'wraps'], { unit: { name: 'wrap', plural: 'wraps', g: 62 } }],
  ['pita', 'volkoren pitabroodje', 'Jumbo Volkoren Pitabroodjes', 'Brood & ontbijt', 250, 9, 47, 1.5, 'brood', ['Gluten'], [], ['pita'], { unit: { name: 'pitabroodje', plural: 'pitabroodjes', g: 70 } }],
  ['havermout', 'havermout', 'Jumbo Havermout', 'Brood & ontbijt', 370, 13.5, 58.7, 7, 'graan', ['Gluten'], [], ['havermout', 'haver']],
  ['muesli', 'muesli zonder toegevoegd suiker', 'Jumbo Muesli Naturel', 'Brood & ontbijt', 360, 10, 60, 7, 'graan', ['Gluten', 'Noten'], [], ['muesli']],
  ['rijstwafel', 'rijstwafel', 'Jumbo Rijstwafels Naturel', 'Brood & ontbijt', 380, 8, 80, 3, 'brood', [], [], ['rijstwafel', 'rijstwafels'], { unit: { name: 'rijstwafel', plural: 'rijstwafels', g: 7.5 } }],
  ['pindakaas', 'pindakaas', 'Jumbo Pindakaas 100% Pinda', 'Brood & ontbijt', 620, 25, 12, 50, 'vet', ['Pinda'], [], ['pindakaas', 'pinda'], { step: 5 }],
  ['honing', 'honing', 'Jumbo Honing', 'Brood & ontbijt', 330, 0.4, 81, 0, 'smaak', [], [], ['honing'], { step: 5 }],
  // Pasta, rijst & wereldkeuken
  ['rijst', 'zilvervliesrijst', 'Jumbo Zilvervliesrijst', 'Pasta, rijst & wereldkeuken', 357, 7.5, 74, 2.7, 'graan', [], [], ['rijst', 'zilvervliesrijst']],
  ['pasta', 'volkorenpasta', 'Jumbo Volkoren Penne', 'Pasta, rijst & wereldkeuken', 350, 13, 64, 2.2, 'graan', ['Gluten'], [], ['pasta', 'volkorenpasta', 'penne']],
  ['couscous', 'volkoren couscous', 'Jumbo Volkoren Couscous', 'Pasta, rijst & wereldkeuken', 355, 12, 66, 2, 'graan', ['Gluten'], [], ['couscous']],
  ['sojasaus', 'sojasaus', 'Jumbo Sojasaus', 'Pasta, rijst & wereldkeuken', 60, 8, 6, 0, 'smaak', ['Soja', 'Gluten'], [], ['sojasaus', 'soja']],
  // Conserven & sauzen
  ['tonijn', 'tonijn in water', 'Jumbo Tonijnstukken in Water', 'Conserven & sauzen', 110, 25.5, 0, 0.9, 'vis', ['Vis'], ['vis'], ['tonijn', 'vis'], { unit: { name: 'blikje', plural: 'blikjes', g: 112 } }],
  ['kikkererwten', 'kikkererwten', 'Jumbo Kikkererwten', 'Conserven & sauzen', 122, 7.2, 15.8, 2.4, 'peulvrucht', [], [], ['kikkererwten']],
  ['kidneybonen', 'kidneybonen', 'Jumbo Kidneybonen', 'Conserven & sauzen', 96, 7, 12, 0.5, 'peulvrucht', [], [], ['bonen', 'kidneybonen']],
  ['linzen', 'linzen', 'Jumbo Linzen', 'Conserven & sauzen', 90, 7, 12, 0.4, 'peulvrucht', [], [], ['linzen']],
  ['passata', 'tomatenpassata', 'Jumbo Passata', 'Conserven & sauzen', 35, 1.4, 6, 0.2, 'groente', [], [], ['tomaat', 'tomatensaus', 'passata']],
  // Diepvries
  ['bessen', 'blauwe bessen', 'Jumbo Blauwe Bessen (diepvries)', 'Diepvries', 50, 0.7, 10, 0.3, 'fruit', [], [], ['bessen', 'blauwe bessen']],
  ['erwten', 'doperwten', 'Jumbo Doperwten (diepvries)', 'Diepvries', 75, 5.5, 9, 0.4, 'groente', [], [], ['erwten', 'doperwten']],
  // Noten & snacks
  ['noten', 'ongezouten notenmix', 'Jumbo Notenmix Ongezouten', 'Noten & snacks', 620, 20, 9, 54, 'noten', ['Noten'], [], ['noten', 'nootjes', 'walnoten', 'amandelen'], { step: 5 }],
  // Olie & smaakmakers
  ['olie', 'olijfolie', 'Jumbo Olijfolie', 'Olie & smaakmakers', 899, 0, 0, 100, 'vet', [], [], ['olijfolie', 'olie'], { step: 5 }],
]

export const FOODS: Food[] = ROWS.map(([id, name, jumbo, afdeling, kcal, p, c, f, group, allergens, tags, keywords, extra]) => ({
  id, name, jumbo, afdeling, kcal, p, c, f, group, allergens, tags, keywords, step: 5, ...extra,
}))

export const FOOD: Record<string, Food> = Object.fromEntries(FOODS.map((f) => [f.id, f]))
