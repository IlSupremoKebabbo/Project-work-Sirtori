/**
 * jsPDF è caricato da CDN come UMD (`window.jspdf`).
 */
declare global {
  interface Window {
    jspdf?: {
      jsPDF: new (...args: unknown[]) => JsPdfDoc;
    };
  }
}

/** Tipi minimi per le chiamate usate dalla ricevuta PDF */
interface JsPdfDoc {
  setFontSize(size: number): void;
  setFont(face: string, style?: string): void;
  text(text: string | string[], x: number, y: number, options?: { align?: string }): void;
  setDrawColor(ch1: number, ch2?: number, ch3?: number): void;
  line(x1: number, y1: number, x2: number, y2: number): void;
  setTextColor(...ch: number[]): void;
  save(filename?: string): void;
}

export {};
