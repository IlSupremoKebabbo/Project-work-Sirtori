# Architettura — Sito HTML (Vanilla)

## Panoramica

Sito statico HTML/CSS/JS. Tre pagine, un unico foglio di stile, un unico script JS
che gestisce tutte le viste tramite dispatch su `DOMContentLoaded`.

---

## Struttura directory

```
autonoleggio-vanilla/
├── index.html           # Home page
├── prezzi.html          # Pagina tariffe e sconti
├── prenotazioni.html    # Storico prenotazioni
├── script.js            # JS unico per tutte le pagine
├── style.css            # Stili globali
└── ARCHITETTURA.md
```

---

## Flusso di navigazione

```
index.html ──→ prezzi.html
    │
    └──→ ../Applicativo/prenotazione.html  (versione TypeScript)
              │
              └──→ prenotazioni.html  (ritorno alla lista vanilla)
```

---

## Inizializzazione (`script.js`)

Il file `script.js` contiene tutto il codice. Su `DOMContentLoaded`:

- **Se esiste `#form-prenotazione`** → avvia `initFormPrenotazione()` (form + PDF)
- **Se esiste `#tabella-prezzi`** → avvia `initPaginaPrezzi()` (griglia tariffe + tabella costi)
- **Se esiste `#contenitore-elenco`** → avvia `initPaginaElenco()` (storico CRUD)

---

## Dati e storage

### Tariffe (TARIFFE)

Array costante di 4 veicoli:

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

`localStorage` chiave `autonoleggio:prenotazioni` — array JSON.

### Modello dato

```
{
  id, numero, nome, eta, giorni,
  veicolo, veicoloLabel,
  prezzoBase, sconto, scontoPerc, totale,
  data         // ISO string
}
```

---

## Pagine

### 1. Home (`index.html`)
- Hero section con CTA "Prenota ora"
- Tre card descrittive (Flotta moderna, Tariffe chiare, Prenotazione online)

### 2. Prezzi (`prezzi.html`)
- Griglia tariffe generata dinamicamente
- Tabella riepilogativa costi per 1/3/7/14 giorni con sconti applicati
- Legenda sconti

### 3. Storico prenotazioni (`prenotazioni.html`)
- Tabella con tutte le prenotazioni da localStorage
- Pulsante "Elimina" per riga
- Pulsante "Svuota elenco"
- Stato vuoto con link alla prenotazione

---

## Dipendenze

- **jsPDF 2.5.1** (CDN) — solo sulla pagina prenotazione
- Nessun framework, nessun bundler, nessun modulo ES

---

## Anti-XSS

Funzione `escapeHtml()` usata per i valori utente nelle tabelle.
