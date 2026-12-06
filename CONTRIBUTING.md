# Werkafspraken

## Branches
- `main` = wat live staat (GitHub Pages). Nooit direct op werken.
- Per onderwerp een branch: `feat/<naam>`, `fix/<naam>`, `style/<naam>`, `docs/<naam>`.
- Klaar? Tests en build moeten slagen, dan mergen met `git merge --no-ff` in `main`.

## Commits
- Elke kleine aanpassing is een eigen commit.
- Berichten in het Nederlands, met een type ervoor:
  - `feat:` nieuwe functie
  - `fix:` foutje opgelost
  - `style:` alleen uiterlijk
  - `refactor:` code anders, gedrag gelijk
  - `test:` tests
  - `docs:` documentatie
- Voorbeeld: `feat(eten): productafbeeldingen in het weekmenu`

## Controle vóór het mergen
```bash
npm test
npm run build
```
