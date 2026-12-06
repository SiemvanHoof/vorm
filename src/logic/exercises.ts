/** Oefeningendatabase. Volgorde binnen een bewegingspatroon = voorkeur. */
import type { Equipment, ExerciseKind } from './training'

export type Muscle = 'borst' | 'rug' | 'schouders' | 'biceps' | 'triceps' | 'onderarmen' | 'buik' | 'quads' | 'hamstrings' | 'billen' | 'kuiten'
export const MUSCLE_NAME: Record<Muscle, string> = {
  borst: 'Borst', rug: 'Rug', schouders: 'Schouders', biceps: 'Biceps', triceps: 'Triceps', onderarmen: 'Onderarmen',
  buik: 'Buik', quads: 'Bovenbeen voor', hamstrings: 'Hamstrings', billen: 'Billen', kuiten: 'Kuiten',
}
/** Spieren met een vast weekdoel voor sets (buik krijgt 'core'-sets apart). */
export const VOLUME_MUSCLES: Muscle[] = ['borst', 'rug', 'schouders', 'biceps', 'triceps', 'quads', 'hamstrings', 'billen', 'kuiten']

export type Pattern =
  | 'borst_druk' | 'borst_iso' | 'rug_roeien' | 'rug_verticaal' | 'schouder_druk' | 'schouder_zij' | 'schouder_achter'
  | 'biceps' | 'triceps' | 'squat' | 'hinge' | 'quads_iso' | 'ham_iso' | 'billen' | 'kuiten' | 'buik' | 'onderarm'

export type Need = 'bank' | 'rek' | 'optrekstang' | 'gym'
export type Joint = 'schouder' | 'elleboog' | 'pols' | 'nek' | 'onderrug' | 'heup' | 'knie' | 'enkel'

export interface Exercise {
  id: string
  name: string
  pattern: Pattern
  primary: Muscle[]
  secondary: Muscle[]
  kind: ExerciseKind
  equipment: Equipment
  needs: Need[]
  stress: Joint[]
  uitleg: string
}

type Row = [id: string, name: string, pattern: Pattern, primary: Muscle[], secondary: Muscle[], kind: 'S' | 'I', equipment: Equipment, needs: Need[], stress: Joint[], uitleg: string]
const S = 'S', I = 'I'

const ROWS: Row[] = [
  // Borst – drukken
  ['bankdrukken', 'Bankdrukken (halter)', 'borst_druk', ['borst'], ['triceps', 'schouders'], S, 'halterstang', ['bank', 'rek'], ['schouder', 'pols'], 'Lig op de bank, schouderbladen naar achter en omlaag, voeten plat. Laat de stang rustig zakken tot net onder je borst en druk krachtig omhoog.'],
  ['schuin-bankdrukken', 'Schuin bankdrukken (halter)', 'borst_druk', ['borst'], ['schouders', 'triceps'], S, 'halterstang', ['bank', 'rek'], ['schouder', 'pols'], 'Bank op 30°. Raakt vooral de bovenkant van je borst, belangrijk voor een brede bovenkant.'],
  ['db-bankdrukken', 'Dumbbell bankdrukken', 'borst_druk', ['borst'], ['triceps', 'schouders'], S, 'dumbbell', ['bank'], ['schouder'], 'Zoals bankdrukken, maar met twee dumbbells. Meer bewegingsruimte en elke arm werkt apart.'],
  ['db-schuin-drukken', 'Schuin dumbbell drukken', 'borst_druk', ['borst'], ['schouders', 'triceps'], S, 'dumbbell', ['bank'], ['schouder'], 'Bank op 30°, dumbbells naast je borst laten zakken en omhoog drukken. Topoefening voor de bovenborst.'],
  ['chest-press', 'Chest press (machine)', 'borst_druk', ['borst'], ['triceps', 'schouders'], S, 'machine', ['gym'], [], 'Stabiel en veilig: je kunt dicht bij falen werken zonder spotter. Handgrepen op borsthoogte.'],
  ['smith-schuin', 'Schuin drukken (Smith-machine)', 'borst_druk', ['borst'], ['schouders', 'triceps'], S, 'machine', ['gym', 'bank'], ['schouder'], 'De stang loopt in een rail, dus je kunt je volledig op de borst richten.'],
  ['dips', 'Dips', 'borst_druk', ['borst', 'triceps'], ['schouders'], S, 'lichaamsgewicht', ['gym'], ['schouder'], 'Leun iets voorover om de borst te raken. Zak tot je bovenarmen ongeveer horizontaal zijn.'],
  ['push-up', 'Push-ups', 'borst_druk', ['borst'], ['triceps', 'schouders'], S, 'lichaamsgewicht', [], ['pols'], 'Lichaam in één rechte lijn, borst bijna tot de grond. Te makkelijk? Voeten hoger of een rugzak met gewicht.'],
  ['db-floor-press', 'Floor press (dumbbells)', 'borst_druk', ['borst'], ['triceps'], S, 'dumbbell', [], [], 'Bankdrukken liggend op de grond. Geen bank nodig en vriendelijk voor de schouders.'],
  ['band-push-up', 'Push-ups met elastiek', 'borst_druk', ['borst'], ['triceps', 'schouders'], S, 'elastiek', [], ['pols'], 'Elastiek over je rug en onder je handen: extra weerstand bovenin de beweging.'],
  // Borst – isolatie
  ['kabel-fly', 'Kabel fly', 'borst_iso', ['borst'], [], I, 'kabel', ['gym'], ['schouder'], 'Armen licht gebogen, breng de handgrepen in een boog naar elkaar voor je borst. Voel de rek onderin.'],
  ['pec-deck', 'Pec deck (machine)', 'borst_iso', ['borst'], [], I, 'machine', ['gym'], [], 'Machine-fly: makkelijk zwaar te trainen, ideaal als laatste borstoefening.'],
  ['db-fly', 'Dumbbell fly', 'borst_iso', ['borst'], [], I, 'dumbbell', ['bank'], ['schouder'], 'Op de bank, armen licht gebogen in een grote boog openen en weer sluiten. Niet te diep zakken.'],
  ['kabel-crossover-laag', 'Kabel crossover laag→hoog', 'borst_iso', ['borst'], ['schouders'], I, 'kabel', ['gym'], [], 'Van laag naar hoog bewegen: extra werk voor de bovenborst.'],
  ['band-fly', 'Fly met elastiek', 'borst_iso', ['borst'], [], I, 'elastiek', [], [], 'Elastiek achter je vastmaken en de armen in een boog naar voren brengen.'],
  // Rug – roeien
  ['halter-roeien', 'Roeien (halter)', 'rug_roeien', ['rug'], ['biceps', 'schouders'], S, 'halterstang', [], ['onderrug'], 'Voorovergebogen met rechte rug, stang naar je navel trekken. Bouwt dikte in je rug.'],
  ['db-roeien', 'Eenarmig dumbbell roeien', 'rug_roeien', ['rug'], ['biceps'], S, 'dumbbell', ['bank'], [], 'Knie en hand op de bank, dumbbell naar je heup trekken. Weinig belasting voor de onderrug.'],
  ['kabel-roeien', 'Zittend kabel roeien', 'rug_roeien', ['rug'], ['biceps', 'schouders'], S, 'kabel', ['gym'], [], 'Rechtop zitten, handgreep naar je buik trekken en schouderbladen samenknijpen.'],
  ['machine-roeien', 'Borst-ondersteund roeien (machine)', 'rug_roeien', ['rug'], ['biceps', 'schouders'], S, 'machine', ['gym'], [], 'Borst tegen het kussen: je onderrug rust en je rug werkt volledig.'],
  ['tbar-roeien', 'T-bar roeien', 'rug_roeien', ['rug'], ['biceps'], S, 'halterstang', ['gym'], ['onderrug'], 'Zware roei-oefening voor een dikke middenrug.'],
  ['db-borst-roeien', 'Roeien op schuine bank (dumbbells)', 'rug_roeien', ['rug'], ['biceps', 'schouders'], S, 'dumbbell', ['bank'], [], 'Op je buik op een schuine bank, dumbbells omhoog trekken. Geen belasting voor de onderrug.'],
  ['inverted-row', 'Inverted row', 'rug_roeien', ['rug'], ['biceps'], S, 'lichaamsgewicht', ['optrekstang'], [], 'Onder een stang hangen met je hielen op de grond en je borst naar de stang trekken.'],
  ['band-roeien', 'Roeien met elastiek', 'rug_roeien', ['rug'], ['biceps'], S, 'elastiek', [], [], 'Elastiek voor je vastmaken en naar je buik trekken.'],
  ['kb-roeien', 'Kettlebell roeien', 'rug_roeien', ['rug'], ['biceps'], S, 'kettlebell', [], ['onderrug'], 'Zoals eenarmig dumbbell roeien, met een kettlebell.'],
  // Rug – verticaal
  ['lat-pulldown', 'Lat pulldown', 'rug_verticaal', ['rug'], ['biceps'], S, 'kabel', ['gym'], [], 'Brede greep, stang naar je bovenborst trekken. Maakt je rug breed (V-vorm).'],
  ['optrekken', 'Optrekken (pull-up)', 'rug_verticaal', ['rug'], ['biceps'], S, 'lichaamsgewicht', ['optrekstang'], ['schouder'], 'Bovenhandse greep, kin boven de stang. Lukt het nog niet? Gebruik een elastiek als hulp.'],
  ['chin-up', 'Chin-up', 'rug_verticaal', ['rug', 'biceps'], [], S, 'lichaamsgewicht', ['optrekstang'], ['elleboog'], 'Onderhandse greep: rug én biceps werken hard.'],
  ['machine-pulldown', 'Pulldown (machine)', 'rug_verticaal', ['rug'], ['biceps'], S, 'machine', ['gym'], [], 'Machineversie van de lat pulldown, vaak per arm apart.'],
  ['eenarm-pulldown', 'Eenarmige kabel pulldown', 'rug_verticaal', ['rug'], ['biceps'], S, 'kabel', ['gym'], [], 'Per arm: grote rek bovenin en elleboog naar je heup trekken.'],
  ['straight-arm-pulldown', 'Straight-arm pulldown', 'rug_verticaal', ['rug'], [], I, 'kabel', ['gym'], [], 'Gestrekte armen, stang in een boog naar je bovenbenen. Isoleert je brede rugspier.'],
  ['band-pulldown', 'Pulldown met elastiek', 'rug_verticaal', ['rug'], ['biceps'], S, 'elastiek', [], [], 'Elastiek hoog vastmaken en naar je borst trekken.'],
  ['db-pullover', 'Dumbbell pullover', 'rug_verticaal', ['rug'], ['borst'], I, 'dumbbell', ['bank'], ['schouder'], 'Dumbbell met gestrekte armen achter je hoofd laten zakken en terugbrengen boven je borst.'],
  // Schouders – drukken
  ['db-schouderdrukken', 'Dumbbell schouderdrukken', 'schouder_druk', ['schouders'], ['triceps'], S, 'dumbbell', ['bank'], ['schouder'], 'Zittend met rugleuning, dumbbells van oorhoogte boven je hoofd drukken.'],
  ['militaire-press', 'Military press (halter)', 'schouder_druk', ['schouders'], ['triceps'], S, 'halterstang', ['rek'], ['schouder', 'onderrug'], 'Staand, billen en buik aangespannen, stang van je borst boven je hoofd drukken.'],
  ['machine-schouderpress', 'Shoulder press (machine)', 'schouder_druk', ['schouders'], ['triceps'], S, 'machine', ['gym'], [], 'Stabiele variant, ideaal om zwaar en veilig te drukken.'],
  ['arnold-press', 'Arnold press', 'schouder_druk', ['schouders'], ['triceps'], S, 'dumbbell', [], ['schouder'], 'Begin met de handpalmen naar je toe en draai ze tijdens het drukken naar voren.'],
  ['pike-push-up', 'Pike push-up', 'schouder_druk', ['schouders'], ['triceps'], S, 'lichaamsgewicht', [], ['pols', 'schouder'], 'Billen omhoog (V-vorm), hoofd naar de grond laten zakken tussen je handen.'],
  ['kb-press', 'Kettlebell press', 'schouder_druk', ['schouders'], ['triceps'], S, 'kettlebell', [], ['schouder'], 'Eenarmig boven je hoofd drukken, buik aangespannen.'],
  ['band-press', 'Schouderdrukken met elastiek', 'schouder_druk', ['schouders'], ['triceps'], S, 'elastiek', [], [], 'Op het elastiek staan en boven je hoofd drukken.'],
  // Schouders – zijkant
  ['db-zijwaarts', 'Zijwaarts heffen (dumbbells)', 'schouder_zij', ['schouders'], [], I, 'dumbbell', [], [], 'Armen licht gebogen tot schouderhoogte heffen. Maakt je schouders breed; licht gewicht, strakke techniek.'],
  ['kabel-zijwaarts', 'Kabel zijwaarts heffen', 'schouder_zij', ['schouders'], [], I, 'kabel', ['gym'], [], 'Kabel laag, per arm. Constante spanning over de hele beweging.'],
  ['machine-zijwaarts', 'Lateral raise (machine)', 'schouder_zij', ['schouders'], [], I, 'machine', ['gym'], [], 'Machine voor de zijkant van je schouders, makkelijk dicht bij falen.'],
  ['band-zijwaarts', 'Zijwaarts heffen met elastiek', 'schouder_zij', ['schouders'], [], I, 'elastiek', [], [], 'Op het elastiek staan en zijwaarts heffen.'],
  ['leun-zijwaarts', 'Leunend zijwaarts heffen', 'schouder_zij', ['schouders'], [], I, 'dumbbell', [], [], 'Houd je vast aan een paal en leun weg: meer spanning onderin.'],
  // Schouders – achterkant
  ['reverse-pec-deck', 'Reverse pec deck', 'schouder_achter', ['schouders'], ['rug'], I, 'machine', ['gym'], [], 'Achterstevoren in de pec deck, armen naar achteren openen. Voor de achterkant van je schouders.'],
  ['face-pull', 'Face pull', 'schouder_achter', ['schouders'], ['rug'], I, 'kabel', ['gym'], [], 'Touw op ooghoogte naar je gezicht trekken, ellebogen hoog. Goed voor gezonde schouders.'],
  ['db-reverse-fly', 'Reverse fly (dumbbells)', 'schouder_achter', ['schouders'], ['rug'], I, 'dumbbell', [], [], 'Voorovergebogen, armen zijwaarts openen.'],
  ['band-pull-apart', 'Band pull-apart', 'schouder_achter', ['schouders'], ['rug'], I, 'elastiek', [], [], 'Elastiek voor je borst uit elkaar trekken.'],
  // Biceps
  ['halter-curl', 'Biceps curl (halter)', 'biceps', ['biceps'], ['onderarmen'], I, 'halterstang', [], ['pols', 'elleboog'], 'Ellebogen tegen je zij, stang omhoog krullen zonder te zwaaien.'],
  ['db-curl', 'Dumbbell curl', 'biceps', ['biceps'], ['onderarmen'], I, 'dumbbell', [], [], 'Draai je pink omhoog tijdens het krullen voor extra bicepswerk.'],
  ['hamer-curl', 'Hamer curl', 'biceps', ['biceps', 'onderarmen'], [], I, 'dumbbell', [], [], 'Duimen omhoog. Maakt je armen dikker van opzij.'],
  ['schuine-curl', 'Curl op schuine bank', 'biceps', ['biceps'], [], I, 'dumbbell', ['bank'], [], 'Achterover op een schuine bank: grote rek op de biceps.'],
  ['kabel-curl', 'Kabel curl', 'biceps', ['biceps'], [], I, 'kabel', ['gym'], [], 'Constante spanning, ook bovenin de beweging.'],
  ['preacher-curl', 'Preacher curl (machine)', 'biceps', ['biceps'], [], I, 'machine', ['gym'], ['elleboog'], 'Armen op het kussen: geen valsspelen mogelijk.'],
  ['band-curl', 'Curl met elastiek', 'biceps', ['biceps'], [], I, 'elastiek', [], [], 'Op het elastiek staan en krullen.'],
  // Triceps
  ['pushdown', 'Triceps pushdown', 'triceps', ['triceps'], [], I, 'kabel', ['gym'], [], 'Ellebogen vast tegen je zij, handgreep omlaag duwen tot je armen gestrekt zijn.'],
  ['overhead-kabel', 'Overhead kabel extension', 'triceps', ['triceps'], [], I, 'kabel', ['gym'], ['elleboog'], 'Boven je hoofd strekken: de lange kop van je triceps krijgt een grote rek.'],
  ['skull-crusher', 'Skull crusher', 'triceps', ['triceps'], [], I, 'halterstang', ['bank'], ['elleboog'], 'Liggend, stang naar je voorhoofd laten zakken en weer strekken.'],
  ['db-overhead', 'Dumbbell overhead extension', 'triceps', ['triceps'], [], I, 'dumbbell', [], ['elleboog'], 'Eén dumbbell met twee handen achter je hoofd laten zakken en strekken.'],
  ['close-grip', 'Close-grip bankdrukken', 'triceps', ['triceps'], ['borst'], S, 'halterstang', ['bank', 'rek'], ['pols'], 'Bankdrukken met een smalle greep: zware oefening voor de triceps.'],
  ['bank-dips', 'Dips op een bank', 'triceps', ['triceps'], [], I, 'lichaamsgewicht', ['bank'], ['schouder'], 'Handen op de bank achter je, zakken en omhoog drukken.'],
  ['band-pushdown', 'Pushdown met elastiek', 'triceps', ['triceps'], [], I, 'elastiek', [], [], 'Elastiek hoog vastmaken en omlaag duwen.'],
  ['machine-triceps', 'Triceps machine', 'triceps', ['triceps'], [], I, 'machine', ['gym'], [], 'Machine voor triceps-extensions, stabiel en makkelijk te doseren.'],
  // Benen – squat
  ['squat', 'Squat (halter)', 'squat', ['quads', 'billen'], ['hamstrings'], S, 'halterstang', ['rek'], ['knie', 'onderrug'], 'Stang op je bovenrug, borst trots, zak tot je dijen minstens horizontaal zijn. Knieën in de richting van je tenen.'],
  ['leg-press', 'Leg press', 'squat', ['quads', 'billen'], [], S, 'machine', ['gym'], ['knie'], 'Voeten op heupbreedte, zak zo diep als je onderrug plat blijft.'],
  ['hack-squat', 'Hack squat', 'squat', ['quads'], ['billen'], S, 'machine', ['gym'], ['knie'], 'Machinesquat met veel focus op de voorkant van je bovenbenen.'],
  ['goblet-squat', 'Goblet squat', 'squat', ['quads', 'billen'], [], S, 'dumbbell', [], ['knie'], 'Dumbbell voor je borst, diep zakken met rechte rug. Ideaal om de squat te leren.'],
  ['bulgarian', 'Bulgarian split squat', 'squat', ['quads', 'billen'], [], S, 'dumbbell', ['bank'], ['knie'], 'Achterste voet op de bank, zak recht naar beneden. Zwaar maar heel effectief.'],
  ['front-squat', 'Front squat', 'squat', ['quads'], ['billen'], S, 'halterstang', ['rek'], ['knie', 'pols'], 'Stang voor op je schouders, rechtop zakken.'],
  ['lunges', 'Walking lunges', 'squat', ['quads', 'billen'], ['hamstrings'], S, 'dumbbell', [], ['knie'], 'Grote stappen naar voren, achterste knie bijna tot de grond.'],
  ['smith-squat', 'Squat (Smith-machine)', 'squat', ['quads', 'billen'], [], S, 'machine', ['gym'], ['knie'], 'Squat in een rail: stabiel, voeten iets naar voren.'],
  ['split-squat', 'Split squat (lichaamsgewicht)', 'squat', ['quads', 'billen'], [], S, 'lichaamsgewicht', [], ['knie'], 'Eén been voor, één achter, recht naar beneden zakken.'],
  ['kb-goblet', 'Goblet squat (kettlebell)', 'squat', ['quads', 'billen'], [], S, 'kettlebell', [], ['knie'], 'Kettlebell voor je borst, diep zakken.'],
  // Benen – hinge
  ['rdl', 'Roemeense deadlift (halter)', 'hinge', ['hamstrings', 'billen'], ['rug'], S, 'halterstang', [], ['onderrug'], 'Knieën licht gebogen, heupen naar achteren duwen tot je rek in je hamstrings voelt. Rug blijft recht.'],
  ['db-rdl', 'Roemeense deadlift (dumbbells)', 'hinge', ['hamstrings', 'billen'], [], S, 'dumbbell', [], ['onderrug'], 'Zelfde beweging met dumbbells langs je benen.'],
  ['deadlift', 'Deadlift', 'hinge', ['hamstrings', 'billen'], ['rug', 'quads', 'onderarmen'], S, 'halterstang', [], ['onderrug'], 'Stang van de grond tillen met rechte rug. Zware basisoefening; begin licht.'],
  ['kb-swing', 'Kettlebell swing', 'hinge', ['billen', 'hamstrings'], [], S, 'kettlebell', [], ['onderrug'], 'Explosief vanuit je heupen de kettlebell naar borsthoogte zwaaien.'],
  ['back-extension', '45° back extension', 'hinge', ['billen', 'hamstrings'], [], S, 'machine', ['gym'], [], 'Op de schuine bank vanuit je heupen omhoog komen.'],
  ['eenbenige-rdl', 'Eenbenige RDL', 'hinge', ['hamstrings', 'billen'], [], S, 'dumbbell', [], [], 'Op één been voorover kantelen. Ook goed voor je balans (voetbal!).'],
  ['band-good-morning', 'Good morning met elastiek', 'hinge', ['hamstrings', 'billen'], [], S, 'elastiek', [], ['onderrug'], 'Elastiek achter je nek, heupen naar achteren duwen.'],
  // Benen – isolatie
  ['leg-extension', 'Leg extension', 'quads_iso', ['quads'], [], I, 'machine', ['gym'], ['knie'], 'Zittend je benen strekken. Isoleert de voorkant van je bovenbenen.'],
  ['sissy-squat', 'Sissy squat', 'quads_iso', ['quads'], [], I, 'lichaamsgewicht', [], ['knie'], 'Achterover leunen terwijl je knieën naar voren gaan. Houd je ergens aan vast.'],
  ['reverse-nordic', 'Reverse nordic', 'quads_iso', ['quads'], [], I, 'lichaamsgewicht', [], ['knie'], 'Op je knieën, rechte lijn van knie tot hoofd en langzaam achterover leunen.'],
  ['liggende-leg-curl', 'Liggende leg curl', 'ham_iso', ['hamstrings'], [], I, 'machine', ['gym'], [], 'Op je buik, hielen naar je billen buigen.'],
  ['zittende-leg-curl', 'Zittende leg curl', 'ham_iso', ['hamstrings'], [], I, 'machine', ['gym'], [], 'Zittend buigen: door de rek in de heup iets effectiever dan liggend.'],
  ['nordic-curl', 'Nordic curl', 'ham_iso', ['hamstrings'], [], I, 'lichaamsgewicht', [], ['knie'], 'Op je knieën, enkels vast, langzaam voorover zakken. Beschermt voetballers tegen hamstringblessures.'],
  ['slider-curl', 'Leg curl met handdoek', 'ham_iso', ['hamstrings'], ['billen'], I, 'lichaamsgewicht', [], [], 'Op je rug, hielen op een handdoek op gladde vloer, heupen omhoog en hielen naar je toe trekken.'],
  ['band-leg-curl', 'Leg curl met elastiek', 'ham_iso', ['hamstrings'], [], I, 'elastiek', [], [], 'Op je buik, elastiek om je enkels, hielen naar je billen.'],
  // Billen
  ['hip-thrust', 'Hip thrust (halter)', 'billen', ['billen'], ['hamstrings'], S, 'halterstang', ['bank'], [], 'Schouders tegen de bank, stang op je heupen, heupen omhoog duwen en bovenin knijpen.'],
  ['glute-bridge', 'Glute bridge', 'billen', ['billen'], ['hamstrings'], I, 'lichaamsgewicht', [], [], 'Op je rug, voeten plat, heupen omhoog duwen.'],
  ['hip-thrust-machine', 'Hip thrust (machine)', 'billen', ['billen'], [], S, 'machine', ['gym'], [], 'Machineversie van de hip thrust, snel in te stellen.'],
  ['kabel-kickback', 'Kabel kickback', 'billen', ['billen'], [], I, 'kabel', ['gym'], [], 'Kabel aan je enkel, been naar achteren duwen.'],
  ['db-hip-thrust', 'Hip thrust (dumbbell)', 'billen', ['billen'], ['hamstrings'], I, 'dumbbell', ['bank'], [], 'Hip thrust met een dumbbell op je heupen.'],
  ['abductor', 'Abductor machine', 'billen', ['billen'], [], I, 'machine', ['gym'], ['heup'], 'Benen naar buiten duwen: traint de zijkant van je billen.'],
  // Kuiten
  ['staand-kuit', 'Staand kuitheffen (machine)', 'kuiten', ['kuiten'], [], I, 'machine', ['gym'], ['enkel'], 'Diep zakken voor een grote rek, even pauzeren onderin en omhoog komen op je tenen.'],
  ['zittend-kuit', 'Zittend kuitheffen', 'kuiten', ['kuiten'], [], I, 'machine', ['gym'], ['enkel'], 'Zittend met gebogen knieën: raakt de diepere kuitspier.'],
  ['leg-press-kuit', 'Kuitheffen op de leg press', 'kuiten', ['kuiten'], [], I, 'machine', ['gym'], ['enkel'], 'Alleen je voorvoeten op het platform en duwen met je enkels.'],
  ['db-kuit', 'Eenbenig kuitheffen (dumbbell)', 'kuiten', ['kuiten'], [], I, 'dumbbell', [], ['enkel'], 'Op een traptree, dumbbell in de hand, diep zakken en omhoog.'],
  ['lb-kuit', 'Kuitheffen (lichaamsgewicht)', 'kuiten', ['kuiten'], [], I, 'lichaamsgewicht', [], ['enkel'], 'Op een traptree, langzaam zakken en omhoog. Eenbenig is zwaarder.'],
  // Buik / core
  ['kabel-crunch', 'Kabel crunch', 'buik', ['buik'], [], I, 'kabel', ['gym'], [], 'Geknield, touw bij je hoofd, je ribben naar je bekken krullen.'],
  ['hanging-knee-raise', 'Hangend knieën heffen', 'buik', ['buik'], [], I, 'lichaamsgewicht', ['optrekstang'], [], 'Aan een stang hangen en je knieën naar je borst trekken zonder te zwaaien.'],
  ['plank', 'Plank', 'buik', ['buik'], [], I, 'lichaamsgewicht', [], [], 'Op je onderarmen, lichaam in één rechte lijn. Reps = seconden.'],
  ['dead-bug', 'Dead bug', 'buik', ['buik'], [], I, 'lichaamsgewicht', [], [], 'Op je rug, onderrug plat tegen de grond, tegenovergestelde arm en been uitstrekken.'],
  ['reverse-crunch', 'Reverse crunch', 'buik', ['buik'], [], I, 'lichaamsgewicht', [], [], 'Op je rug, je bekken optillen richting je borst.'],
  ['pallof', 'Pallof press', 'buik', ['buik'], [], I, 'kabel', ['gym'], [], 'Zijwaarts naast de kabel, handgreep recht voor je uit duwen zonder te draaien.'],
  ['band-pallof', 'Pallof press met elastiek', 'buik', ['buik'], [], I, 'elastiek', [], [], 'Zoals de pallof press, met een elastiek.'],
  ['side-plank', 'Zijplank', 'buik', ['buik'], [], I, 'lichaamsgewicht', [], ['schouder'], 'Op één onderarm, lichaam recht. Reps = seconden per kant.'],
  ['crunch', 'Crunch', 'buik', ['buik'], [], I, 'lichaamsgewicht', [], ['nek'], 'Op je rug, schouders van de grond krullen. Trek niet aan je nek.'],
  // Onderarmen
  ['pols-curl', 'Pols curl', 'onderarm', ['onderarmen'], [], I, 'dumbbell', [], ['pols'], 'Onderarmen op je bovenbenen, dumbbell alleen met je pols omhoog krullen.'],
  ['reverse-curl', 'Reverse curl', 'onderarm', ['onderarmen'], ['biceps'], I, 'halterstang', [], ['pols'], 'Curl met bovenhandse greep.'],
  ['farmers-walk', "Farmer's walk", 'onderarm', ['onderarmen'], [], I, 'dumbbell', [], [], 'Zware dumbbells vasthouden en lopen. Reps = meters of seconden.'],
  ['dead-hang', 'Dead hang', 'onderarm', ['onderarmen'], [], I, 'lichaamsgewicht', ['optrekstang'], ['schouder'], 'Zo lang mogelijk aan een stang hangen. Reps = seconden.'],
]

export const EXERCISES: Exercise[] = ROWS.map(([id, name, pattern, primary, secondary, k, equipment, needs, stress, uitleg]) => ({
  id, name, pattern, primary, secondary, kind: k === 'S' ? 'samengesteld' : 'isolatie', equipment, needs, stress, uitleg,
}))

export const EXERCISE_BY_ID: Record<string, Exercise> = Object.fromEntries(EXERCISES.map((e) => [e.id, e]))

/** Wat iemand beschikbaar heeft. */
export interface Available { gym: boolean; equipment: Set<Equipment>; bank: boolean; rek: boolean; optrekstang: boolean }

export function availableFrom(location: 'gym' | 'thuis' | null, homeEquipment: string[]): Available {
  if (location !== 'thuis') return { gym: true, equipment: new Set(['halterstang', 'dumbbell', 'machine', 'kabel', 'lichaamsgewicht', 'kettlebell', 'elastiek']), bank: true, rek: true, optrekstang: true }
  const has = (s: string) => homeEquipment.includes(s)
  const eq = new Set<Equipment>(['lichaamsgewicht'])
  if (has('Dumbbells')) eq.add('dumbbell')
  if (has('Halterstang + rek')) eq.add('halterstang')
  if (has('Elastieken')) eq.add('elastiek')
  if (has('Kettlebell')) eq.add('kettlebell')
  return { gym: false, equipment: eq, bank: has('Bank'), rek: has('Halterstang + rek'), optrekstang: has('Optrekstang') }
}

export function canDo(e: Exercise, a: Available): boolean {
  if (!a.equipment.has(e.equipment)) return false
  return e.needs.every((n) => (n === 'gym' ? a.gym : a[n]))
}

const JOINT_OF_INJURY: Record<string, Joint> = {
  Schouder: 'schouder', Elleboog: 'elleboog', Pols: 'pols', Nek: 'nek', Onderrug: 'onderrug', Heup: 'heup', Knie: 'knie', Enkel: 'enkel',
}
export const injuredJoints = (injuries: string[]): Joint[] =>
  injuries.map((i) => JOINT_OF_INJURY[i]).filter((j): j is Joint => !!j)

/** Oefeningen voor een patroon die iemand kan doen; blessure-vriendelijke eerst. */
export function candidates(pattern: Pattern, a: Available, injured: Joint[] = []): Exercise[] {
  const ok = EXERCISES.filter((e) => e.pattern === pattern && canDo(e, a))
  const safe = ok.filter((e) => !e.stress.some((j) => injured.includes(j)))
  return safe.length ? safe : ok
}

/** Alternatieven: zelfde spier en zelfde materiaal eerst, daarna zelfde spier met ander beschikbaar materiaal. */
export function alternatives(ex: Exercise, a: Available, injured: Joint[] = []): Exercise[] {
  const sameMuscle = EXERCISES.filter((e) => e.id !== ex.id && canDo(e, a) && e.primary[0] === ex.primary[0])
  const notHurting = (e: Exercise) => !e.stress.some((j) => injured.includes(j))
  const score = (e: Exercise) => (e.equipment === ex.equipment ? 0 : 2) + (e.pattern === ex.pattern ? 0 : 1) + (notHurting(e) ? 0 : 4)
  return sameMuscle.sort((x, y) => score(x) - score(y))
}
