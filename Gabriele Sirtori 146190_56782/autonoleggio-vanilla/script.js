/* =========================================================
   AutoNoleggio — versione HTML/CSS/JavaScript (vanilla)
   ========================================================= */

// --- Dati condivisi: tariffe veicoli ---
const TARIFFE = [
  { value: "utilitaria", label: "Utilitaria", etaMin: 21, prezzoGiorno: 35, descrizione: "Ideale per la città, consumi contenuti." },
  { value: "berlina",    label: "Berlina",    etaMin: 21, prezzoGiorno: 55, descrizione: "Comfort e spazio per lunghi viaggi." },
  { value: "suv",        label: "SUV",        etaMin: 25, prezzoGiorno: 85, descrizione: "Versatilità e capacità di carico (min. 25 anni)." },
  { value: "sportiva",   label: "Sportiva",   etaMin: 25, prezzoGiorno: 140, descrizione: "Prestazioni elevate per chi cerca emozioni (min. 25 anni)." },
];

const STORAGE_KEY = "autonoleggio:prenotazioni";

// --- Utility ---
function formatEuro(n) {
  return n.toLocaleString("it-IT", { style: "currency", currency: "EUR" });
}

function scontoPerGiorni(giorni) {
  if (giorni >= 14) return 0.15;
  if (giorni >= 7)  return 0.10;
  if (giorni >= 3)  return 0.05;
  return 0;
}

function calcolaPreventivo(veicoloValue, giorni) {
  const t = TARIFFE.find(v => v.value === veicoloValue);
  const prezzoBase = t.prezzoGiorno * giorni;
  const scontoPerc = scontoPerGiorni(giorni);
  const sconto = prezzoBase * scontoPerc;
  return { prezzoBase, sconto, scontoPerc, totale: prezzoBase - sconto, tariffa: t };
}

function caricaPrenotazioni() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
}

function salvaPrenotazione(p) {
  const tutte = caricaPrenotazioni();
  tutte.unshift(p);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tutte));
}

function eliminaPrenotazione(id) {
  const tutte = caricaPrenotazioni().filter(p => p.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tutte));
}

// =========================================================
// Init: anno nel footer + dispatcher per pagina
// =========================================================
document.addEventListener("DOMContentLoaded", () => {
  const anno = document.getElementById("anno");
  if (anno) anno.textContent = new Date().getFullYear();

  if (document.getElementById("form-prenotazione")) initFormPrenotazione();
  if (document.getElementById("tabella-prezzi"))    initPaginaPrezzi();
  if (document.getElementById("contenitore-elenco")) initPaginaElenco();
});

// =========================================================
// PAGINA PRENOTAZIONE
// =========================================================
function initFormPrenotazione() {
  const form     = document.getElementById("form-prenotazione");
  const selVeic  = document.getElementById("veicolo");
  const msg      = document.getElementById("messaggio");
  const btnPdf   = document.getElementById("btn-pdf");

  // Popola select veicoli
  selVeic.innerHTML = TARIFFE.map(v => {
    const etaTxt = v.etaMin > 21 ? ` (min. ${v.etaMin} anni)` : "";
    return `<option value="${v.value}">${v.label} — ${formatEuro(v.prezzoGiorno)}/giorno${etaTxt}</option>`;
  }).join("");

  let ultimaConferma = null;

  function mostraMessaggio(testo, tipo) {
    msg.textContent = testo;
    msg.className = "alert " + tipo;
    msg.hidden = false;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    btnPdf.hidden = true;
    ultimaConferma = null;

    const nome   = document.getElementById("nome").value.trim();
    const eta    = parseInt(document.getElementById("eta").value, 10);
    const giorni = parseInt(document.getElementById("giorni").value, 10);
    const veic   = selVeic.value;

    // Controlli richiesti dalla traccia
    if (!nome) {
      return mostraMessaggio("Inserire il nome cliente", "errore");
    }
    if (isNaN(eta) || eta < 21) {
      return mostraMessaggio("Età insufficiente", "errore");
    }
    const tariffa = TARIFFE.find(v => v.value === veic);
    if (eta < tariffa.etaMin) {
      return mostraMessaggio("Veicolo non disponibile per questa età", "errore");
    }
    if (isNaN(giorni) || giorni <= 0) {
      return mostraMessaggio("I giorni di noleggio devono essere maggiori di 0", "errore");
    }

    const prev = calcolaPreventivo(veic, giorni);
    const numero = "AN-" + Date.now().toString().slice(-8);

    mostraMessaggio(
      `Noleggio confermato — ${nome}, ${tariffa.label} per ${giorni} giorno/i — Totale ${formatEuro(prev.totale)}`,
      "ok"
    );

    ultimaConferma = {
      id: numero, numero,
      nome, eta, giorni,
      veicolo: veic, veicoloLabel: tariffa.label,
      prezzoBase: prev.prezzoBase, sconto: prev.sconto, scontoPerc: prev.scontoPerc,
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

function generaPDF(c) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const left = 20;
  let y = 25;

  doc.setFontSize(22); doc.setFont("helvetica", "bold");
  doc.text("AutoNoleggio", left, y);
  doc.setFontSize(11); doc.setFont("helvetica", "normal");
  doc.text("Ricevuta di noleggio", left, y + 7);
  doc.setDrawColor(180); doc.line(left, y + 12, 190, y + 12);

  y += 22;
  doc.setFontSize(10);
  doc.text(`N. ricevuta: ${c.numero}`, left, y);
  doc.text(`Data: ${new Date(c.data).toLocaleDateString("it-IT")}`, 140, y);

  y += 14;
  doc.setFontSize(16); doc.setFont("helvetica", "bold");
  doc.setTextColor(20, 120, 60);
  doc.text("Noleggio confermato", left, y);
  doc.setTextColor(0);

  y += 12;
  doc.setFontSize(12); doc.setFont("helvetica", "bold");
  doc.text("Dettagli", left, y);
  y += 7;
  doc.setFontSize(11); doc.setFont("helvetica", "normal");
  const rows = [
    ["Cliente", c.nome],
    ["Età", `${c.eta} anni`],
    ["Veicolo", c.veicoloLabel],
    ["Durata", `${c.giorni} giorno/i`],
  ];
  rows.forEach(([k, v]) => {
    doc.text(k, left, y);
    doc.text(String(v), left + 50, y);
    y += 7;
  });

  y += 5;
  doc.setFont("helvetica", "bold"); doc.setFontSize(12);
  doc.text("Riepilogo costi", left, y);
  y += 7;
  doc.setFont("helvetica", "normal"); doc.setFontSize(11);
  doc.text("Prezzo base", left, y);
  doc.text(formatEuro(c.prezzoBase), 170, y, { align: "right" });
  y += 7;
  if (c.sconto > 0) {
    doc.text(`Sconto (${Math.round(c.scontoPerc * 100)}%)`, left, y);
    doc.text(`- ${formatEuro(c.sconto)}`, 170, y, { align: "right" });
    y += 7;
  }
  doc.line(left, y, 170, y); y += 8;
  doc.setFont("helvetica", "bold"); doc.setFontSize(13);
  doc.text("Totale", left, y);
  doc.text(formatEuro(c.totale), 170, y, { align: "right" });

  doc.setFont("helvetica", "italic"); doc.setFontSize(9); doc.setTextColor(120);
  doc.text("Grazie per aver scelto AutoNoleggio.", left, 280);

  doc.save(`ricevuta-${c.numero}.pdf`);
}

// =========================================================
// PAGINA PREZZI
// =========================================================
function initPaginaPrezzi() {
  const grid = document.getElementById("grid-tariffe");
  grid.innerHTML = TARIFFE.map(t => `
    <article class="card tariffa-card">
      <div class="head">
        <h2>${t.label}</h2>
        <div class="right">
          <div class="price">${formatEuro(t.prezzoGiorno)}</div>
          <div class="per">al giorno</div>
        </div>
      </div>
      <p>${t.descrizione}</p>
      <p class="eta">Età minima: <strong>${t.etaMin} anni</strong></p>
    </article>
  `).join("");

  const durate = [1, 3, 7, 14];
  const tbody = document.querySelector("#tabella-prezzi tbody");
  tbody.innerHTML = TARIFFE.map(t => {
    const celle = durate.map(g => {
      const s = scontoPerGiorni(g);
      const tot = t.prezzoGiorno * g * (1 - s);
      const scontoTxt = s > 0 ? `<div class="discount">−${Math.round(s * 100)}%</div>` : "";
      return `<td class="right">${formatEuro(tot)}${scontoTxt}</td>`;
    }).join("");
    return `<tr><td><strong>${t.label}</strong></td>${celle}</tr>`;
  }).join("");
}

// =========================================================
// PAGINA ELENCO PRENOTAZIONI
// =========================================================
function initPaginaElenco() {
  const cont = document.getElementById("contenitore-elenco");
  const btnSvuota = document.getElementById("btn-svuota");

  function render() {
    const items = caricaPrenotazioni();
    btnSvuota.hidden = items.length === 0;

    if (items.length === 0) {
      cont.innerHTML = `
        <div class="empty">
          <p class="muted">Nessuna prenotazione effettuata.</p>
          <a href="../Applicativo/prenotazione.html" class="btn btn-primary" style="margin-top:16px;">Crea la prima prenotazione</a>
        </div>`;
      return;
    }

    cont.innerHTML = `
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Nome</th><th>Età</th><th>Giorni</th><th>Veicolo</th>
              <th class="right">Totale</th><th>Data</th><th></th>
            </tr>
          </thead>
          <tbody>
            ${items.map(p => `
              <tr>
                <td><strong>${escapeHtml(p.nome)}</strong></td>
                <td>${p.eta}</td>
                <td>${p.giorni}</td>
                <td>${escapeHtml(p.veicoloLabel)}</td>
                <td class="right">${formatEuro(p.totale)}</td>
                <td class="muted">${new Date(p.data).toLocaleDateString("it-IT")}</td>
                <td class="actions-cell">
                  <button class="link-danger" data-id="${p.id}">Elimina</button>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>`;

    cont.querySelectorAll(".link-danger").forEach(btn => {
      btn.addEventListener("click", () => {
        eliminaPrenotazione(btn.dataset.id);
        render();
      });
    });
  }

  btnSvuota.addEventListener("click", () => {
    if (!confirm("Eliminare tutte le prenotazioni?")) return;
    localStorage.removeItem(STORAGE_KEY);
    render();
  });

  render();
}

// Anti-XSS minimo per i valori inseriti dall'utente nelle tabelle
function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
