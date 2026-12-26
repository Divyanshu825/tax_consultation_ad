import { jsPDF } from "jspdf";

export interface PdfKeyValueRow {
  label: string;
  value: string;
}

export interface PdfTableConfig {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface CalculatorPdfReportOptions {
  filename: string;
  reportTitle: string;
  calculatorName: string;
  financialYear?: string;
  highlightLabel: string;
  highlightValue: string;
  highlightSubtext?: string;
  inputs: PdfKeyValueRow[];
  results: PdfKeyValueRow[];
  table?: PdfTableConfig;
  notes?: string[];
}

let cachedRegularFont: string | null = null;
let cachedBoldFont: string | null = null;
let activeFont = "helvetica";

async function fetchFontBase64(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch font: ${res.status}`);
  const buf = await res.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function ensureUnicodeFont(doc: jsPDF): Promise<string> {
  try {
    if (!cachedRegularFont) {
      cachedRegularFont = await fetchFontBase64(
        "https://cdn.jsdelivr.net/gh/googlefonts/noto-fonts@main/hinted/ttf/NotoSans/NotoSans-Regular.ttf"
      );
    }
    if (!cachedBoldFont) {
      cachedBoldFont = await fetchFontBase64(
        "https://cdn.jsdelivr.net/gh/googlefonts/noto-fonts@main/hinted/ttf/NotoSans/NotoSans-Bold.ttf"
      );
    }
    doc.addFileToVFS("NotoSans-Regular.ttf", cachedRegularFont);
    doc.addFont("NotoSans-Regular.ttf", "NotoSans", "normal");
    doc.addFileToVFS("NotoSans-Bold.ttf", cachedBoldFont);
    doc.addFont("NotoSans-Bold.ttf", "NotoSans", "bold");
    activeFont = "NotoSans";
    return "NotoSans";
  } catch (err) {
    console.warn("Falling back to helvetica font in PDF:", err);
    activeFont = "helvetica";
    return "helvetica";
  }
}
const NAVY = [20, 43, 59] as const; // #142B3B
const TEAL = [15, 118, 110] as const; // #0F766E
const IVORY = [247, 245, 240] as const; // #F7F5F0
const GOLD = [198, 161, 91] as const; // #C6A15B
const HEADING = [23, 43, 56] as const; // #172B38
const BODY = [88, 101, 109] as const; // #58656D
const BORDER = [231, 232, 229] as const; // #E7E8E5

function drawHeader(doc: jsPDF, opts: CalculatorPdfReportOptions) {
  const pageWidth = doc.internal.pageSize.getWidth();

  // Deep Navy top band
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, pageWidth, 34, "F");

  // Brand monogram box
  doc.setFillColor(...TEAL);
  doc.roundedRect(14, 7, 14, 14, 2, 2, "F");
  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(0.9);
  doc.line(17, 11, 25, 11);
  doc.line(21, 11, 21, 18);
  doc.setFillColor(...GOLD);
  doc.circle(25, 18, 1.3, "F");

  // Brand title & tagline
  doc.setTextColor(255, 255, 255);
  doc.setFont(activeFont, "bold");
  doc.setFontSize(15);
  doc.text("TaxPeCharcha", 32, 14);
  doc.setFont(activeFont, "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(210, 220, 225);
  doc.text("TAX & COMPLIANCE", 32, 19.5);

  // Right side report metadata
  doc.setFont(activeFont, "bold");
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text(opts.calculatorName, pageWidth - 14, 13, { align: "right" });

  doc.setFont(activeFont, "normal");
  doc.setFontSize(8);
  doc.setTextColor(210, 220, 225);
  const generatedAt = new Date().toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  doc.text(`Generated: ${generatedAt}`, pageWidth - 14, 19, {
    align: "right",
  });
  if (opts.financialYear) {
    doc.text(`FY: ${opts.financialYear}`, pageWidth - 14, 24.5, {
      align: "right",
    });
  }

  // Gold accent line
  doc.setFillColor(...GOLD);
  doc.rect(0, 34, pageWidth, 1.2, "F");
}

function drawFooter(doc: jsPDF, pageNum: number, totalPages: number) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.3);
  doc.line(14, pageHeight - 18, pageWidth - 14, pageHeight - 18);

  doc.setFont(activeFont, "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...BODY);
  doc.text(
    "Educational Disclaimer: Figures are estimates for informational purposes only and not individualized tax advice.",
    14,
    pageHeight - 13
  );

  doc.setFont(activeFont, "bold");
  doc.setTextColor(...NAVY);
  doc.text("TaxPeCharcha • taxpecharcha.in", 14, pageHeight - 8);

  doc.setFont(activeFont, "normal");
  doc.setTextColor(...BODY);
  doc.text(`Page ${pageNum} of ${totalPages}`, pageWidth - 14, pageHeight - 8, {
    align: "right",
  });
}

function drawKeyValueSection(
  doc: jsPDF,
  title: string,
  rows: PdfKeyValueRow[],
  startY: number
): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let y = startY;

  if (y > pageHeight - 40) {
    doc.addPage();
    y = 20;
  }

  doc.setFont(activeFont, "bold");
  doc.setFontSize(11);
  doc.setTextColor(...HEADING);
  doc.text(title, 14, y);
  y += 4;

  doc.setDrawColor(...TEAL);
  doc.setLineWidth(0.6);
  doc.line(14, y, 42, y);
  y += 5;

  for (let i = 0; i < rows.length; i++) {
    if (y > pageHeight - 25) {
      doc.addPage();
      y = 20;
    }

    if (i % 2 === 0) {
      doc.setFillColor(...IVORY);
      doc.rect(14, y - 4.5, pageWidth - 28, 7.5, "F");
    }

    doc.setFont(activeFont, "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(...BODY);
    doc.text(rows[i].label, 17, y);

    doc.setFont(activeFont, "bold");
    doc.setTextColor(...HEADING);
    doc.text(rows[i].value, pageWidth - 17, y, { align: "right" });

    y += 7.5;
  }

  return y + 5;
}

export async function generateCalculatorPdfReport(opts: CalculatorPdfReportOptions) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const fontFamily = await ensureUnicodeFont(doc);
  doc.setFont(fontFamily, "normal");
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  drawHeader(doc, opts);

  let y = 45;

  // Report Title
  doc.setFont(activeFont, "bold");
  doc.setFontSize(14);
  doc.setTextColor(...HEADING);
  doc.text(opts.reportTitle, 14, y);
  y += 8;

  // Highlight Box
  doc.setFillColor(...IVORY);
  doc.setDrawColor(...TEAL);
  doc.setLineWidth(0.5);
  doc.roundedRect(14, y, pageWidth - 28, 22, 2, 2, "FD");

  doc.setFont(activeFont, "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...TEAL);
  doc.text(opts.highlightLabel.toUpperCase(), 19, y + 7);

  doc.setFont(activeFont, "bold");
  doc.setFontSize(16);
  doc.setTextColor(...NAVY);
  doc.text(opts.highlightValue, 19, y + 15.5);

  if (opts.highlightSubtext) {
    doc.setFont(activeFont, "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...BODY);
    doc.text(opts.highlightSubtext, pageWidth - 19, y + 15.5, {
      align: "right",
    });
  }

  y += 30;

  // Inputs & Results
  y = drawKeyValueSection(doc, "Entered Parameters", opts.inputs, y);
  y = drawKeyValueSection(doc, "Calculation Breakdown", opts.results, y);

  // Optional Table (e.g. Amortization Schedule)
  if (opts.table && opts.table.rows.length > 0) {
    if (y > pageHeight - 45) {
      doc.addPage();
      y = 20;
    }

    doc.setFont(activeFont, "bold");
    doc.setFontSize(11);
    doc.setTextColor(...HEADING);
    doc.text(opts.table.title, 14, y);
    y += 6;

    const colCount = opts.table.headers.length;
    const usableWidth = pageWidth - 28;
    const colWidth = usableWidth / colCount;

    const drawTableHeader = (currY: number) => {
      doc.setFillColor(...NAVY);
      doc.rect(14, currY - 4.5, usableWidth, 7.5, "F");
      doc.setFont(activeFont, "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(255, 255, 255);
      opts.table!.headers.forEach((h, idx) => {
        doc.text(h, 16 + idx * colWidth, currY);
      });
      return currY + 7;
    };

    y = drawTableHeader(y);

    for (let r = 0; r < opts.table.rows.length; r++) {
      if (y > pageHeight - 24) {
        doc.addPage();
        y = 20;
        y = drawTableHeader(y);
      }

      if (r % 2 === 0) {
        doc.setFillColor(...IVORY);
        doc.rect(14, y - 4.2, usableWidth, 6.5, "F");
      }

      doc.setFont(activeFont, "normal");
      doc.setFontSize(8);
      doc.setTextColor(...HEADING);
      opts.table.rows[r].forEach((cell, idx) => {
        doc.text(String(cell), 16 + idx * colWidth, y);
      });
      y += 6.5;
    }
    y += 4;
  }

  // Optional Notes
  if (opts.notes && opts.notes.length > 0) {
    if (y > pageHeight - 35) {
      doc.addPage();
      y = 20;
    }
    doc.setFont(activeFont, "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(...HEADING);
    doc.text("Notes & Assumptions", 14, y);
    y += 5;

    doc.setFont(activeFont, "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...BODY);
    for (const note of opts.notes) {
      const lines = doc.splitTextToSize(`• ${note}`, pageWidth - 28);
      doc.text(lines, 14, y);
      y += lines.length * 4.5;
    }
  }

  // Add footer to all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    drawFooter(doc, p, totalPages);
  }

  doc.save(opts.filename);
}
