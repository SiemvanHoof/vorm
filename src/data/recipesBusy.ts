/** Gerechten voor school- en werkdagen: snel ontbijt, lunch en tussendoor om mee te nemen. */
import type { Ingredient, MealType, Recipe, Role } from './recipes'

function R(id: string, name: string, meal: MealType, minutes: number, ings: string, steps: string[], flags: { togo?: boolean; prep?: boolean; busyOnly?: boolean } = {}): Recipe {
  const ingredients: Ingredient[] = ings.split(',').map((part) => {
    const [food, g, role] = part.trim().split(/\s+/)
    return { food, g: Number(g), role: role as Role }
  })
  return { id, name, meal, minutes, level: 'basis', ingredients, steps, ...flags }
}

export const BUSY_RECIPES: Recipe[] = [
  // ---------- Snel ontbijt (max. 5 min of de avond ervoor) ----------
  R('kwark-togo', 'Kwark-to-go met muesli en bessen', 'ontbijt', 2, 'kwark 200 p, muesli 40 c, bessen 50 v',
    ['Doe de kwark in een bakje met deksel, muesli en bessen erop. Meenemen of thuis opeten.'], { togo: true }),
  R('ontbijtshake', 'Ontbijtshake met kwark, banaan en havermout', 'ontbijt', 3, 'kwark 200 p, melk 200 c, banaan 115 v, havermout 40 c',
    ['Doe alles in een blender of shaker en mix glad. Drinken onderweg kan ook.'], { togo: true }),
  R('wrap-pinda-banaan', 'Wrap met pindakaas en banaan + skyr', 'ontbijt', 2, 'wrap 62 c, pindakaas 15 f, banaan 115 v, skyr 150 p',
    ['Smeer pindakaas op de wrap, leg de banaan erop en rol op.', 'Skyr in een bakje erbij.'], { togo: true }),
  R('bagel-hutten', 'Bagel met hüttenkäse en komkommer', 'ontbijt', 3, 'bagel 85 c, huttenkase 150 p, komkommer 60 v',
    ['Snijd de bagel open, smeer hüttenkäse erop en leg komkommer erop.'], { togo: true }),
  R('eiermuffins', 'Eiermuffins met groente (voor 3 dagen)', 'ontbijt', 3, 'ei 165 p, paprika 60 v, spinazie 30 v, geraspte-kaas 10 f, brood 35 c',
    ['Op zondag: klop eieren met groente en kaas, verdeel over een muffinvorm, 20 min op 180 °C.', "'s Ochtends: 2–3 muffins pakken met een snee brood."], { togo: true, prep: true }),
  R('broodjes-ei-avond', 'Broodjes met ei (eieren de avond ervoor gekookt)', 'ontbijt', 3, 'brood 105 c, ei 110 p, sla 20 v, huttenkase 50 p',
    ["'s Avonds de eieren 9 minuten koken.", "'s Ochtends: brood met hüttenkäse, sla en plakjes ei."], { togo: true, prep: true }),

  // ---------- Lunch om mee te nemen ----------
  R('lunchbox-kip-rijst', 'Lunchbox: kip, rijst en broccoli', 'lunch', 20, 'kipfilet 130 p, rijst 65 c, broccoli 150 v, sojasaus 10 x, olie 5 f',
    ["Kook 's avonds een extra portie rijst en kip mee met het avondeten.", 'Doe het met de broccoli in een bakje; koud of lauw lekker.'], { togo: true, prep: true }),
  R('pastasalade-kip-mozza', 'Pastasalade met kip, tomaat en mozzarella', 'lunch', 15, 'pasta 75 c, kipfilet 110 p, mozzarella 40 p, tomaat 100 v, sla 30 v, olie 10 f',
    ["Kook 's avonds de pasta en spoel koud af, bak de kip.", 'Meng alles met olie, basilicum en peper in een bakje.'], { togo: true, prep: true }),
  R('wrap-ham-ei', 'Wraps met ham, ei en sla', 'lunch', 5, 'wrap 124 c, ham 45 p, ei 55 p, sla 30 v, tomaat 60 v',
    ['Beleg de wraps met sla, ham, plakjes gekookt ei en tomaat. Strak oprollen en in folie.'], { togo: true }),
  R('broodjes-tonijnsalade', 'Broodjes tonijnsalade', 'lunch', 5, 'brood 105 c, tonijn 112 p, griekse-yoghurt 40 p, komkommer 60 v',
    ['Prak tonijn met yoghurt, peper en een beetje citroen.', 'Smeer op het brood met komkommer.'], { togo: true }),
  R('kikkererwten-feta', 'Kikkererwtensalade met feta en ei', 'lunch', 10, 'kikkererwten 150 c, feta 40 p, ei 55 p, komkommer 80 v, tomaat 80 v, olie 10 f',
    ["Meng 's avonds kikkererwten, groente, feta en olie in een bakje.", 'Gekookt ei erop.'], { togo: true, prep: true }),
  R('wrap-kipbeleg-paprika', 'Wraps met kipfilet, hüttenkäse en paprika', 'lunch', 5, 'wrap 124 c, kipbeleg 60 p, huttenkase 75 p, paprika 75 v',
    ['Smeer hüttenkäse op de wraps, beleg met kip en paprikareepjes, oprollen.'], { togo: true }),
  R('bulgur-tonijn', 'Bulgurbakje met tonijn en maïs', 'lunch', 15, 'bulgur 60 c, tonijn 112 p, mais 50 v, paprika 60 v, olie 5 f',
    ["Laat 's avonds de bulgur wellen in kokend water.", 'Meng met tonijn, maïs, paprika, olie en peper.'], { togo: true, prep: true }),
  R('knack-lunch', 'Knäckebröd-lunch met kaas, ham en ei', 'lunch', 5, 'knackebrod 48 c, ham 45 p, kaas 20 f, ei 55 p, tomaat 80 v, appel 150 v',
    ['Neem knäckebröd, beleg en een gekookt ei apart mee, zodat het knapperig blijft.'], { togo: true }),
  R('quinoa-edamame', 'Quinoabakje met edamame en mango', 'lunch', 15, 'quinoa 60 c, edamame 100 p, mango 80 v, komkommer 80 v, sojasaus 10 x',
    ["Kook 's avonds de quinoa en edamame, laat afkoelen.", 'Meng met mango en komkommer, sojasaus erover.'], { togo: true, prep: true }),
  R('wrap-tofu-hummus', 'Wraps met tofu en hummus', 'lunch', 10, 'wrap 124 c, tofu 120 p, hummus 30 f, sla 30 v, wortel 60 v',
    ['Bak de tofu (kan de avond ervoor).', 'Smeer hummus op de wraps, beleg met sla, wortel en tofu.'], { togo: true }),

  // ---------- Tussendoor om mee te nemen ----------
  R('kwarkbakje-noten', 'Kwarkbakje met noten en rozijnen', 'tussendoor', 2, 'kwark 200 p, noten 15 f, rozijnen 10 c',
    ['Doe alles in een bakje met deksel.'], { togo: true }),
  R('krentenbol-hutten', 'Krentenbol met hüttenkäse', 'tussendoor', 2, 'krentenbol 60 c, huttenkase 100 p',
    ['Snijd de krentenbol open en smeer hüttenkäse erop.'], { togo: true }),

  // ---------- Upfront (AH of upfront.nl): alleen op school- en werkdagen ----------
  R('upfront-oats-banaan', 'Upfront oats appel-kaneel met banaan', 'ontbijt', 3, 'upfront-oats 75 p, banaan 115 v',
    ['Meng 75 g (3 scoops) met 90 ml kokend water, goed roeren.', 'Laat 3–5 minuten staan en eet met een banaan.'], { busyOnly: true }),
  R('upfront-oats-choco-skyr', 'Upfront oats chocolade met skyr', 'ontbijt', 3, 'upfront-oats-choco 75 p, skyr 150 p, frambozen 75 v',
    ['Meng 75 g met 75 ml kokend water en dek 3 minuten af.', 'Skyr en frambozen erbij.'], { busyOnly: true }),
  R('upfront-granola-yoghurt', 'Griekse yoghurt met Upfront eiwit granola', 'ontbijt', 2, 'griekse-yoghurt 200 p, upfront-granola 50 c, bessen 75 v',
    ['Doe de yoghurt in een bakje, granola en bessen erop. Granola apart meenemen blijft knapperig.'], { togo: true, busyOnly: true }),
  R('upfront-rijstpudding', 'Upfront eiwit rijstpudding met banaan', 'ontbijt', 5, 'upfront-rijstpudding 75 p, banaan 115 v',
    ['Bereid 75 g (3 scoops) volgens de verpakking.', 'Banaan in plakjes erop. Fijn vóór een training: veel snelle koolhydraten.'], { busyOnly: true }),
  R('upfront-reep-appel', 'Upfront eiwitreep en een appel', 'tussendoor', 1, 'upfront-reep 50 p, appel 150 v',
    ['Stop een reep en een appel in je tas.'], { togo: true, busyOnly: true }),
  R('upfront-reep-vegan-banaan', 'Upfront plantaardige eiwitreep en een banaan', 'tussendoor', 1, 'upfront-reep-vegan 60 p, banaan 115 v',
    ['Stop een reep en een banaan in je tas.'], { togo: true, busyOnly: true }),
  R('upfront-granola-skyr', 'Skyr met Upfront granola', 'tussendoor', 2, 'skyr 150 p, upfront-granola 30 c',
    ['Skyr in een bakje, granola in een zakje erbij.'], { togo: true, busyOnly: true }),
  // Uit de Upfront-webshop / AH
  R('upfront-chia-overnight', 'Upfront chiapudding met banaan (avond ervoor)', 'ontbijt', 3, 'upfront-chiapudding 50 p, banaan 115 v, skyr 100 p',
    ["'s Avonds: meng 50 g (3 scoops) met 130 ml water, roeren, 3–5 min laten staan en in een afsluitbaar bakje in de koelkast.", "'s Ochtends: skyr en banaan erop, meenemen kan ook."], { togo: true, prep: true, busyOnly: true }),
  R('upfront-baked-oats-aardbei', 'Upfront baked oats uit de magnetron met aardbeien', 'ontbijt', 3, 'upfront-baked-oats 50 p, aardbeien 100 v, griekse-yoghurt 100 p',
    ['Meng 50 g met 55 ml water en zet 80–90 seconden in de magnetron (600 W).', 'Yoghurt en aardbeien erop.'], { busyOnly: true }),
  R('upfront-milkshake-banaan', 'Upfront eiwit milkshake en een banaan', 'tussendoor', 1, 'upfront-milkshake 330 p, banaan 115 v',
    ['Flesje en banaan in je tas: direct te drinken, geen bereiding.'], { togo: true, busyOnly: true }),
  R('upfront-jerky-appel', 'Upfront beef jerky en een appel', 'tussendoor', 1, 'upfront-jerky 25 p, appel 150 v, rijstwafel 15 c',
    ['Zakje jerky, een appel en twee rijstwafels mee.'], { togo: true, busyOnly: true }),
  R('upfront-reep-pinda-peer', 'Upfront eiwitreep pindakaas en een peer', 'tussendoor', 1, 'upfront-reep-pinda 60 p, peer 170 v',
    ['Stop een reep en een peer in je tas.'], { togo: true, busyOnly: true }),
  R('wrap-milkshake-lunch', 'Wrap met kip en sla + Upfront milkshake', 'lunch', 5, 'wrap 124 c, kipbeleg 45 p, sla 30 v, tomaat 60 v, upfront-milkshake 330 p',
    ['Beleg de wraps met sla, kip en tomaat en rol ze op.', 'Een flesje milkshake erbij: lunch klaar in 5 minuten.'], { togo: true, busyOnly: true }),
]
