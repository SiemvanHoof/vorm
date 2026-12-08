# Design-analyse: inspiratie voor VORM

Aangeleverd: twee afbeeldingen met mockups van een donkere fitness-app (rood/bordeaux).
**Gebruik: inspiratie, geen kopie.** We nemen sfeer, indeling en interactiepatronen over, in VORM's eigen stijl.
Niet overnemen: merknaam/logo, teksten, en foto's van echte personen (VORM gebruikt eigen illustraties).
De afbeeldingen zelf staan bewust niet in deze repository.

Elk punt hieronder = eigen commit. Afvinken in dezelfde commit.

---

## 0. Kleurenpalet (8 december)

Op verzoek van Siem: dezelfde stijl, maar oranje in plaats van bordeauxrood. Tokens: `--accent` #ff7a1a, `--accent-2` #c24e05, gloed `--glow-1/2/3` (#7a3208 → #1a0f09). Rood (`--danger`, `--missed`) alleen voor gemist en weggooien; geel (`--current`) voor bezig; groen voor klaar.

## 1. Algemene stijl

| Wat we zien | Wat VORM ermee doet | Status |
|---|---|---|
| Achtergrond: bijna zwart met diepe rode diagonale vlakken (zacht, groot, schuin) | Achtergrond met schuine oranje lichtbanen | [x] |
| Kaarten: donkergrijs glas, ronde hoeken ~24px, dunne lichte rand | Hebben we al; contrast iets hoger (donkerder vlak, lichtere rand) | [ ] |
| Primaire actie in **verzadigd rood** (Start workout, Done, Create) | Oranje pill-knop `btn-accent` voor de belangrijkste actie per scherm | [x] |
| Secundaire knop: donker glas met dunne rand | Hebben we al | [x] |
| Status-kleuren: groen = voltooid, amber/geel = huidige, rood = gemist | Vast kleurenschema in tokens (`--done`, `--current`, `--missed`) | [x] |
| Kleine hoofdletter-kopjes (`QUICK STATS`, `NEXT WORKOUT`) met ruime letterafstand | Hebben we (`.eyebrow`); overal consequent gebruiken | [ ] |
| Iconen gevuld in de navigatie, label eronder; actieve tab wit | Navigatie-iconen gevuld bij actief, lijn bij inactief | [ ] |

## 2. Welkomstscherm

| Wat we zien | Wat VORM ermee doet | Status |
|---|---|---|
| Hero vult bovenste ~65% tot onder de statusbalk | Hero-illustratie groter, tot bovenrand | [ ] |
| Subtiel raster (dunne lijnen) over de hero | Dun lijnraster over de hero | [ ] |
| Zwevende labels op de hero ("Personalized Plans", "250+ Exercises") | Eigen labels: "Persoonlijk plan", "110+ oefeningen", "139 recepten" | [ ] |
| Groot woordmerk-logo, slogan eronder | VORM-woordmerk groter met eigen logo | [ ] |
| Twee knoppen onder elkaar: licht + donker glas | Hebben we | [x] |

## 3. Vragenlijst (onboarding)

| Wat we zien | Wat VORM ermee doet | Status |
|---|---|---|
| Titel + uitleg gecentreerd bovenaan | Titel en uitleg centreren | [x] |
| Geslacht: twee grote vierkante kaarten met ♂/♀, gekozen = rood gevuld | Grote keuzekaarten met icoon | [x] |
| Lengte: verticale draaiwiel-kiezer, gekozen getal groot in een kader | Draaiwiel-kiezer voor lengte (en leeftijd) | [x] |
| Gewicht: groot getal in kader + horizontale liniaal-schuif | Liniaal-schuif voor gewicht (stappen 0,1 kg) | [x] |
| Doel: chips naast elkaar, gecentreerd, gekozen = rood gevuld | Doel als chips met korte uitleg eronder | [x] |
| Onderaan: ronde terugknop links, "Next →" pill rechts | Navigatie onderaan: ← links, Volgende → rechts | [x] |
| Abonnement/proefperiode-scherm | **Niet overnemen** (VORM is gratis, geen account) | — |

## 4. Home

| Wat we zien | Wat VORM ermee doet | Status |
|---|---|---|
| Begroeting met avatar, naam, "Ready to train?" en bel-icoon | Begroeting met naam (optioneel invullen in Profiel) + initialen-avatar | [x] |
| Kaart "NEXT WORKOUT" met beeld, badge "In 2 days", chips oefeningen/minuten, naam + "Week 3 · Day 3" | Kaart volgende training met spierkaart als beeld, badge "Vandaag / Over 2 dagen", chips | [x] |
| "YOUR TRAINING SUMMARY": weekrij met dagletters en status-bolletjes (✓ groen, maan = rust, rood = gemist) | Weekoverzicht met statusbolletjes per dag (gym, voetbal, rust, gemist) | [x] |
| "3/4 Completed this week" + "85% On Track" | Teller workouts deze week + % op schema | [x] |

## 5. Workout vóór de start

| Wat we zien | Wat VORM ermee doet | Status |
|---|---|---|
| Hero met titel, chips (oefeningen, minuten), grote rode "Start workout"-knop | Sessie-detailscherm met hero, chips en rode startknop | [x] |
| "Week 3 · Day 2" | Week/dag van je schema | [x] |
| Lijst oefeningkaarten met afbeelding, naam, spieren, "4 sets · 8 reps · 70kg · 90s rest" | Oefeningkaarten met spierkaart-afbeelding en samenvatting | [x] |
| Badge "Completed" (groen) op afgeronde oefeningen | Groene badge bij afgeronde oefeningen | [x] |

## 6. Workout-logger

| Wat we zien | Wat VORM ermee doet | Status |
|---|---|---|
| Kop: ronde menuknop (⋮) links, titel, "37:12 · 38%" eronder, **witte ronde vlagknop** rechts | Kop zo indelen; vlagknop wit gevuld | [x] |
| Dunne gesegmenteerde voortgangsbalk (wit) | Hebben we; dunner maken | [x] |
| Oefeningkaart met gekleurde kopstrook: "⚡ Current" (amber) / "Completed" (groen) | Statusstrook per oefening: Bezig / Klaar | [x] |
| Afbeelding: figuur met rood gemarkeerde spieren | **Eigen spierkaart-illustratie** (voor/achter, primair rood, secundair lichter) | [x] |
| ⋮-menu per oefening | Menu met Wisselen, Uitleg, Set toevoegen | [x] |
| Notitie als pill met potlood-icoon en › | Notitie-pill | [x] |
| Kolomkoppen KG/REPS met klein trend-pijltje (groen/rood) | Trendpijl in de kolomkop t.o.v. vorige keer | [x] |
| Cellen als losse afgeronde vakjes; set-type als dropdown "1 WU ⌄" | Settype kiesbaar per set (WU/WRK/DS) via dropdown | [x] |
| Afvinkcirkel: wit gevuld met zwart vinkje als klaar | Afvink-stijl: wit gevuld | [x] |
| Superset-labels A1/B1 met gekleurde bolletjes | Later: supersets (optioneel) | [ ] |
| Rust-balk: "Skip Rest" (onderstreept), grote tijd, "+15 sec" (onderstreept), pauzeknop, uitklapknop ▲ | Rust-balk zo opmaken (tekstknoppen onderstreept) | [x] |
| Uitgeklapt: oefening + "2/3 Sets", "8:42 Exercise" | Uitgeklapte timer met set-teller en tijd van de oefening | [x] |

## 7. Samenvatting na de workout

| Wat we zien | Wat VORM ermee doet | Status |
|---|---|---|
| Hero-kaart met terugknop, titel | Hero met spierkaart van wat je getraind hebt | [x] |
| Chips: ⚡ oefeningen, ⏱ minuten, 🏆 nieuwe PR's, 📈 +% volume, 🏋 totaal kg | Chips met eigen iconen | [x] |
| Witte balk onderaan de hero: "Completed · Nov 16" | "Voltooid · datum"-balk | [x] |
| "Week 3 • Day 2" | Week/dag | [x] |
| "QUICK STATS": horizontaal scrollende kaarten (Total Time, Total Volume + trendicoon) | Quick stats-kaarten | [x] |

## 8. Plan / trainingscyclus

| Wat we zien | Wat VORM ermee doet | Status |
|---|---|---|
| Maandkalender bovenaan met status per dag | Weekbolletjes met status per dag (op Home) | [x] |
| Kaart "Current" cyclus: naam (Hypertrophy), "Week 3 of 6", rode segmenten, "48% completed", start/eind | Cyclus-kaart: "Opbouw" met week X van 6 tot de deload, voortgang en data | [x] |
| Detail: Focus, Volume-trend, Intensiteit (progressie, RPE, herhalingen), Duur, Schema | Cyclus-detail met onze echte regels (RPE 7–9, 6–10 / 10–20 reps, dubbele progressie) | [x] |
| Lijst "All Cycles" met tabs | **Niet nodig**: VORM maakt zelf je cyclus | — |
| "Consistency": raster weken × dagen met ✓ en 🏆 | Consistentie-raster (weken × trainingen), 🏆 bij een PR | [x] |

## 9. Oefeningenbibliotheek

| Wat we zien | Wat VORM ermee doet | Status |
|---|---|---|
| Zoekknop + filterchips per spiergroep (All, Chest, Back…) | Zoeken + filter per spier | [x] |
| Alfabetische lijst met afbeelding, naam, spieren | Lijst met spierkaart-afbeelding | [x] |
| A–Z-index aan de rechterkant | A–Z-snelindex | [x] |

## 10. Eigen toevoegingen (verzoek van Siem)

| Wat | Status |
|---|---|
| Kruiden en smaakmakers als producten, ook in recepten en boodschappenlijst | [x] |
| Afbeeldingen van alle producten: eigen getekende icoontjes, groot en duidelijk (foto's geprobeerd, op verzoek teruggedraaid) | [x] |
| Productenoverzicht: alle producten visueel per categorie | [x] |
| Afbeeldingen bij alle oefeningen | [x] |
| School- en werkdagen: snel ontbijt, lunch en tussendoor om mee te nemen, herinnering de avond ervoor | [x] |
| Upfront-producten (AH en upfront.nl) als handige optie op school- en werkdagen | [x] |

## 11. Stats (stap 6 van de spec)

| Wat | Status |
|---|---|
| Dagelijks wegen + gewichtslijn: bolletjes per weging, lijn = 7-daags gemiddelde | [x] |
| Wekelijkse check vanaf week 3: max. ±150 kcal, uitleg in één zin, nooit onder RMR, waarschuwing bij > 1% per week afvallen | [x] |
| Kracht per oefening (geschatte max per workout) | [x] |
| Sets per spier deze week t.o.v. het schema | [x] |
| Slaap per nacht met adviesband 7–9 uur | [x] |
| Na 4 weken: weken met en zonder uitgaan vergelijken | [x] |
| Metingen (meetlint) en voortgangsfoto's, alleen lokaal | [x] |

## Werkwijze in git

- Elke wijziging, hoe klein ook, is een eigen commit (`feat:`, `fix:`, `style:`, `docs:`, `test:`, `refactor:`).
- Per onderwerp een branch (`feat/…`, `fix/…`, `docs/…`), daarna mergen in `main` met een merge-commit (`--no-ff`), zodat in de geschiedenis zichtbaar blijft wat bij elkaar hoort.
- `main` wordt automatisch gebouwd, getest en gepubliceerd; tests moeten slagen.
