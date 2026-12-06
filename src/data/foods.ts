/**
 * Voedingsmiddelen met waarden per 100 g (eetbaar deel, rauw/droog tenzij anders vermeld).
 * BRON: richtwaarden op basis van NEVO-online (RIVM). Nog te controleren tegen de officiële
 * NEVO-export (nevo-online.rivm.nl → Downloaden); vervang dan alleen de getallen in deze lijst.
 * Productnamen = gewone Jumbo-huismerkproducten.
 */

export type Afdeling =
  | 'Groente & fruit' | 'Vlees, kip & vis' | 'Zuivel & eieren' | 'Kaas & vleeswaren' | 'Brood & ontbijt'
  | 'Pasta, rijst & wereldkeuken' | 'Conserven & sauzen' | 'Diepvries' | 'Noten & snacks' | 'Olie & smaakmakers' | 'Vega & plantaardig' | 'Kruiden & specerijen' | 'Upfront (AH of upfront.nl)'

export const AFDELING_ORDER: Afdeling[] = [
  'Groente & fruit', 'Vlees, kip & vis', 'Vega & plantaardig', 'Zuivel & eieren', 'Kaas & vleeswaren', 'Brood & ontbijt',
  'Pasta, rijst & wereldkeuken', 'Conserven & sauzen', 'Diepvries', 'Noten & snacks', 'Olie & smaakmakers', 'Kruiden & specerijen', 'Upfront (AH of upfront.nl)',
]

export type Allergen = 'Pinda' | 'Noten' | 'Gluten' | 'Lactose' | 'Melk (koemelkeiwit)' | 'Ei' | 'Soja' | 'Vis' | 'Schaaldieren' | 'Sesam' | 'Selderij' | 'Mosterd'
/** Voor dieetfilters */
export type FoodTag = 'vlees' | 'varken' | 'vis' | 'zuivel' | 'ei'

export type SwapGroup =
  | 'groente' | 'fruit' | 'zuivel-eiwit' | 'wit-vlees' | 'rood-vlees' | 'vis' | 'vega-eiwit' | 'peulvrucht'
  | 'graan' | 'knol' | 'brood' | 'vet' | 'noten' | 'kaas' | 'beleg' | 'melk' | 'smaak' | 'ei' | 'kruid' | 'vers-kruid' | 'upfront'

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
  /** Staat meestal in de voorraadkast (niet elke week kopen) */
  pantry?: boolean
  /** Weergave in recepten, bijv. 1 tl = 2,5 g */
  measure?: { name: string; plural: string; g: number }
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
  ['prei', 'prei', 'Jumbo Prei', 'Groente & fruit', 30, 1.6, 4.5, 0.3, 'groente', [], [], ['prei']],
  ['boerenkool', 'boerenkool', 'Jumbo Boerenkool Gesneden', 'Groente & fruit', 40, 3, 3, 0.8, 'groente', [], [], ['boerenkool']],
  ['andijvie', 'andijvie', 'Jumbo Andijvie Gesneden', 'Groente & fruit', 15, 1.2, 1.5, 0.2, 'groente', [], [], ['andijvie']],
  ['zuurkool', 'zuurkool', 'Jumbo Zuurkool Naturel', 'Groente & fruit', 20, 1.2, 2, 0.2, 'groente', [], [], ['zuurkool']],
  ['spitskool', 'spitskool', 'Jumbo Spitskool', 'Groente & fruit', 25, 1.3, 4, 0.2, 'groente', [], [], ['spitskool', 'kool']],
  ['rodekool', 'rode kool', 'Jumbo Rode Kool Gesneden', 'Groente & fruit', 28, 1.3, 5, 0.2, 'groente', [], [], ['rode kool', 'kool']],
  ['rodebiet', 'rode bieten (gekookt)', 'Jumbo Rode Bieten Gekookt', 'Groente & fruit', 40, 1.5, 7.5, 0.1, 'groente', [], [], ['rode biet', 'bieten', 'rode bieten']],
  ['aubergine', 'aubergine', 'Jumbo Aubergine', 'Groente & fruit', 20, 1, 3, 0.2, 'groente', [], [], ['aubergine']],
  ['pompoen', 'pompoen', 'Jumbo Pompoenblokjes', 'Groente & fruit', 30, 1, 6, 0.1, 'groente', [], [], ['pompoen']],
  ['sugarsnaps', 'sugarsnaps', 'Jumbo Sugarsnaps', 'Groente & fruit', 40, 3, 5, 0.2, 'groente', [], [], ['sugarsnaps', 'peultjes']],
  ['aardbeien', 'aardbeien', 'Jumbo Aardbeien', 'Groente & fruit', 33, 0.7, 6, 0.3, 'fruit', [], [], ['aardbeien', 'aardbei']],
  ['mango', 'mango', 'Jumbo Mango Eetrijp', 'Groente & fruit', 65, 0.6, 14, 0.3, 'fruit', [], [], ['mango']],
  ['ananas', 'ananas', 'Jumbo Ananas Stukjes', 'Groente & fruit', 52, 0.5, 11, 0.2, 'fruit', [], [], ['ananas']],
  ['peer', 'peer', 'Jumbo Conference Peren', 'Groente & fruit', 55, 0.4, 12, 0.1, 'fruit', [], [], ['peer', 'peren'], { unit: { name: 'peer', plural: 'peren', g: 170 } }],
  ['kiwi', 'kiwi', 'Jumbo Kiwi', 'Groente & fruit', 55, 1, 10, 0.5, 'fruit', [], [], ['kiwi'], { unit: { name: 'kiwi', plural: "kiwi's", g: 75 } }],
  ['sinaasappel', 'sinaasappel', 'Jumbo Handsinaasappels', 'Groente & fruit', 45, 1, 9, 0.2, 'fruit', [], [], ['sinaasappel'], { unit: { name: 'sinaasappel', plural: 'sinaasappels', g: 160 } }],
  // Verse kruiden en smaakmakers
  ['knoflook', 'knoflook', 'Jumbo Knoflook', 'Groente & fruit', 150, 6, 30, 0.5, 'smaak', [], [], ['knoflook'], { unit: { name: 'teentje', plural: 'teentjes', g: 5 } }],
  ['gember', 'verse gember', 'Jumbo Gemberwortel', 'Groente & fruit', 80, 1.8, 18, 0.8, 'smaak', [], [], ['gember'], { unit: { name: 'stukje', plural: 'stukjes', g: 10 } }],
  ['citroen', 'citroen', 'Jumbo Citroenen', 'Groente & fruit', 30, 1, 3, 0.3, 'smaak', [], [], ['citroen'], { unit: { name: 'halve citroen', plural: 'halve citroenen', g: 50 } }],
  ['peterselie', 'verse peterselie', 'Jumbo Peterselie', 'Groente & fruit', 36, 3, 6, 0.8, 'vers-kruid', [], [], ['peterselie'], { step: 5, measure: { name: 'el', plural: 'el', g: 3 } }],
  ['basilicum', 'verse basilicum', 'Jumbo Basilicum', 'Groente & fruit', 25, 3, 2, 0.6, 'vers-kruid', [], [], ['basilicum'], { step: 5, measure: { name: 'el', plural: 'el', g: 3 } }],
  ['bieslook', 'verse bieslook', 'Jumbo Bieslook', 'Groente & fruit', 30, 3, 2, 0.7, 'vers-kruid', [], [], ['bieslook'], { step: 5, measure: { name: 'el', plural: 'el', g: 3 } }],
  ['munt', 'verse munt', 'Jumbo Munt', 'Groente & fruit', 45, 3.5, 5, 0.7, 'vers-kruid', [], [], ['munt'], { step: 5, measure: { name: 'el', plural: 'el', g: 3 } }],
  ['koriander', 'verse koriander', 'Jumbo Koriander', 'Groente & fruit', 25, 2, 4, 0.5, 'vers-kruid', [], [], ['koriander'], { step: 5, measure: { name: 'el', plural: 'el', g: 3 } }],
  // Vlees, kip & vis
  ['kipfilet', 'kipfilet', 'Jumbo Kipfilet', 'Vlees, kip & vis', 108, 23.5, 0, 1.5, 'wit-vlees', [], ['vlees'], ['kip', 'kipfilet']],
  ['kipdij', 'kipdijfilet', 'Jumbo Kipdijfilet', 'Vlees, kip & vis', 165, 19, 0, 10, 'wit-vlees', [], ['vlees'], ['kip', 'kipdij']],
  ['kalkoen', 'kalkoenfilet', 'Jumbo Kalkoenfilet', 'Vlees, kip & vis', 105, 23, 0, 1.2, 'wit-vlees', [], ['vlees'], ['kalkoen']],
  ['gehakt', 'mager rundergehakt', 'Jumbo Rundergehakt Mager', 'Vlees, kip & vis', 164, 20, 0, 9, 'rood-vlees', [], ['vlees'], ['gehakt', 'rundergehakt', 'rundvlees']],
  ['biefreepjes', 'biefreepjes', 'Jumbo Biefreepjes', 'Vlees, kip & vis', 120, 22, 0, 3.5, 'rood-vlees', [], ['vlees'], ['biefstuk', 'rundvlees', 'biefreepjes']],
  ['varkenshaas', 'varkenshaas', 'Jumbo Varkenshaas', 'Vlees, kip & vis', 110, 22, 0, 2.5, 'rood-vlees', [], ['vlees', 'varken'], ['varken', 'varkenshaas', 'varkensvlees']],
  ['zalm', 'zalmfilet', 'Jumbo Zalmfilet', 'Vlees, kip & vis', 195, 20, 0, 12.6, 'vis', ['Vis'], ['vis'], ['zalm', 'vis']],
  ['kabeljauw', 'kabeljauwfilet', 'Jumbo Kabeljauwfilet', 'Vlees, kip & vis', 80, 18, 0, 0.7, 'vis', ['Vis'], ['vis'], ['kabeljauw', 'witvis', 'vis']],
  ['kipgehakt', 'kipgehakt', 'Jumbo Kipgehakt', 'Vlees, kip & vis', 140, 19, 0, 7, 'wit-vlees', [], ['vlees'], ['kip', 'kipgehakt', 'gehakt']],
  ['kipshoarma', 'kipshoarma', 'Jumbo Kipshoarma', 'Vlees, kip & vis', 140, 20, 1, 6, 'wit-vlees', [], ['vlees'], ['kip', 'shoarma']],
  ['tartaar', 'rundertartaar', 'Jumbo Rundertartaar', 'Vlees, kip & vis', 120, 21, 0, 4, 'rood-vlees', [], ['vlees'], ['rundvlees', 'tartaar', 'biefstuk']],
  ['garnalen', 'garnalen', 'Jumbo Garnalen Gepeld', 'Vlees, kip & vis', 86, 18, 0, 1.2, 'vis', ['Schaaldieren'], ['vis'], ['garnalen', 'vis']],
  ['makreel', 'gerookte makreel', 'Jumbo Gerookte Makreelfilet', 'Vlees, kip & vis', 260, 18, 0, 21, 'vis', ['Vis'], ['vis'], ['makreel', 'vis']],
  ['pangasius', 'witvisfilet', 'Jumbo Pangasiusfilet', 'Vlees, kip & vis', 75, 16, 0, 1.2, 'vis', ['Vis'], ['vis'], ['witvis', 'pangasius', 'vis']],
  // Vega
  ['tofu', 'tofu', 'Jumbo Tofu Naturel', 'Vega & plantaardig', 125, 12.5, 1.5, 7.5, 'vega-eiwit', ['Soja'], [], ['tofu']],
  ['tempeh', 'tempeh', 'Jumbo Tempeh', 'Vega & plantaardig', 190, 19, 8, 10, 'vega-eiwit', ['Soja'], [], ['tempeh']],
  ['vegagehakt', 'vegetarisch gehakt', 'Jumbo Vega Gehakt', 'Vega & plantaardig', 175, 18, 5, 9, 'vega-eiwit', ['Soja'], [], ['vegagehakt', 'vleesvervanger']],
  ['sojayoghurt', 'sojayoghurt naturel', 'Jumbo Plantaardige Variatie op Yoghurt Naturel', 'Vega & plantaardig', 50, 4, 2, 2.3, 'zuivel-eiwit', ['Soja'], [], ['sojayoghurt', 'soja yoghurt']],
  ['sojadrink', 'sojadrink ongezoet', 'Jumbo Sojadrink Ongezoet', 'Vega & plantaardig', 33, 3.3, 0.2, 1.8, 'melk', ['Soja'], [], ['sojamelk', 'sojadrink']],
  ['falafel', 'falafel', 'Jumbo Falafel', 'Vega & plantaardig', 230, 7, 22, 12, 'vega-eiwit', ['Gluten', 'Sesam'], [], ['falafel', 'kikkererwten']],
  ['vegakip', 'vega kipstukjes', 'Jumbo Vega Kipstukjes', 'Vega & plantaardig', 170, 19, 4, 8, 'vega-eiwit', ['Soja'], [], ['vleesvervanger', 'vegakip']],
  ['edamame', 'edamame (gepeld)', 'Jumbo Edamame Bonen (diepvries)', 'Diepvries', 125, 11, 7, 5, 'peulvrucht', ['Soja'], [], ['edamame', 'sojabonen']],
  // Zuivel & eieren
  ['kwark', 'magere kwark', 'Jumbo Magere Kwark Naturel', 'Zuivel & eieren', 57, 8.8, 3.6, 0.2, 'zuivel-eiwit', ['Lactose', 'Melk (koemelkeiwit)'], ['zuivel'], ['kwark']],
  ['skyr', 'skyr naturel', 'Jumbo Skyr Naturel', 'Zuivel & eieren', 63, 11, 4, 0.2, 'zuivel-eiwit', ['Lactose', 'Melk (koemelkeiwit)'], ['zuivel'], ['skyr']],
  ['yoghurt', 'magere yoghurt', 'Jumbo Magere Yoghurt', 'Zuivel & eieren', 37, 4.2, 4.4, 0.1, 'zuivel-eiwit', ['Lactose', 'Melk (koemelkeiwit)'], ['zuivel'], ['yoghurt']],
  ['huttenkase', 'hüttenkäse', 'Jumbo Hüttenkäse Naturel', 'Zuivel & eieren', 98, 11.5, 3, 4.5, 'zuivel-eiwit', ['Lactose', 'Melk (koemelkeiwit)'], ['zuivel'], ['huttenkase', 'hüttenkäse', 'cottage cheese']],
  ['melk', 'halfvolle melk', 'Jumbo Halfvolle Melk', 'Zuivel & eieren', 46, 3.5, 4.8, 1.5, 'melk', ['Lactose', 'Melk (koemelkeiwit)'], ['zuivel'], ['melk']],
  ['ei', 'ei', 'Jumbo Scharreleieren M', 'Zuivel & eieren', 135, 12.5, 0.5, 9.5, 'ei', ['Ei'], ['ei'], ['ei', 'eieren'], { unit: { name: 'ei', plural: 'eieren', g: 55 } }],
  ['mozzarella', 'mozzarella light', 'Jumbo Mozzarella Light', 'Zuivel & eieren', 160, 18, 1, 9, 'kaas', ['Lactose', 'Melk (koemelkeiwit)'], ['zuivel'], ['mozzarella', 'kaas']],
  ['griekse-yoghurt', 'Griekse yoghurt 0%', 'Jumbo Griekse Yoghurt 0% Vet', 'Zuivel & eieren', 55, 10, 3.5, 0.2, 'zuivel-eiwit', ['Lactose', 'Melk (koemelkeiwit)'], ['zuivel'], ['griekse yoghurt', 'yoghurt']],
  ['feta', 'feta light', 'Jumbo Feta Light', 'Zuivel & eieren', 200, 18, 1, 14, 'kaas', ['Lactose', 'Melk (koemelkeiwit)'], ['zuivel'], ['feta', 'kaas']],
  ['geraspte-kaas', 'geraspte 30+ kaas', 'Jumbo Geraspte Kaas 30+', 'Zuivel & eieren', 300, 31, 0, 19, 'kaas', ['Melk (koemelkeiwit)'], ['zuivel'], ['kaas', 'geraspte kaas'], { step: 5 }],
  ['halloumi', 'halloumi', 'Jumbo Halloumi', 'Zuivel & eieren', 320, 21, 2, 26, 'kaas', ['Melk (koemelkeiwit)'], ['zuivel'], ['halloumi', 'kaas']],
  // Kaas & vleeswaren
  ['kaas', '30+ kaas', 'Jumbo Goudse 30+ Kaas Plakken', 'Kaas & vleeswaren', 291, 31, 0, 18, 'kaas', ['Melk (koemelkeiwit)'], ['zuivel'], ['kaas'], { unit: { name: 'plak', plural: 'plakken', g: 20 } }],
  ['kipbeleg', 'kipfilet (beleg)', 'Jumbo Kipfilet Gerookt Plakken', 'Kaas & vleeswaren', 105, 21, 1, 1.7, 'beleg', [], ['vlees'], ['kip', 'kipfilet', 'vleeswaren'], { unit: { name: 'plakje', plural: 'plakjes', g: 15 } }],
  ['hummus', 'hummus', 'Jumbo Hummus Naturel', 'Kaas & vleeswaren', 290, 7.5, 12, 23, 'beleg', ['Sesam'], [], ['hummus', 'kikkererwten']],
  ['ham', 'magere ham', 'Jumbo Achterham Plakken', 'Kaas & vleeswaren', 110, 18, 1, 3.5, 'beleg', [], ['vlees', 'varken'], ['ham', 'varkensvlees', 'vleeswaren'], { unit: { name: 'plakje', plural: 'plakjes', g: 15 } }],
  ['rosbief', 'rosbief', 'Jumbo Rosbief Plakken', 'Kaas & vleeswaren', 120, 22, 0.5, 3.5, 'beleg', [], ['vlees'], ['rosbief', 'rundvlees', 'vleeswaren'], { unit: { name: 'plakje', plural: 'plakjes', g: 15 } }],
  ['gerookte-zalm', 'gerookte zalm', 'Jumbo Gerookte Zalm', 'Kaas & vleeswaren', 180, 21, 0, 10.5, 'vis', ['Vis'], ['vis'], ['zalm', 'vis']],
  // Brood & ontbijt
  ['brood', 'volkorenbrood', 'Jumbo Volkoren Tarwebrood', 'Brood & ontbijt', 226, 9.5, 38, 2.6, 'brood', ['Gluten'], [], ['brood', 'volkorenbrood'], { unit: { name: 'snee', plural: 'sneetjes', g: 35 } }],
  ['wrap', 'volkoren wrap', 'Jumbo Volkoren Wraps', 'Brood & ontbijt', 300, 9, 47, 7, 'brood', ['Gluten'], [], ['wrap', 'wraps'], { unit: { name: 'wrap', plural: 'wraps', g: 62 } }],
  ['pita', 'volkoren pitabroodje', 'Jumbo Volkoren Pitabroodjes', 'Brood & ontbijt', 250, 9, 47, 1.5, 'brood', ['Gluten'], [], ['pita'], { unit: { name: 'pitabroodje', plural: 'pitabroodjes', g: 70 } }],
  ['havermout', 'havermout', 'Jumbo Havermout', 'Brood & ontbijt', 370, 13.5, 58.7, 7, 'graan', ['Gluten'], [], ['havermout', 'haver']],
  ['muesli', 'muesli zonder toegevoegd suiker', 'Jumbo Muesli Naturel', 'Brood & ontbijt', 360, 10, 60, 7, 'graan', ['Gluten', 'Noten'], [], ['muesli']],
  ['rijstwafel', 'rijstwafel', 'Jumbo Rijstwafels Naturel', 'Brood & ontbijt', 380, 8, 80, 3, 'brood', [], [], ['rijstwafel', 'rijstwafels'], { unit: { name: 'rijstwafel', plural: 'rijstwafels', g: 7.5 } }],
  ['pindakaas', 'pindakaas', 'Jumbo Pindakaas 100% Pinda', 'Brood & ontbijt', 620, 25, 12, 50, 'vet', ['Pinda'], [], ['pindakaas', 'pinda'], { step: 5 }],
  ['honing', 'honing', 'Jumbo Honing', 'Brood & ontbijt', 330, 0.4, 81, 0, 'smaak', [], [], ['honing'], { step: 5 }],
  ['krentenbol', 'volkoren krentenbol', 'Jumbo Volkoren Krentenbollen', 'Brood & ontbijt', 270, 8, 50, 4, 'brood', ['Gluten'], [], ['krentenbol', 'krentenbollen'], { unit: { name: 'krentenbol', plural: 'krentenbollen', g: 60 } }],
  ['bagel', 'volkoren bagel', 'Jumbo Volkoren Bagels', 'Brood & ontbijt', 250, 10, 48, 1.5, 'brood', ['Gluten'], [], ['bagel'], { unit: { name: 'bagel', plural: 'bagels', g: 85 } }],
  ['knackebrod', 'volkoren knäckebröd', 'Jumbo Volkoren Knäckebröd', 'Brood & ontbijt', 350, 10, 60, 2, 'brood', ['Gluten'], [], ['knackebrod', 'knäckebröd', 'crackers'], { unit: { name: 'knäckebröd', plural: 'knäckebröden', g: 12 } }],
  ['rozijnen', 'rozijnen', 'Jumbo Rozijnen', 'Brood & ontbijt', 300, 2.5, 70, 0.5, 'fruit', [], [], ['rozijnen'], { step: 5 }],
  // Pasta, rijst & wereldkeuken
  ['rijst', 'zilvervliesrijst', 'Jumbo Zilvervliesrijst', 'Pasta, rijst & wereldkeuken', 357, 7.5, 74, 2.7, 'graan', [], [], ['rijst', 'zilvervliesrijst']],
  ['pasta', 'volkorenpasta', 'Jumbo Volkoren Penne', 'Pasta, rijst & wereldkeuken', 350, 13, 64, 2.2, 'graan', ['Gluten'], [], ['pasta', 'volkorenpasta', 'penne']],
  ['couscous', 'volkoren couscous', 'Jumbo Volkoren Couscous', 'Pasta, rijst & wereldkeuken', 355, 12, 66, 2, 'graan', ['Gluten'], [], ['couscous']],
  ['sojasaus', 'sojasaus', 'Jumbo Sojasaus', 'Pasta, rijst & wereldkeuken', 60, 8, 6, 0, 'smaak', ['Soja', 'Gluten'], [], ['sojasaus', 'soja']],
  ['quinoa', 'quinoa', 'Jumbo Quinoa', 'Pasta, rijst & wereldkeuken', 370, 14, 64, 6, 'graan', [], [], ['quinoa']],
  ['bulgur', 'bulgur', 'Jumbo Bulgur', 'Pasta, rijst & wereldkeuken', 350, 12, 70, 1.5, 'graan', ['Gluten'], [], ['bulgur']],
  ['mie', 'volkoren mie', 'Jumbo Volkoren Mie', 'Pasta, rijst & wereldkeuken', 350, 13, 66, 2.5, 'graan', ['Gluten'], [], ['mie', 'noedels', 'bami']],
  ['gnocchi', 'gnocchi', 'Jumbo Gnocchi', 'Pasta, rijst & wereldkeuken', 150, 3.5, 32, 0.3, 'knol', ['Gluten'], [], ['gnocchi']],
  ['kokosmelk', 'kokosmelk light', 'Jumbo Kokosmelk Light', 'Pasta, rijst & wereldkeuken', 75, 0.7, 2, 7, 'vet', [], [], ['kokos', 'kokosmelk']],
  ['ketjap', 'ketjap manis', 'Jumbo Ketjap Manis', 'Pasta, rijst & wereldkeuken', 260, 6, 58, 0, 'smaak', ['Soja', 'Gluten'], [], ['ketjap', 'soja'], { step: 5 }],
  // Conserven & sauzen
  ['tonijn', 'tonijn in water', 'Jumbo Tonijnstukken in Water', 'Conserven & sauzen', 110, 25.5, 0, 0.9, 'vis', ['Vis'], ['vis'], ['tonijn', 'vis'], { unit: { name: 'blikje', plural: 'blikjes', g: 112 } }],
  ['kikkererwten', 'kikkererwten', 'Jumbo Kikkererwten', 'Conserven & sauzen', 122, 7.2, 15.8, 2.4, 'peulvrucht', [], [], ['kikkererwten']],
  ['kidneybonen', 'kidneybonen', 'Jumbo Kidneybonen', 'Conserven & sauzen', 96, 7, 12, 0.5, 'peulvrucht', [], [], ['bonen', 'kidneybonen']],
  ['linzen', 'linzen', 'Jumbo Linzen', 'Conserven & sauzen', 90, 7, 12, 0.4, 'peulvrucht', [], [], ['linzen']],
  ['passata', 'tomatenpassata', 'Jumbo Passata', 'Conserven & sauzen', 35, 1.4, 6, 0.2, 'groente', [], [], ['tomaat', 'tomatensaus', 'passata']],
  ['zwartebonen', 'zwarte bonen', 'Jumbo Zwarte Bonen', 'Conserven & sauzen', 95, 7, 11, 0.6, 'peulvrucht', [], [], ['bonen', 'zwarte bonen']],
  ['mais', 'maïs', 'Jumbo Maïskorrels', 'Conserven & sauzen', 95, 3, 16, 1.5, 'groente', [], [], ['mais', 'maïs']],
  ['mosterd', 'mosterd', 'Jumbo Grove Mosterd', 'Olie & smaakmakers', 120, 7, 5, 8, 'smaak', ['Mosterd'], [], ['mosterd'], { step: 5 }],
  // Diepvries
  ['bessen', 'blauwe bessen', 'Jumbo Blauwe Bessen (diepvries)', 'Diepvries', 50, 0.7, 10, 0.3, 'fruit', [], [], ['bessen', 'blauwe bessen']],
  ['erwten', 'doperwten', 'Jumbo Doperwten (diepvries)', 'Diepvries', 75, 5.5, 9, 0.4, 'groente', [], [], ['erwten', 'doperwten']],
  ['frambozen', 'frambozen', 'Jumbo Frambozen (diepvries)', 'Diepvries', 45, 1.2, 5, 0.3, 'fruit', [], [], ['frambozen']],
  // Noten & snacks
  ['noten', 'ongezouten notenmix', 'Jumbo Notenmix Ongezouten', 'Noten & snacks', 620, 20, 9, 54, 'noten', ['Noten'], [], ['noten', 'nootjes', 'walnoten', 'amandelen'], { step: 5 }],
  // Olie & smaakmakers
  ['olie', 'olijfolie', 'Jumbo Olijfolie', 'Olie & smaakmakers', 899, 0, 0, 100, 'vet', [], [], ['olijfolie', 'olie'], { step: 5 }],
  // Kruiden & specerijen (gedroogd, voorraadkast)
  ['peper', 'zwarte peper', 'Jumbo Zwarte Peper Gemalen', 'Kruiden & specerijen', 255, 10, 38, 3, 'kruid', [], [], ['peper'], { pantry: true, step: 1, measure: { name: 'snuf', plural: 'snufjes', g: 0.5 } }],
  ['paprikapoeder', 'paprikapoeder', 'Jumbo Paprikapoeder', 'Kruiden & specerijen', 290, 14, 34, 13, 'kruid', [], [], ['paprikapoeder'], { pantry: true, step: 1, measure: { name: 'tl', plural: 'tl', g: 2.5 } }],
  ['komijn', 'komijn', 'Jumbo Komijn Gemalen', 'Kruiden & specerijen', 375, 18, 33, 22, 'kruid', [], [], ['komijn'], { pantry: true, step: 1, measure: { name: 'tl', plural: 'tl', g: 2.5 } }],
  ['kerrie', 'kerriepoeder', 'Jumbo Kerriepoeder', 'Kruiden & specerijen', 325, 14, 25, 14, 'kruid', ['Mosterd', 'Selderij'], [], ['kerrie', 'curry'], { pantry: true, step: 1, measure: { name: 'tl', plural: 'tl', g: 2.5 } }],
  ['kaneel', 'kaneel', 'Jumbo Kaneel Gemalen', 'Kruiden & specerijen', 250, 4, 50, 1, 'kruid', [], [], ['kaneel'], { pantry: true, step: 1, measure: { name: 'tl', plural: 'tl', g: 2.5 } }],
  ['kurkuma', 'kurkuma', 'Jumbo Kurkuma', 'Kruiden & specerijen', 310, 10, 45, 3, 'kruid', [], [], ['kurkuma'], { pantry: true, step: 1, measure: { name: 'tl', plural: 'tl', g: 2.5 } }],
  ['chilipoeder', 'chilipoeder', 'Jumbo Chilipoeder', 'Kruiden & specerijen', 280, 13, 30, 14, 'kruid', [], [], ['chili', 'chilipoeder', 'pittig'], { pantry: true, step: 1, measure: { name: 'tl', plural: 'tl', g: 2.5 } }],
  ['italiaanse-kruiden', 'Italiaanse kruiden', 'Jumbo Italiaanse Kruiden', 'Kruiden & specerijen', 270, 11, 40, 5, 'kruid', [], [], ['italiaanse kruiden', 'oregano', 'basilicum'], { pantry: true, step: 1, measure: { name: 'tl', plural: 'tl', g: 2.5 } }],
  ['provencaalse-kruiden', 'Provençaalse kruiden', 'Jumbo Provençaalse Kruiden', 'Kruiden & specerijen', 270, 10, 40, 5, 'kruid', [], [], ['provencaalse kruiden', 'tijm', 'rozemarijn'], { pantry: true, step: 1, measure: { name: 'tl', plural: 'tl', g: 2.5 } }],
  ['nasikruiden', 'nasi- en bamikruiden', 'Jumbo Kruidenmix Nasi', 'Kruiden & specerijen', 280, 10, 50, 5, 'kruid', ['Selderij'], [], ['nasikruiden', 'bamikruiden'], { pantry: true, step: 1, measure: { name: 'tl', plural: 'tl', g: 2.5 } }],
  ['mexicaanse-kruiden', 'Mexicaanse kruiden', 'Jumbo Kruidenmix Taco', 'Kruiden & specerijen', 300, 9, 50, 5, 'kruid', ['Selderij'], [], ['tacokruiden', 'mexicaanse kruiden'], { pantry: true, step: 1, measure: { name: 'tl', plural: 'tl', g: 2.5 } }],
  ['bouillon', 'bouillonblokje', 'Jumbo Groentebouillon Blokjes', 'Kruiden & specerijen', 250, 10, 20, 15, 'smaak', ['Selderij', 'Gluten'], [], ['bouillon'], { pantry: true, unit: { name: 'blokje', plural: 'blokjes', g: 10 } }],
  // Upfront (te koop bij Albert Heijn). Waarden per 100 g van het etiket (ah.nl, december 2026).
  // Allergenen: wat het product bevat én wat het 'kan bevatten', voor de zekerheid bij allergieën.
  ['upfront-oats', 'Upfront oats appel-kaneel', 'Upfront Oats appel kaneel smaak (AH)', 'Upfront (AH of upfront.nl)', 402, 24, 44, 12, 'upfront', ['Gluten', 'Melk (koemelkeiwit)', 'Lactose', 'Ei', 'Mosterd', 'Soja', 'Noten'], ['zuivel'], ['upfront', 'oats', 'havermout'], { unit: { name: 'portie (3 scoops)', plural: 'porties', g: 75 } }],
  ['upfront-oats-choco', 'Upfront oats chocolade', 'Upfront Oats chocolade smaak (AH)', 'Upfront (AH of upfront.nl)', 406, 24, 41, 13, 'upfront', ['Gluten', 'Melk (koemelkeiwit)', 'Lactose'], ['zuivel'], ['upfront', 'oats', 'havermout'], { unit: { name: 'portie (3 scoops)', plural: 'porties', g: 75 } }],
  ['upfront-granola', 'Upfront eiwit granola', 'Upfront Eiwit granola original (AH)', 'Upfront (AH of upfront.nl)', 506, 25, 42, 25, 'upfront', ['Gluten', 'Noten'], [], ['upfront', 'granola', 'muesli'], { step: 5 }],
  ['upfront-rijstpudding', 'Upfront eiwit rijstpudding', 'Upfront Eiwit rijstpudding vanille smaak (AH)', 'Upfront (AH of upfront.nl)', 380, 27, 61, 3, 'upfront', ['Melk (koemelkeiwit)', 'Lactose', 'Gluten', 'Soja'], ['zuivel'], ['upfront', 'rijstpudding'], { unit: { name: 'portie (3 scoops)', plural: 'porties', g: 75 } }],
  ['upfront-reep', 'Upfront eiwitreep', 'Upfront Choco eiwitreep choco zeezout (AH)', 'Upfront (AH of upfront.nl)', 442, 25, 35, 21, 'upfront', ['Ei', 'Noten', 'Melk (koemelkeiwit)', 'Lactose', 'Gluten', 'Soja', 'Pinda'], ['ei', 'zuivel'], ['upfront', 'eiwitreep', 'reep'], { unit: { name: 'reep', plural: 'repen', g: 50 } }],
  ['upfront-reep-vegan', 'Upfront eiwitreep (plantaardig)', 'Upfront Eiwitreep cookie dough (AH)', 'Upfront (AH of upfront.nl)', 425, 25, 36, 18, 'upfront', ['Noten', 'Pinda', 'Ei', 'Gluten', 'Melk (koemelkeiwit)', 'Soja'], [], ['upfront', 'eiwitreep', 'reep'], { unit: { name: 'reep', plural: 'repen', g: 60 } }],
  // Extra uit de Upfront-webshop / AH (etiketwaarden per 100 g; milkshake per 100 ml, koolhydraten berekend uit kcal, eiwit en vet).
  ['upfront-chiapudding', 'Upfront chiapudding', 'Upfront Chiapudding mango passievrucht (AH)', 'Upfront (AH of upfront.nl)', 436, 25, 42, 14, 'upfront', ['Gluten', 'Melk (koemelkeiwit)'], [], ['upfront', 'chiapudding', 'chia'], { unit: { name: 'portie', plural: 'porties', g: 50 } }],
  ['upfront-baked-oats', 'Upfront baked eiwit oats', 'Upfront Baked eiwit oats banaan choco chip (AH)', 'Upfront (AH of upfront.nl)', 392, 32, 31, 13, 'upfront', ['Gluten', 'Noten', 'Melk (koemelkeiwit)'], ['zuivel'], ['upfront', 'baked oats', 'havermout'], { unit: { name: 'portie', plural: 'porties', g: 50 } }],
  ['upfront-milkshake', 'Upfront eiwit milkshake', 'Upfront Eiwit milkshake vanille 330 ml (AH)', 'Upfront (AH of upfront.nl)', 66, 7.6, 5.5, 1.5, 'upfront', ['Melk (koemelkeiwit)'], ['zuivel'], ['upfront', 'milkshake', 'eiwitshake'], { unit: { name: 'flesje', plural: 'flesjes', g: 330 } }],
  ['upfront-reep-pinda', 'Upfront eiwitreep pindakaas', 'Upfront Eiwitreep pindakaas (upfront.nl)', 'Upfront (AH of upfront.nl)', 437, 24, 32, 21, 'upfront', ['Ei', 'Pinda', 'Gluten', 'Melk (koemelkeiwit)', 'Noten', 'Soja'], ['ei'], ['upfront', 'eiwitreep', 'reep', 'pinda'], { unit: { name: 'reep', plural: 'repen', g: 60 } }],
  ['upfront-jerky', 'Upfront beef jerky', 'Upfront Beef Jerky (upfront.nl)', 'Upfront (AH of upfront.nl)', 283, 53, 4.3, 5.7, 'upfront', ['Soja', 'Gluten', 'Selderij'], ['vlees'], ['upfront', 'jerky', 'rundvlees', 'vleessnack'], { step: 5 }],
]

export const FOODS: Food[] = ROWS.map(([id, name, jumbo, afdeling, kcal, p, c, f, group, allergens, tags, keywords, extra]) => ({
  id, name, jumbo, afdeling, kcal, p, c, f, group, allergens, tags, keywords, step: 5, ...extra,
}))

export const FOOD: Record<string, Food> = Object.fromEntries(FOODS.map((f) => [f.id, f]))
