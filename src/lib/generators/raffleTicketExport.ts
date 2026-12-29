// Pure browser-local Canvas renderer + dependency-free multi-page PDF writer
// for printable Raffle Tickets. Zero uploads, zero AI, strictly zero watermarks.

import {
  PAPER_SPECS,
  type RaffleTicketConfig,
  type SheetCellRect,
  buildTicketNumbers,
  computeSheetGrid,
  getPageSlice,
  getPresetById,
} from "./raffleTicket";

const SANS_FONT = '"Inter", system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const MONO_FONT = '"SFMono-Regular", ui-monospace, Menlo, Monaco, Consolas, monospace';

function truncateCanvasText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  const clean = text.trim();
  if (!clean) return "";
  if (ctx.measureText(clean).width <= maxWidth) return clean;
  let lo = 0;
  let hi = clean.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (ctx.measureText(`${clean.slice(0, mid)}…`).width <= maxWidth) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  return `${clean.slice(0, Math.max(1, lo))}…`;
}

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (lines.length === maxLines - 1) {
        lines.push(truncateCanvasText(ctx, words.slice(words.indexOf(word)).join(" "), maxWidth));
        return lines;
      }
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawTicketOnCanvas(
  ctx: CanvasRenderingContext2D,
  cell: SheetCellRect,
  serial: string,
  config: RaffleTicketConfig,
): void {
  const theme = getPresetById(config.presetId);
  const compact = config.perPage >= 6;
  const { x, y, w, h, stubW, bodyW } = cell;
  const notchR = Math.round(Math.min(h * 0.055, compact ? 16 : 22));
  const cornerR = Math.round(compact ? 14 : 20);
  const perfX = x + stubW;
  const bodyX = perfX;

  ctx.save();

  // Ticket silhouette with outer border
  drawRoundedRect(ctx, x, y, w, h, cornerR);
  ctx.fillStyle = theme.paper;
  ctx.fill();
  ctx.clip();

  // Stub background tint
  ctx.fillStyle = theme.stubBg;
  ctx.fillRect(x, y, stubW, h);

  // Top color ribbon on main ticket body
  const bannerH = Math.round(h * (compact ? 0.25 : 0.27));
  ctx.fillStyle = theme.primary;
  ctx.fillRect(bodyX, y, bodyW, bannerH);

  // Top accent bar on stub
  ctx.fillStyle = theme.accent;
  ctx.fillRect(x, y, stubW, bannerH * 0.34);

  // Accent stripe under main banner
  const stripeH = Math.max(4, Math.round(h * 0.022));
  ctx.fillStyle = theme.accent;
  ctx.fillRect(bodyX, y + bannerH, bodyW, stripeH);

  // Thin vertical stub accent rule on left edge
  ctx.fillStyle = theme.primary;
  ctx.fillRect(x, y, Math.max(6, Math.round(w * 0.008)), h);

  // Inner decorative frame
  const inset = compact ? 10 : 14;
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = compact ? 1.5 : 2;
  ctx.strokeRect(
    bodyX + inset,
    y + bannerH + stripeH + inset,
    bodyW - inset * 2,
    h - bannerH - stripeH - inset * 2,
  );

  // ---------- STUB CONTENT (LEFT) ----------
  const stubPad = Math.round(stubW * 0.09);
  const stubInnerW = stubW - stubPad * 2;
  const stubHeaderSize = Math.round(Math.min(h * 0.055, compact ? 16 : 21));

  ctx.fillStyle = theme.onAccent;
  ctx.font = `800 ${Math.max(10, stubHeaderSize * 0.85)}px ${SANS_FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("KEEP STUB", x + stubW / 2, y + (bannerH * 0.34) / 2 + 1);

  const stubTitleY = y + bannerH * 0.34 + (compact ? 22 : 30);
  ctx.fillStyle = theme.mutedInk;
  ctx.font = `700 ${Math.round(compact ? 11 : 14)}px ${SANS_FONT}`;
  ctx.textAlign = "left";
  ctx.fillText(
    truncateCanvasText(ctx, config.eventTitle.toUpperCase(), stubInnerW),
    x + stubPad,
    stubTitleY,
  );

  if (config.showBuyerFields) {
    const fields = ["NAME", "PHONE", "EMAIL"];
    const fieldsTop = stubTitleY + (compact ? 22 : 34);
    const fieldsBottom = y + h - (compact ? 58 : 82);
    const fieldStep = Math.max(30, Math.floor((fieldsBottom - fieldsTop) / fields.length));
    fields.forEach((label, idx) => {
      const ly = fieldsTop + idx * fieldStep;
      ctx.fillStyle = theme.mutedInk;
      ctx.font = `700 ${Math.round(compact ? 10 : 12)}px ${SANS_FONT}`;
      ctx.fillText(label, x + stubPad, ly);

      ctx.strokeStyle = theme.border;
      ctx.lineWidth = compact ? 1.5 : 2;
      ctx.beginPath();
      ctx.moveTo(x + stubPad, ly + (compact ? 18 : 26));
      ctx.lineTo(x + stubW - stubPad, ly + (compact ? 18 : 26));
      ctx.stroke();
    });
  } else {
    ctx.fillStyle = theme.mutedInk;
    ctx.font = `600 ${Math.round(compact ? 12 : 16)}px ${SANS_FONT}`;
    ctx.textAlign = "center";
    ctx.fillText("DRAWING", x + stubW / 2, y + h * 0.48);
    ctx.fillText("ENTRY STUB", x + stubW / 2, y + h * 0.56);
    ctx.textAlign = "left";
  }

  // Serial box at bottom of stub
  const stubSerialBoxH = compact ? 38 : 50;
  const stubSerialY = y + h - stubSerialBoxH - (compact ? 12 : 18);
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = theme.primary;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, x + stubPad, stubSerialY, stubInnerW, stubSerialBoxH, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = theme.primary;
  ctx.font = `800 ${Math.round(compact ? 14 : 21)}px ${MONO_FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    truncateCanvasText(ctx, serial, stubInnerW - 10),
    x + stubW / 2,
    stubSerialY + stubSerialBoxH / 2 + 1,
  );

  // ---------- MAIN TICKET BODY (RIGHT) ----------
  const padX = Math.round(bodyW * 0.05);
  const priceBadgeW = config.price.trim() ? Math.round(compact ? 84 : 118) : 0;
  const headerTextW = bodyW - padX * 2 - (priceBadgeW ? priceBadgeW + 14 : 0);

  // Organization kicker
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = theme.accent;
  ctx.font = `800 ${Math.round(compact ? 11 : 15)}px ${SANS_FONT}`;
  ctx.fillText(
    truncateCanvasText(ctx, (config.organization || "OFFICIAL RAFFLE TICKET").toUpperCase(), headerTextW),
    bodyX + padX,
    y + Math.round(bannerH * 0.2),
  );

  // Main event title
  ctx.fillStyle = theme.onPrimary;
  const titleSize = Math.round(compact ? 22 : config.perPage === 2 ? 42 : 31);
  ctx.font = `900 ${titleSize}px ${SANS_FONT}`;
  ctx.fillText(
    truncateCanvasText(ctx, config.eventTitle || "Raffle Ticket", headerTextW),
    bodyX + padX,
    y + Math.round(bannerH * 0.44),
  );

  // Price badge on top-right
  if (priceBadgeW > 0) {
    const badgeH = Math.round(bannerH * 0.56);
    const badgeX = bodyX + bodyW - padX - priceBadgeW;
    const badgeY = y + Math.round((bannerH - badgeH) / 2);
    drawRoundedRect(ctx, badgeX, badgeY, priceBadgeW, badgeH, 10);
    ctx.fillStyle = theme.accent;
    ctx.fill();
    ctx.fillStyle = theme.onAccent;
    ctx.font = `900 ${Math.round(compact ? 19 : 27)}px ${SANS_FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      truncateCanvasText(ctx, config.price.trim(), priceBadgeW - 12),
      badgeX + priceBadgeW / 2,
      badgeY + badgeH / 2 + 1,
    );
  }

  // Prize highlight
  const bodyTop = y + bannerH + stripeH + (compact ? 20 : 28);
  const innerBodyW = bodyW - padX * 2;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = theme.primary;
  const prizeSize = Math.round(compact ? 15 : config.perPage === 2 ? 28 : 22);
  ctx.font = `800 ${prizeSize}px ${SANS_FONT}`;
  const prizeLines = wrapCanvasLines(ctx, config.prize || "Grand Prize Giveaway", innerBodyW, 2);
  const lineH = Math.round(prizeSize * 1.24);
  prizeLines.forEach((line, i) => {
    ctx.fillText(line, bodyX + padX, bodyTop + i * lineH);
  });

  // Date & Venue metadata
  const metaY = bodyTop + Math.max(1, prizeLines.length) * lineH + (compact ? 12 : 20);
  const metaSize = Math.round(compact ? 12 : config.perPage === 2 ? 21 : 17);
  ctx.fillStyle = theme.ink;
  ctx.font = `600 ${metaSize}px ${SANS_FONT}`;
  if (config.dateTime.trim()) {
    ctx.fillText(truncateCanvasText(ctx, `Date: ${config.dateTime.trim()}`, innerBodyW), bodyX + padX, metaY);
  }
  if (config.venue.trim()) {
    ctx.fillText(
      truncateCanvasText(ctx, `Location: ${config.venue.trim()}`, innerBodyW),
      bodyX + padX,
      metaY + Math.round(metaSize * 1.45),
    );
  }

  // Bottom bar: fine print + bold serial number pill
  const footerH = compact ? 42 : 56;
  const footerY = y + h - footerH - (compact ? 14 : 20);
  const serialPillW = Math.round(compact ? 146 : 210);
  const noteMaxW = innerBodyW - serialPillW - 18;

  ctx.fillStyle = theme.mutedInk;
  ctx.font = `500 ${Math.round(compact ? 10 : 12.5)}px ${SANS_FONT}`;
  const noteLines = wrapCanvasLines(ctx, config.footerNote || "Keep this portion for the drawing.", noteMaxW, 2);
  noteLines.forEach((line, i) => {
    ctx.fillText(line, bodyX + padX, footerY + 4 + i * Math.round(compact ? 13 : 16));
  });

  const pillX = bodyX + bodyW - padX - serialPillW;
  drawRoundedRect(ctx, pillX, footerY, serialPillW, footerH, 10);
  ctx.fillStyle = theme.primary;
  ctx.fill();
  ctx.fillStyle = theme.onPrimary;
  ctx.font = `800 ${Math.round(compact ? 16 : 23)}px ${MONO_FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    truncateCanvasText(ctx, serial, serialPillW - 14),
    pillX + serialPillW / 2,
    footerY + footerH / 2 + 1,
  );

  // Dashed perforation line
  ctx.strokeStyle = theme.primary;
  ctx.lineWidth = compact ? 2 : 2.5;
  ctx.setLineDash([compact ? 6 : 9, compact ? 5 : 7]);
  ctx.beginPath();
  ctx.moveTo(perfX, y + notchR);
  ctx.lineTo(perfX, y + h - notchR);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.restore();

  // Outer crisp stroke + realistic semi-circular tear notches punched on white page
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, cornerR);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top & bottom semi-circular perforation notches
  [y, y + h].forEach((ny) => {
    ctx.beginPath();
    ctx.arc(perfX, ny, notchR, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Optional outer dashed cutting guides for easy scissor trimming
  if (config.showCutGuides) {
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 8]);
    ctx.strokeRect(x - 6, y - 6, w + 12, h + 12);
    ctx.setLineDash([]);
  }
  ctx.restore();
}

export function renderTicketPageCanvas(config: RaffleTicketConfig, pageIndex: number): HTMLCanvasElement {
  const tickets = buildTicketNumbers(config);
  const grid = computeSheetGrid(config.paperSize, config.perPage);
  const slice = getPageSlice(tickets, pageIndex, config.perPage);

  const canvas = document.createElement("canvas");
  canvas.width = grid.pageW;
  canvas.height = grid.pageH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable.");

  // Pure white printer-safe background — zero watermark, zero corner URL
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, grid.pageW, grid.pageH);

  slice.items.forEach((serial, i) => {
    const cell = grid.cells[i];
    if (cell) drawTicketOnCanvas(ctx, cell, serial, config);
  });

  return canvas;
}

export async function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Could not generate PNG image."));
      },
      "image/png",
      1.0,
    );
  });
}

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(",")[1] ?? "";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export interface PdfJpegPage {
  bytes: Uint8Array;
  pixelWidth: number;
  pixelHeight: number;
  pageWidthPt: number;
  pageHeightPt: number;
}

/**
 * Dependency-free pure-JS PDF 1.4 builder that embeds JPEG page images at exact
 * US Letter or A4 physical dimensions with zero external libraries or uploads.
 */
export function buildMultiPagePdfBytes(pages: readonly PdfJpegPage[]): Uint8Array {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0]; // object 0 is free
  let cursor = 0;

  const pushBytes = (bytes: Uint8Array) => {
    chunks.push(bytes);
    cursor += bytes.length;
  };
  const pushStr = (s: string) => pushBytes(encoder.encode(s));

  const startObj = (id: number) => {
    offsets[id] = cursor;
    pushStr(`${id} 0 obj\n`);
  };
  const endObj = () => {
    pushStr("\nendobj\n");
  };

  pushStr("%PDF-1.4\n%\xFF\xFF\xFF\xFF\n");

  const pageIds: number[] = [];
  // Object 1: Catalog, Object 2: Pages
  let nextId = 3;
  const pageTriples = pages.map((page) => {
    const imgId = nextId++;
    const contentId = nextId++;
    const pageId = nextId++;
    pageIds.push(pageId);
    return { page, imgId, contentId, pageId };
  });

  startObj(1);
  pushStr("<< /Type /Catalog /Pages 2 0 R >>");
  endObj();

  startObj(2);
  pushStr(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`);
  endObj();

  for (const { page, imgId, contentId, pageId } of pageTriples) {
    // JPEG image XObject
    startObj(imgId);
    pushStr(
      `<< /Type /XObject /Subtype /Image /Width ${page.pixelWidth} /Height ${page.pixelHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.bytes.length} >>\nstream\n`,
    );
    pushBytes(page.bytes);
    pushStr("\nendstream");
    endObj();

    // Content stream stretching image to full exact physical page box
    const content = `q\n${page.pageWidthPt.toFixed(2)} 0 0 ${page.pageHeightPt.toFixed(2)} 0 0 cm\n/Im0 Do\nQ\n`;
    const contentBytes = encoder.encode(content);
    startObj(contentId);
    pushStr(`<< /Length ${contentBytes.length} >>\nstream\n`);
    pushBytes(contentBytes);
    pushStr("endstream");
    endObj();

    // Page object
    startObj(pageId);
    pushStr(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${page.pageWidthPt.toFixed(2)} ${page.pageHeightPt.toFixed(2)}] /Resources << /XObject << /Im0 ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>`,
    );
    endObj();
  }

  const xrefOffset = cursor;
  const totalObjects = offsets.length;
  pushStr(`xref\n0 ${totalObjects}\n`);
  pushStr("0000000000 65535 f \n");
  for (let i = 1; i < totalObjects; i += 1) {
    pushStr(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${totalObjects} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  const out = new Uint8Array(cursor);
  let pos = 0;
  for (const chunk of chunks) {
    out.set(chunk, pos);
    pos += chunk.length;
  }
  return out;
}

export async function exportRaffleTicketsPdf(
  config: RaffleTicketConfig,
  onProgress?: (current: number, total: number) => void,
): Promise<Blob> {
  const spec = PAPER_SPECS[config.paperSize];
  const tickets = buildTicketNumbers(config);
  const totalPages = Math.max(1, Math.ceil(tickets.length / config.perPage));
  const pdfPages: PdfJpegPage[] = [];

  for (let p = 0; p < totalPages; p += 1) {
    onProgress?.(p + 1, totalPages);
    const canvas = renderTicketPageCanvas(config, p);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    pdfPages.push({
      bytes: dataUrlToBytes(dataUrl),
      pixelWidth: canvas.width,
      pixelHeight: canvas.height,
      pageWidthPt: spec.widthPt,
      pageHeightPt: spec.heightPt,
    });
    // Release canvas backing buffer quickly for 500-ticket batches
    canvas.width = 0;
    canvas.height = 0;
    if (totalPages > 8 && p % 4 === 3) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  const pdfBytes = buildMultiPagePdfBytes(pdfPages);
  const buffer = new ArrayBuffer(pdfBytes.byteLength);
  new Uint8Array(buffer).set(pdfBytes);
  return new Blob([buffer], { type: "application/pdf" });
}

export function triggerBrowserDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
