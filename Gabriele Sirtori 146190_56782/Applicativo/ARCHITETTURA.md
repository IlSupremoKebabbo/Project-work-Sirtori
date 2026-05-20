# Architettura — Applicativo TypeScript

## Panoramica

Versione TypeScript del modulo di prenotazione. Compilata con `tsc` in JS puro,
caricata senza `type="module"` per compatibilità con protocollo `file:///`.

Copre solo la pagina di prenotazione + generazione ricevuta PDF.
Le pagine Home, Prezzi e Storico prenotazioni sono gestite dalla controparte
vanilla (`autonoleggio-vanilla/`) e riutilizzano lo stesso `localStorage`.

---

## Struttura directory

```
Applicativo/
├── src/
│   ├── prenotazione.ts       # Logica prenotazione + PDF
│   └── jspdf-global.d.ts     # Type declarations per jsPDF CDN
├── dist/
│   └── prenotazione.js       # Compilato da tsc
├── prenotazione.html         # Pagina prenotazione
├── tsconfig.json
├── package.json
└── ARCHITETTURA.md
```

---

## Build

```bash
npm run build    # tsc → produce dist/prenotazione.js
```

Configurazione `tsconfig.json`:
- Target: ES2020
- Module: ES2020
- Strict: true
- rootDir: `src/`, outDir: `dist/`

---

## Flusso di esecuzione

1. `prenotazione.html` carica:
   - `style.css` dalla cartella vanilla
   - `jspdf.umd.min.js` da CDN
   - `dist/prenotazione.js` (defer)
2. `bootstrapPagina()` si avvia al `DOMContentLoaded` (o subito se già caricato)
3. Se esiste `#form-prenotazione` → avvia `initFormPrenotazione()`

---

## Interfacce TypeScript

```typescript
interface Tariffa {
  value: string;
  label: string;
  etaMin: number;
  prezzoGiorno: number;
  descrizione: string;
}

interface PreventivoCalcolato {
  prezzoBase: number;
  sconto: number;
  scontoPerc: number;
  totale: number;
  tariffa: Tariffa;
}

interface UltimaConferma {
  id: string;
  numero: string;
  nome: string;
  eta: number;
  giorni: number;
  veicolo: string;
  veicoloLabel: string;
  prezzoBase: number;
  sconto: number;
  scontoPerc: number;
  totale: number;
  data: string;
}
```

---

## Dati e storage (condivisi con versione vanilla)

### Tariffe (TARIFFE)

| Veicolo    | Prezzo/giorno | Età minima |
|------------|--------------|------------|
| Utilitaria | €35          | 21         |
| Berlina    | €55          | 21         |
| SUV        | €85          | 25         |
| Sportiva   | €140         | 25         |

### Sconti per durata

| Giorni | Sconto |
|--------|--------|
| 1–2    | 0%     |
| 3–6    | 5%     |
| 7–13   | 10%    |
| 14+    | 15%    |

### Storage

`localStorage` chiave `autonoleggio:prenotazioni` — letta/scritta con `caricaPrenotazioni()` / `salvaPrenotazione()`.

---

## Funzioni principali (`prenotazione.ts`)

| Funzione | Ruolo |
|----------|-------|
| `formatEuro()` | Formatta importo in EUR (it-IT) |
| `scontoPerGiorni()` | Calcola percentuale sconto |
| `calcolaPreventivo()` | Calcola prezzo base, sconto e totale |
| `caricaPrenotazioni()` | Legge array da localStorage |
| `salvaPrenotazione()` | Aggiunge prenotazione in testa all'array |
| `initFormPrenotazione()` | Setup form, eventi, validazione |
| `generaPDF()` | Genera ricevuta PDF con jsPDF |
| `bootstrapPagina()` | Init all'avvio (anno footer + form) |

---

## Pagina HTML (`prenotazione.html`)

- Form con campi: Nome, Età, Giorni, Veicolo (select)
- Pulsante "Conferma prenotazione"
- Messaggio di feedback (ok/errore)
- Pulsante "Scarica ricevuta PDF" (hidden finché non c'è una conferma)
- Footer con anno dinamico

---

## jsPDF

Caricato da CDN come UMD (`window.jspdf`). Le dichiarazioni TypeScript
sono definite in `jspdf-global.d.ts` con un set minimo di metodi usati.

```typescript
declare global {
  interface Window {
    jspdf?: {
      jsPDF: new (...args: unknown[]) => JsPdfDoc;
    };
  }
}
```

---

## Differenze dalla versione vanilla

| Aspetto | Vanilla | TypeScript |
|---------|---------|------------|
| Tipizzazione | Nessuna | Interfacce + strict mode |
| Pagine gestite | 3 (home, prezzi, storico) + prenotazione | Solo prenotazione |
| Dispatch pagine | Manuale su DOMContentLoaded | Idem (stessa logica) |
| PDF | jsPDF CDN | jsPDF CDN + type declarations |
| CRUD storico | Sì | No (solo vanilla) |
| Anti-XSS | `escapeHtml()` | Non necessario (nessuna tabella) |
