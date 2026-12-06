# VORM — training & voeding

Persoonlijke fitness- en voedingsapp (PWA) voor je telefoon. Alle data blijft lokaal op je toestel (IndexedDB), er is geen account.

**Stand:** stap 1 van 7 — projectopzet, PWA, automatisch publiceren, designsysteem en lege tabs.

---

## 1. Repository aanmaken op GitHub

1. Ga naar <https://github.com/new>.
2. **Repository name:** `vorm` (heet hij anders? Pas dan `REPO` bovenin `vite.config.ts` aan naar exact dezelfde naam).
3. Zet hem op **Public** (GitHub Pages is gratis voor openbare repositories). Je data staat er niet in, die blijft op je telefoon.
4. Vink **niets** aan bij README, .gitignore of license → **Create repository**.

## 2. Code pushen

Pak de zip uit, open een terminal in de map `vorm` en voer dit uit (vervang `JOUW-NAAM` door je GitHub-gebruikersnaam):

```bash
git init -b main
git add .
git commit -m "Stap 1: projectopzet, PWA en designsysteem"
git remote add origin https://github.com/JOUW-NAAM/vorm.git
git push -u origin main
```

> Geen terminal? Op de lege repository-pagina kun je ook **uploading an existing file** kiezen en alle bestanden erin slepen, **inclusief de map `.github`** (die is op Mac/Windows soms verborgen: Mac → Cmd+Shift+. ; Windows → Beeld → Verborgen items).

## 3. GitHub Pages aanzetten

1. In je repository: **Settings → Pages**.
2. Bij **Build and deployment → Source** kies je **GitHub Actions**.
3. Ga naar het tabblad **Actions**. De workflow *Bouwen en publiceren* draait (tests → build → publiceren). Staat hij er nog niet? Klik op de workflow en dan op **Run workflow**.
4. Na ±1 minuut staat de app op `https://JOUW-NAAM.github.io/vorm/`.

Elke `git push` naar `main` bouwt en publiceert daarna automatisch. Faalt een test, dan wordt er niets gepubliceerd.

## 4. Installeren op je telefoon

**iPhone (Safari)**
1. Open `https://JOUW-NAAM.github.io/vorm/` in **Safari** (niet Chrome).
2. Tik op **Deel** (vierkant met pijl omhoog).
3. Kies **Zet op beginscherm** → **Voeg toe**.
4. Open VORM vanaf je beginscherm: hij draait schermvullend en werkt ook offline.

**Android (Chrome)**
1. Open de link in **Chrome**.
2. Tik op **⋮** → **App installeren** (of **Toevoegen aan startscherm**).
3. Bevestig. VORM staat nu tussen je apps.

**Updates:** na een nieuwe push haalt de app de nieuwe versie automatisch op. Zie je hem nog niet, sluit de app dan helemaal af en open hem opnieuw.

---

## Lokaal ontwikkelen

Je hebt [Node.js 22](https://nodejs.org) nodig.

```bash
npm install
npm run dev      # start op http://localhost:5173/vorm/ (ook bereikbaar vanaf je telefoon op hetzelfde wifi)
npm test         # rekenlogica-tests (Vitest)
npm run build    # productie-build in /dist
```

## Structuur

```
src/
  index.css          designsysteem: kleuren, glas-kaarten, knoppen, chips, navigatie
  App.tsx            welkomstscherm + 5 tabs (Home, Plan, Train, Stats, Profiel)
  db.ts              lokale database (Dexie) + export/import als JSON
  components/        TabBar, iconen, hero-illustratie, UI-bouwstenen
  screens/           één bestand per scherm
  logic/             losse rekenfuncties + tests (*.test.ts)
.github/workflows/   automatisch bouwen en publiceren naar GitHub Pages
```

## Designsysteem (kort)

| Token | Waarde |
|---|---|
| Basis | `#0D0D0F` |
| Bordeaux-gradient | `#6B0F14 → #1A0A0B` |
| Accent | `#E0303A` |
| Glas-kaart | wit 7%, `backdrop-filter: blur`, rand wit 10%, radius 24px |
| Knoppen | pill; primair bijna wit met donkere tekst, secundair donker glas |
| Tikvlak | minimaal 44px |
| Fonts | Montserrat (koppen), Inter (tekst), lokaal meegeleverd zodat ze offline werken |

*VORM is geen medisch advies.*
