/**
 * Recepten voor 1 persoon (basisportie). De app schaalt de porties naar jouw doelen:
 * rol 'p' = eiwitbron, 'c' = koolhydraatbron, 'f' = vet (schaalt mee met 'c'), 'v' = groente/fruit (vast), 'x' = smaakmaker (vast).
 * In lijn met de Schijf van Vijf: volkoren, veel groente, magere zuivel, olie i.p.v. boter, weinig bewerkt vlees.
 */
export type MealType = 'ontbijt' | 'lunch' | 'avond' | 'tussendoor'
export type Role = 'p' | 'c' | 'f' | 'v' | 'x'

export interface Ingredient { food: string; g: number; role: Role }
export interface Recipe {
  id: string
  name: string
  meal: MealType
  minutes: number
  level: 'basis' | 'gemiddeld' | 'goed'
  ingredients: Ingredient[]
  steps: string[]
  /** Koud mee te nemen in een bakje/wrap, zonder opwarmen */
  togo?: boolean
  /** Kan (of moet) de avond ervoor klaargemaakt worden */
  prep?: boolean
  /** Handig kant-en-klaar product (bijv. Upfront): alleen op school- en werkdagen in het menu */
  busyOnly?: boolean
}

import { EXTRA_RECIPES } from './recipesExtra'
import { BUSY_RECIPES } from './recipesBusy'

const I = (food: string, g: number, role: Role): Ingredient => ({ food, g, role })

export const RECIPES: Recipe[] = [
  // ---------- Ontbijt ----------
  { id: 'havermout-kwark', name: 'Havermout met kwark en banaan', meal: 'ontbijt', minutes: 5, level: 'basis',
    ingredients: [I('havermout', 60, 'c'), I('melk', 200, 'c'), I('kwark', 150, 'p'), I('banaan', 115, 'v'), I('pindakaas', 10, 'f')],
    steps: ['Kook de havermout 3 minuten in de melk (of 2 min in de magnetron).', 'Roer de kwark erdoor en leg de banaan in plakjes erop.', 'Klodder pindakaas erop.'] },
  { id: 'brood-ei-kaas', name: 'Volkoren boterhammen met ei en kaas', meal: 'ontbijt', minutes: 10, level: 'basis',
    ingredients: [I('brood', 105, 'c'), I('ei', 110, 'p'), I('kaas', 20, 'f'), I('tomaat', 80, 'v')],
    steps: ['Kook de eieren 8 minuten.', 'Beleg het brood met kaas, ei in plakjes en tomaat.'] },
  { id: 'skyr-bowl', name: 'Skyr-bowl met muesli en blauwe bessen', meal: 'ontbijt', minutes: 3, level: 'basis',
    ingredients: [I('skyr', 250, 'p'), I('muesli', 50, 'c'), I('bessen', 75, 'v'), I('honing', 10, 'x')],
    steps: ['Doe de skyr in een kom.', 'Strooi muesli en (ontdooide) bessen erover, druppel honing erop.'] },
  { id: 'roerei-toast', name: 'Roerei met spinazie op toast', meal: 'ontbijt', minutes: 10, level: 'basis',
    ingredients: [I('ei', 165, 'p'), I('brood', 70, 'c'), I('spinazie', 50, 'v'), I('olie', 5, 'f')],
    steps: ['Verhit de olie, laat de spinazie slinken.', 'Klop de eieren los, roer ze door de spinazie tot ze net gestold zijn.', 'Serveer op geroosterd brood.'] },
  { id: 'overnight-oats', name: 'Overnight oats met skyr en appel', meal: 'ontbijt', minutes: 5, level: 'basis',
    ingredients: [I('havermout', 60, 'c'), I('skyr', 150, 'p'), I('melk', 150, 'c'), I('appel', 150, 'v')],
    steps: ['Meng havermout, skyr en melk in een bakje.', 'Rasp de appel erdoor, kaneel erover. Een nacht in de koelkast.'] },
  { id: 'vegan-oats', name: 'Havermout met sojadrink en pindakaas', meal: 'ontbijt', minutes: 5, level: 'basis',
    ingredients: [I('havermout', 70, 'c'), I('sojadrink', 250, 'c'), I('sojayoghurt', 150, 'p'), I('pindakaas', 15, 'f'), I('banaan', 115, 'v')],
    steps: ['Kook de havermout in de sojadrink.', 'Schep de sojayoghurt erop met banaan en pindakaas.'] },
  { id: 'wrap-ontbijt', name: 'Ontbijtwrap met ei en hüttenkäse', meal: 'ontbijt', minutes: 8, level: 'basis',
    ingredients: [I('wrap', 62, 'c'), I('ei', 110, 'p'), I('huttenkase', 75, 'p'), I('paprika', 75, 'v')],
    steps: ['Bak de eieren als omelet.', 'Leg de omelet op de wrap met hüttenkäse en paprikareepjes, rol op.'] },

  // ---------- Lunch ----------
  { id: 'wrap-kip', name: 'Volkoren wraps met kip en hummus', meal: 'lunch', minutes: 12, level: 'basis',
    ingredients: [I('wrap', 124, 'c'), I('kipfilet', 120, 'p'), I('paprika', 80, 'v'), I('sla', 30, 'v'), I('hummus', 30, 'f'), I('olie', 5, 'f')],
    steps: ['Bak de kip in reepjes gaar in de olie, peper en paprikapoeder erover.', 'Smeer hummus op de wraps, beleg met sla, paprika en kip.'] },
  { id: 'brood-kip-hutten', name: 'Boterhammen met kipfilet en hüttenkäse', meal: 'lunch', minutes: 5, level: 'basis',
    ingredients: [I('brood', 105, 'c'), I('kipbeleg', 60, 'p'), I('huttenkase', 100, 'p'), I('komkommer', 80, 'v')],
    steps: ['Smeer hüttenkäse op het brood.', 'Beleg met kipfilet en plakjes komkommer.'] },
  { id: 'tonijn-kikkererwt', name: 'Tonijnsalade met kikkererwten en pita', meal: 'lunch', minutes: 10, level: 'basis',
    ingredients: [I('tonijn', 112, 'p'), I('kikkererwten', 150, 'c'), I('pita', 70, 'c'), I('tomaat', 100, 'v'), I('komkommer', 100, 'v'), I('olie', 10, 'f')],
    steps: ['Spoel de kikkererwten af en laat de tonijn uitlekken.', 'Meng met tomaat, komkommer, olie, peper en citroensap.', 'Eet met een geroosterd pitabroodje.'] },
  { id: 'couscous-kip', name: 'Couscoussalade met kip', meal: 'lunch', minutes: 15, level: 'basis',
    ingredients: [I('couscous', 70, 'c'), I('kipfilet', 120, 'p'), I('paprika', 80, 'v'), I('komkommer', 80, 'v'), I('olie', 10, 'f')],
    steps: ['Giet kokend water over de couscous, 5 min laten wellen.', 'Bak de kip gaar en snijd de groente klein.', 'Meng alles met de olie, peper en citroen.'] },
  { id: 'linzensoep', name: 'Linzensoep met volkorenbrood', meal: 'lunch', minutes: 20, level: 'gemiddeld',
    ingredients: [I('linzen', 200, 'p'), I('passata', 200, 'v'), I('ui', 80, 'v'), I('wortel', 100, 'v'), I('brood', 70, 'c'), I('olie', 5, 'f')],
    steps: ['Fruit de ui in de olie, voeg wortelblokjes toe.', 'Voeg passata, linzen en 250 ml bouillon toe, 15 min koken en pureren.', 'Eet met volkorenbrood.'] },
  { id: 'omelet-brood', name: 'Groente-omelet met brood', meal: 'lunch', minutes: 10, level: 'basis',
    ingredients: [I('ei', 165, 'p'), I('champignons', 80, 'v'), I('paprika', 60, 'v'), I('brood', 70, 'c'), I('olie', 5, 'f')],
    steps: ['Bak de groente kort in de olie.', 'Giet de losgeklopte eieren erover en bak op laag vuur gaar.', 'Eet met volkorenbrood.'] },
  { id: 'pita-falafel', name: 'Pita met kikkererwten, ei en hummus', meal: 'lunch', minutes: 10, level: 'basis',
    ingredients: [I('pita', 140, 'c'), I('kikkererwten', 100, 'c'), I('ei', 110, 'p'), I('hummus', 30, 'f'), I('sla', 30, 'v'), I('tomaat', 80, 'v')],
    steps: ['Kook de eieren 8 minuten.', 'Rooster de pita, vul met hummus, sla, tomaat, kikkererwten en ei.'] },

  // ---------- Avond ----------
  { id: 'kip-rijst-broccoli', name: 'Kip met zilvervliesrijst en broccoli', meal: 'avond', minutes: 25, level: 'basis',
    ingredients: [I('kipfilet', 150, 'p'), I('rijst', 75, 'c'), I('broccoli', 200, 'v'), I('olie', 10, 'f'), I('sojasaus', 10, 'x')],
    steps: ['Kook de rijst (± 25 min).', 'Bak de kip in blokjes gaar in de olie.', 'Kook of stoom de broccoli 5 min, meng met kip en sojasaus.'] },
  { id: 'bolognese', name: 'Volkoren pasta bolognese', meal: 'avond', minutes: 25, level: 'basis',
    ingredients: [I('pasta', 90, 'c'), I('gehakt', 125, 'p'), I('passata', 200, 'v'), I('ui', 80, 'v'), I('champignons', 100, 'v'), I('olie', 5, 'f')],
    steps: ['Kook de pasta.', 'Bak ui en gehakt rul in de olie, voeg champignons toe.', 'Voeg passata en Italiaanse kruiden toe, 10 min laten pruttelen.'] },
  { id: 'zalm-aardappel', name: 'Zalm met aardappelen en sperziebonen', meal: 'avond', minutes: 30, level: 'gemiddeld',
    ingredients: [I('zalm', 125, 'p'), I('aardappelen', 250, 'c'), I('sperziebonen', 200, 'v'), I('olie', 5, 'f')],
    steps: ['Kook de aardappelen (20 min) en sperziebonen (8 min).', 'Bak de zalm 3–4 min per kant in de olie.'] },
  { id: 'wok-bief', name: 'Wok met biefreepjes en rijst', meal: 'avond', minutes: 25, level: 'basis',
    ingredients: [I('biefreepjes', 140, 'p'), I('rijst', 75, 'c'), I('wokgroente', 250, 'v'), I('olie', 10, 'f'), I('sojasaus', 15, 'x')],
    steps: ['Kook de rijst.', 'Bak de biefreepjes kort en heet in de olie, haal uit de pan.', 'Wok de groente 4 min, voeg vlees en sojasaus toe.'] },
  { id: 'chili', name: 'Chili con carne met rijst', meal: 'avond', minutes: 30, level: 'gemiddeld',
    ingredients: [I('gehakt', 100, 'p'), I('kidneybonen', 120, 'p'), I('rijst', 65, 'c'), I('paprika', 100, 'v'), I('ui', 80, 'v'), I('passata', 150, 'v'), I('olie', 5, 'f')],
    steps: ['Kook de rijst.', 'Bak ui en gehakt, voeg paprika, chilipoeder en komijn toe.', 'Voeg passata en bonen toe en laat 15 min zachtjes koken.'] },
  { id: 'zoete-aardappel-kalkoen', name: 'Kalkoen met zoete aardappel uit de oven', meal: 'avond', minutes: 35, level: 'basis',
    ingredients: [I('kalkoen', 150, 'p'), I('zoete-aardappel', 250, 'c'), I('paprika', 100, 'v'), I('courgette', 100, 'v'), I('olie', 10, 'f')],
    steps: ['Snijd zoete aardappel, paprika en courgette in stukken, meng met olie en kruiden.', '30 min in de oven op 200 °C.', 'Bak de kalkoen gaar in een pan.'] },
  { id: 'kabeljauw-couscous', name: 'Kabeljauw met couscous en courgette', meal: 'avond', minutes: 20, level: 'gemiddeld',
    ingredients: [I('kabeljauw', 150, 'p'), I('couscous', 75, 'c'), I('courgette', 150, 'v'), I('tomaat', 100, 'v'), I('olie', 10, 'f')],
    steps: ['Bereid de couscous met kokend water.', 'Bak courgette en tomaat in de helft van de olie.', 'Bak de vis 3 min per kant in de rest van de olie.'] },
  { id: 'burrito-bowl', name: 'Burrito bowl met vega gehakt', meal: 'avond', minutes: 20, level: 'basis',
    ingredients: [I('vegagehakt', 125, 'p'), I('kidneybonen', 100, 'p'), I('rijst', 65, 'c'), I('paprika', 100, 'v'), I('sla', 40, 'v'), I('avocado', 70, 'f')],
    steps: ['Kook de rijst.', 'Bak het vega gehakt met paprika en Mexicaanse kruiden.', 'Bouw een kom met rijst, gehakt, bonen, sla en avocado.'] },
  { id: 'tofu-wok', name: 'Tofu-wok met rijst', meal: 'avond', minutes: 25, level: 'basis',
    ingredients: [I('tofu', 200, 'p'), I('rijst', 75, 'c'), I('wokgroente', 250, 'v'), I('olie', 10, 'f'), I('sojasaus', 15, 'x')],
    steps: ['Kook de rijst.', 'Dep de tofu droog, snijd in blokjes en bak krokant in de olie.', 'Wok de groente en meng met tofu en sojasaus.'] },
  { id: 'linzencurry', name: 'Linzencurry met spinazie en rijst', meal: 'avond', minutes: 25, level: 'gemiddeld',
    ingredients: [I('linzen', 250, 'p'), I('rijst', 70, 'c'), I('spinazie', 150, 'v'), I('ui', 80, 'v'), I('passata', 150, 'v'), I('olie', 10, 'f')],
    steps: ['Kook de rijst.', 'Fruit de ui in de olie met kerrie en komijn.', 'Voeg passata en linzen toe, 10 min koken, spinazie erdoor laten slinken.'] },
  { id: 'varkenshaas', name: 'Varkenshaas met aardappelen en bloemkool', meal: 'avond', minutes: 30, level: 'gemiddeld',
    ingredients: [I('varkenshaas', 150, 'p'), I('aardappelen', 250, 'c'), I('bloemkool', 200, 'v'), I('olie', 10, 'f')],
    steps: ['Kook de aardappelen en de bloemkool.', 'Bak de varkenshaas rondom bruin en 10 min op laag vuur gaar.'] },
  { id: 'pasta-kip-spinazie', name: 'Pasta met kip, spinazie en mozzarella', meal: 'avond', minutes: 20, level: 'basis',
    ingredients: [I('pasta', 85, 'c'), I('kipfilet', 120, 'p'), I('mozzarella', 50, 'p'), I('spinazie', 150, 'v'), I('tomaat', 100, 'v'), I('olie', 5, 'f')],
    steps: ['Kook de pasta.', 'Bak de kip gaar, voeg tomaat en spinazie toe.', 'Meng met de pasta en scheur de mozzarella erover.'] },
  { id: 'kipdij-traybake', name: 'Kipdij met zoete aardappel en paprika uit de oven', meal: 'avond', minutes: 35, level: 'basis',
    ingredients: [I('kipdij', 140, 'p'), I('zoete-aardappel', 250, 'c'), I('paprika', 150, 'v'), I('ui', 80, 'v'), I('olie', 5, 'f')],
    steps: ['Leg alles in stukken op een bakplaat met olie en kruiden.', '30–35 min op 200 °C.'] },

  // ---------- Tussendoor ----------
  { id: 'kwark-fruit', name: 'Kwark met blauwe bessen', meal: 'tussendoor', minutes: 2, level: 'basis',
    ingredients: [I('kwark', 200, 'p'), I('bessen', 75, 'v')], steps: ['Schep de bessen door de kwark.'] },
  { id: 'skyr-noten', name: 'Skyr met noten', meal: 'tussendoor', minutes: 2, level: 'basis',
    ingredients: [I('skyr', 200, 'p'), I('noten', 15, 'f')], steps: ['Strooi de noten over de skyr.'] },
  { id: 'brood-pindakaas-melk', name: 'Boterham met pindakaas en een glas melk', meal: 'tussendoor', minutes: 2, level: 'basis',
    ingredients: [I('brood', 70, 'c'), I('pindakaas', 15, 'f'), I('melk', 250, 'p')], steps: ['Smeer de pindakaas op het brood.'] },
  { id: 'huttenkase-rijstwafel', name: 'Rijstwafels met hüttenkäse en tomaat', meal: 'tussendoor', minutes: 3, level: 'basis',
    ingredients: [I('rijstwafel', 22.5, 'c'), I('huttenkase', 125, 'p'), I('tomaat', 80, 'v')], steps: ['Smeer de hüttenkäse op de rijstwafels en leg tomaat erop.'] },
  { id: 'eieren-appel', name: 'Gekookte eieren en een appel', meal: 'tussendoor', minutes: 10, level: 'basis',
    ingredients: [I('ei', 110, 'p'), I('appel', 150, 'v')], steps: ['Kook de eieren 8 minuten (kan vooraf voor een paar dagen).'] },
  { id: 'banaan-melk', name: 'Banaan met kwark-shake', meal: 'tussendoor', minutes: 3, level: 'basis',
    ingredients: [I('kwark', 150, 'p'), I('melk', 200, 'c'), I('banaan', 115, 'v')], steps: ['Mix alles in een blender of shaker.'] },
  { id: 'rijstwafel-kip', name: 'Rijstwafels met kipfilet en komkommer', meal: 'tussendoor', minutes: 3, level: 'basis',
    ingredients: [I('rijstwafel', 22.5, 'c'), I('kipbeleg', 60, 'p'), I('komkommer', 60, 'v')], steps: ['Beleg de rijstwafels.'] },
  { id: 'sojayoghurt-noten', name: 'Sojayoghurt met noten en banaan', meal: 'tussendoor', minutes: 2, level: 'basis',
    ingredients: [I('sojayoghurt', 200, 'p'), I('noten', 15, 'f'), I('banaan', 115, 'v')], steps: ['Snijd de banaan erdoor, noten erover.'] },
  { id: 'hummus-wortel', name: 'Pita met hummus en wortel', meal: 'tussendoor', minutes: 3, level: 'basis',
    ingredients: [I('pita', 70, 'c'), I('hummus', 40, 'f'), I('wortel', 100, 'v'), I('tempeh', 60, 'p')],
    steps: ['Bak de tempeh in plakjes kort aan.', 'Vul de pita met hummus, tempeh en wortelreepjes.'] },
]

RECIPES.push(...EXTRA_RECIPES, ...BUSY_RECIPES)

/** Kruiden die in de bereiding genoemd worden, met een gangbare hoeveelheid (gram). */
const SPICE_RULES: [RegExp, string, number][] = [
  [/paprikapoeder/i, 'paprikapoeder', 2.5],
  [/komijn/i, 'komijn', 2.5],
  [/kerrie|curry|tikka/i, 'kerrie', 5],
  [/kaneel/i, 'kaneel', 2.5],
  [/kurkuma/i, 'kurkuma', 1],
  [/chilipoeder/i, 'chilipoeder', 2.5],
  [/italiaanse kruiden/i, 'italiaanse-kruiden', 2.5],
  [/provençaalse kruiden|provencaalse kruiden/i, 'provencaalse-kruiden', 2.5],
  [/nasikruiden|bamikruiden/i, 'nasikruiden', 5],
  [/mexicaanse kruiden|taco-kruiden|tacokruiden/i, 'mexicaanse-kruiden', 7.5],
  [/bouillon/i, 'bouillon', 10],
  [/knoflook/i, 'knoflook', 5],
  [/gember/i, 'gember', 10],
  [/citroen|limoen/i, 'citroen', 50],
  [/munt/i, 'munt', 6],
  [/bieslook/i, 'bieslook', 6],
  [/peper/i, 'peper', 0.5],
]

/** Kruiden die bij een gerecht horen, ook als de bereiding ze niet noemt. */
export const SPICES_BY_RECIPE: Record<string, [string, number][]> = {
  'kip-rijst-broccoli': [['knoflook', 5], ['gember', 10]],
  bolognese: [['italiaanse-kruiden', 2.5], ['knoflook', 5], ['basilicum', 6]],
  'zalm-aardappel': [['citroen', 50], ['peterselie', 6]],
  'wok-bief': [['knoflook', 5], ['gember', 10]],
  chili: [['knoflook', 5], ['koriander', 6]],
  'zoete-aardappel-kalkoen': [['paprikapoeder', 2.5], ['provencaalse-kruiden', 2.5]],
  'kabeljauw-couscous': [['citroen', 50], ['peterselie', 6]],
  'tofu-wok': [['knoflook', 5], ['gember', 10]],
  linzencurry: [['knoflook', 5], ['koriander', 6]],
  varkenshaas: [['provencaalse-kruiden', 2.5]],
  'pasta-kip-spinazie': [['knoflook', 5], ['basilicum', 6]],
  'kipdij-traybake': [['paprikapoeder', 2.5], ['knoflook', 5]],
  'tonijn-kikkererwt': [['peterselie', 6]],
  'couscous-kip': [['peterselie', 6], ['munt', 6]],
  linzensoep: [['komijn', 2.5]],
  'omelet-brood': [['bieslook', 6]],
  'roerei-toast': [['bieslook', 6]],
  'tomatensoep': [['basilicum', 6], ['knoflook', 5]],
  'pasta-salade-tonijn': [['basilicum', 6]],
  'linzensalade': [['peterselie', 6]],
  'kip-caesar': [['knoflook', 5]],
  'poke-zalm': [['gember', 10], ['koriander', 6]],
  'poke-tofu': [['gember', 10], ['koriander', 6]],
  'noedelsoep': [['koriander', 6]],
  hutspot: [['peterselie', 6]],
  'kipsate': [['knoflook', 5]],
  'kip-curry': [['knoflook', 5], ['gember', 10], ['koriander', 6]],
  'garnalen-wok': [['knoflook', 5], ['gember', 10]],
  'wrap-pizza': [['italiaanse-kruiden', 2.5], ['basilicum', 6]],
  'ovenschotel-gnocchi': [['italiaanse-kruiden', 2.5], ['basilicum', 6]],
  'kalkoen-spitskool': [['knoflook', 5]],
  'witvis-puree': [['citroen', 50], ['peterselie', 6]],
  'gehaktbal-sperzie': [['paprikapoeder', 2.5]],
  'zalm-oven': [['citroen', 50], ['peterselie', 6]],
  'makreel-salade': [['bieslook', 6]],
  'biefstuk-gnocchi': [['knoflook', 5]],
  'ovenschotel-zoete-aardappel': [['italiaanse-kruiden', 2.5]],
  'mosselen-stijl-garnalen': [['knoflook', 5], ['citroen', 50], ['peterselie', 6]],
  'halloumi-bulgur': [['munt', 6], ['citroen', 50]],
  'kip-ananas': [['knoflook', 5], ['gember', 10]],
  'kipgehakt-pasta': [['knoflook', 5], ['italiaanse-kruiden', 2.5]],
  'kabeljauw-spinazie': [['citroen', 50]],
  'wraps-garnaal': [['koriander', 6]],
  'kip-pompoen-oven': [['provencaalse-kruiden', 2.5]],
  'quinoa-bowl-kip': [['peterselie', 6]],
  'eiersalade': [['bieslook', 6]],
  'kipsalade-quinoa': [['munt', 6], ['citroen', 50]],
}

function addSpices(r: Recipe): Recipe {
  const text = r.steps.join(' ')
  const have = new Set(r.ingredients.map((i) => i.food))
  const fromSteps: [string, number][] = SPICE_RULES.filter(([re]) => re.test(text)).map(([, food, g]) => [food, g])
  const all = [...fromSteps, ...(SPICES_BY_RECIPE[r.id] ?? [])]
  const extra: Ingredient[] = []
  for (const [food, g] of all) {
    if (have.has(food) || g <= 0) continue
    have.add(food)
    extra.push({ food, g, role: 'x' })
  }
  return extra.length ? { ...r, ingredients: [...r.ingredients, ...extra] } : r
}
RECIPES.splice(0, RECIPES.length, ...RECIPES.map(addSpices))

/** Lunches die je koud kunt meenemen. Tussendoortjes zijn allemaal mee te nemen. */
const TOGO_LUNCH = new Set([
  'brood-kip-hutten', 'tonijn-kikkererwt', 'couscous-kip', 'wrap-kip', 'pita-falafel', 'kipsalade-quinoa', 'wrap-tonijn', 'bagel-kip',
  'broodje-gezond', 'couscous-falafel', 'pasta-salade-tonijn', 'linzensalade', 'wrap-falafel', 'quesadilla', 'kip-caesar', 'poke-zalm',
  'poke-tofu', 'bulgur-salade', 'rijstwafel-zalm', 'aardappelsalade-ei', 'wrap-kalkoen', 'eiersalade', 'kip-pesto-wrap', 'salade-halloumi',
])
/** Gerechten die je de avond ervoor klaarmaakt. */
const PREP = new Set([
  'overnight-oats', 'eiwit-oats-cacao', 'couscous-kip', 'kipsalade-quinoa', 'couscous-falafel', 'pasta-salade-tonijn', 'linzensalade',
  'poke-zalm', 'poke-tofu', 'bulgur-salade', 'aardappelsalade-ei', 'salade-halloumi', 'kip-caesar', 'eiersalade', 'smoothie-bessen',
])
for (const r of RECIPES) {
  if (r.meal === 'tussendoor' || TOGO_LUNCH.has(r.id)) r.togo = true
  if (PREP.has(r.id)) r.prep = true
  // addSpices maakt kopieën; vlaggen uit BUSY_RECIPES blijven via de spread behouden
}

export const RECIPE: Record<string, Recipe> = Object.fromEntries(RECIPES.map((r) => [r.id, r]))
