/* =========================================================
   AutoNoleggio — pagina prenotazione (Applicativo / TypeScript)
   Stesso comportamento di autonoleggio-vanilla/script.js per questa vista.
   ========================================================= */

interface Tariffa {
  readonly value: string;
  readonly label: string;
  readonly etaMin: number;
  readonly prezzoGiorno: number;
  readonly descrizione: string;
}

interface PreventivoCalcolato {
  readonly prezzoBase: number;
  readonly sconto: number;
  readonly scontoPerc: number;
  readonly totale: number;
  readonly tariffa: Tariffa;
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

const TARIFFE: Tariffa[] = [
  { value: "utilitaria", label: "Utilitaria", etaMin: 21, prezzoGiorno: 35, descrizione: "Ideale per la città, consumi contenuti." },
  { value: "berlina", label: "Berlina", etaMin: 21, prezzoGiorno: 55, descrizione: "Comfort e spazio per lunghi viaggi." },
  { value: "suv", label: "SUV", etaMin: 25, prezzoGiorno: 85, descrizione: "Versatilità e capacità di carico (min. 25 anni)." },
  { value: "sportiva", label: "Sportiva", etaMin: 25, prezzoGiorno: 140, descrizione: "Prestazioni elevate per chi cerca emozioni (min. 25 anni)." },
];

const STORAGE_KEY = "autonoleggio:prenotazioni";

function formatEuro(n: number): string {
  return n.toLocaleString("it-IT", { style: "currency", currency: "EUR" });
}

function scontoPerGiorni(giorni: number): number {
  if (giorni >= 14) return 0.15;
  if (giorni >= 7) return 0.10;
  if (giorni >= 3) return 0.05;
  return 0;
}

function calcolaPreventivo(veicoloValue: string, giorni: number): PreventivoCalcolato {
  const t = TARIFFE.find((v) => v.value === veicoloValue)!;
  const prezzoBase = t.prezzoGiorno * giorni;
  const scontoPerc = scontoPerGiorni(giorni);
  const sconto = prezzoBase * scontoPerc;
  return { prezzoBase, sconto, scontoPerc, totale: prezzoBase - sconto, tariffa: t };
}

function caricaPrenotazioni(): UltimaConferma[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as unknown;
    return Array.isArray(arr) ? (arr as UltimaConferma[]) : [];
  } catch {
    return [];
  }
}

function salvaPrenotazione(p: UltimaConferma): void {
  const tutte = caricaPrenotazioni();
  tutte.unshift(p);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tutte));
}

function initFormPrenotazione(): void {
  const form = document.getElementById("form-prenotazione");
  const selVeic = document.getElementById("veicolo") as HTMLSelectElement | null;
  const msg = document.getElementById("messaggio");
  const btnPdf = document.getElementById("btn-pdf") as HTMLButtonElement | null;

  if (!form || !selVeic || !msg || !btnPdf) return;

  /** Riferimento locale: TypeScript non mantiene il restringimento in funzioni annidate che catturano `msg`. */
  const elementoMessaggio = msg;

  selVeic.innerHTML = TARIFFE.map((v) => {
    const etaTxt = v.etaMin > 21 ? ` (min. ${v.etaMin} anni)` : "";
    return `<option value="${v.value}">${v.label} — ${formatEuro(v.prezzoGiorno)}/giorno${etaTxt}</option>`;
  }).join("");

  let ultimaConferma: UltimaConferma | null = null;

  function mostraMessaggio(testo: string, tipo: string): void {
    elementoMessaggio.textContent = testo;
    elementoMessaggio.className = "alert " + tipo;
    elementoMessaggio.hidden = false;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    btnPdf.hidden = true;
    ultimaConferma = null;

    const nomeEl = document.getElementById("nome") as HTMLInputElement | null;
    const etaEl = document.getElementById("eta") as HTMLInputElement | null;
    const giorniEl = document.getElementById("giorni") as HTMLInputElement | null;
    if (!nomeEl || !etaEl || !giorniEl) return;

    const nome = nomeEl.value.trim();
    const eta = parseInt(etaEl.value, 10);
    const giorni = parseInt(giorniEl.value, 10);
    const veic = selVeic.value;

    if (!nome) {
      return mostraMessaggio("Inserire il nome cliente", "errore");
    }
    if (isNaN(eta) || eta < 21) {
      return mostraMessaggio("Età insufficiente", "errore");
    }
    const tariffa = TARIFFE.find((v) => v.value === veic);
    if (tariffa !== undefined && eta < tariffa.etaMin) {
      return mostraMessaggio("Veicolo non disponibile per questa età", "errore");
    }
    if (isNaN(giorni) || giorni <= 0) {
      return mostraMessaggio("I giorni di noleggio devono essere maggiori di 0", "errore");
    }

    const prev = calcolaPreventivo(veic, giorni);
    const numero = "AN-" + Date.now().toString().slice(-8);
    const tariffaEff = prev.tariffa;

    mostraMessaggio(
      `Noleggio confermato — ${nome}, ${tariffaEff.label} per ${giorni} giorno/i — Totale ${formatEuro(prev.totale)}`,
      "ok",
    );

    ultimaConferma = {
      id: numero,
      numero,
      nome,
      eta,
      giorni,
      veicolo: veic,
      veicoloLabel: tariffaEff.label,
      prezzoBase: prev.prezzoBase,
      sconto: prev.sconto,
      scontoPerc: prev.scontoPerc,
      totale: prev.totale,
      data: new Date().toISOString(),
    };

    salvaPrenotazione(ultimaConferma);
    btnPdf.hidden = false;
  });

  btnPdf.addEventListener("click", () => {
    if (!ultimaConferma) return;
    generaPDF(ultimaConferma);
  });
}

function generaPDF(c: UltimaConferma): void {
  const { jsPDF } = window.jspdf!;
  const doc = new jsPDF();
  const left = 20;
  let y = 25;

  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("AutoNoleggio", left, y);
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text("Ricevuta di noleggio", left, y + 7);
  doc.setDrawColor(180);
  doc.line(left, y + 12, 190, y + 12);

  y += 22;
  doc.setFontSize(10);
  doc.text(`N. ricevuta: ${c.numero}`, left, y);
  doc.text(`Data: ${new Date(c.data).toLocaleDateString("it-IT")}`, 140, y);

  y += 14;
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(20, 120, 60);
  doc.text("Noleggio confermato", left, y);
  doc.setTextColor(0);

  y += 12;
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Dettagli", left, y);
  y += 7;
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  const rows: [string, string][] = [
    ["Cliente", c.nome],
    ["Età", `${c.eta} anni`],
    ["Veicolo", c.veicoloLabel],
    ["Durata", `${c.giorni} giorno/i`],
  ];
  for (const [k, v] of rows) {
    doc.text(k, left, y);
    doc.text(String(v), left + 50, y);
    y += 7;
  }

  y += 5;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Riepilogo costi", left, y);
  y += 7;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("Prezzo base", left, y);
  doc.text(formatEuro(c.prezzoBase), 170, y, { align: "right" });
  y += 7;
  if (c.sconto > 0) {
    doc.text(`Sconto (${Math.round(c.scontoPerc * 100)}%)`, left, y);
    doc.text(`- ${formatEuro(c.sconto)}`, 170, y, { align: "right" });
    y += 7;
  }
  doc.line(left, y, 170, y);
  y += 8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Totale", left, y);
  doc.text(formatEuro(c.totale), 170, y, { align: "right" });

  doc.setFont("helvetica", "italic");
  doc.setFontSize(9);
  doc.setTextColor(120);
  doc.text("Grazie per aver scelto AutoNoleggio.", left, 280);

  doc.save(`ricevuta-${c.numero}.pdf`);
}

/**
 * Script caricato come `type="module"`: può eseguire dopo `DOMContentLoaded`.
 * Serve un bootstrap che gestisca entrambi i casi.
 */
function bootstrapPagina(): void {
  const anno = document.getElementById("anno");
  if (anno) anno.textContent = String(new Date().getFullYear());
  if (document.getElementById("form-prenotazione")) initFormPrenotazione();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrapPagina);
} else {
  bootstrapPagina();
}
