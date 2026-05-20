# AutoNoleggio — Sito HTML (Vanilla)

Sito statico per la gestione di prenotazioni di noleggio auto, realizzato con HTML, CSS e JavaScript puri.

## Pagine

| Pagina | File | Descrizione |
|--------|------|-------------|
| Home | `index.html` | Landing page con hero e CTA |
| Prezzi | `prezzi.html` | Tabella tariffe e sconti per durata |
| Storico | `prenotazioni.html` | Elenco prenotazioni con elimina/svuota |
| Prenotazione | `../Applicativo/prenotazione.html` | Modulo prenotazione (versione TypeScript) |

## Come eseguire

Apri un qualsiasi file `.html` con il browser. Non serve un server web.

## Dipendenze

- jsPDF 2.5.1 (CDN) — solo nella pagina prenotazione (Applicativo)

## Storage

I dati sono salvati in `localStorage` chiave `autonoleggio:prenotazioni`.
