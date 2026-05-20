# AutoNoleggio — Applicativo TypeScript

Modulo di prenotazione noleggio auto scritto in TypeScript e compilato in JavaScript.

## Build

```bash
cd Applicativo
npm install
npm run build     # tsc → produce dist/prenotazione.js
```

## Pagina

Apri `prenotazione.html` nel browser (non serve server web).

## Dipendenze

- **TypeScript 5.7** (devDependency)
- **jsPDF 2.5.1** (CDN) — generazione ricevuta PDF

## Storage

I dati sono salvati in `localStorage` chiave `autonoleggio:prenotazioni`,
in comune con la versione vanilla (`autonoleggio-vanilla/`).
