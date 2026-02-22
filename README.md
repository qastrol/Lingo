# Lingo (zelfstandige subapp)

Deze map bevat een **volledig losstaand** Lingo-spel met:

- `host.html` voor de presentator (dashboard)
- `display.html` voor stream/uitzending
- eigen `server.js` + eigen `package.json`

Er wordt niets hergebruikt uit de bestaande Slimste Mens-bestanden.

## Starten

```bash
cd Lingo
npm install
npm start
```

Open daarna:

- Host: `http://localhost:4310/host.html`
- Display: `http://localhost:4310/display.html`

De app gebruikt alleen deze twee HTML-bestanden: `host.html` en `display.html`.

## Vaste spelopbouw

De spelstructuur in dit format staat vast en is niet handmatig aanpasbaar:

- 2x 5-letterwoorden
- 1x Tienletterwoord
- 2x 6-letterwoorden
- 1x Tienletterwoord
- 2x 7-letterwoorden
- 1x 8-letterwoord
- 1x Tienletterwoord
- Finale

## Geïmplementeerde spelregels (focus: t/m 2014)

- Twee teams + muntworp voor startbeurt.
- Lingokaarten met 25 getallen (1-70), met 8 vooraf afgestreepte cijfers.
  - Team A krijgt oneven, Team B even getallen.
- Woordspel met 5 pogingen, beginletter staat vast.
- Kleurfeedback per letter:
  - Rood = juiste letter op juiste plek
  - Geel = juiste letter op verkeerde plek
- Na 5 mislukte pogingen krijgt andere team een 6e poging met bonusletter.
- Laatste woord-modus (7 letters, één kans per beurt, beurtwissel bij fout).
- Ballenbak (1989-2014 stijl): blauw + rood + groen + vraagteken.
  - Groen geeft extra trekking.
  - Rood zorgt voor beurtwissel.
  - Vraagteken streept automatisch een nog open getal op de kaart af.
- Lingo (5 op rij/kolom/diagonaal) levert €100 op en nieuwe kaart.
- Kraken (2008-regel): correct = score verdubbeld, fout = score gehalveerd.
- Finale-flow (vereenvoudigd 2006-2014):
  - finaleteam speelt woorden,
  - aantal opgeloste woorden bepaalt aantal trekkingen in kaartfase.

## Opmerking

De woordenlijst in deze versie is een ingebouwde demo-woordenlijst. Voor productie kun je dit vervangen door een uitgebreide Nederlandse woordenbron.
