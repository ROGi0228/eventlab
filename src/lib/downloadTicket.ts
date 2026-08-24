import { formatSeatFloors, type AdminTicket } from "@/lib/adminBookings";

function seatLabel(seats: AdminTicket["seats"]) {
  return seats.map((s) => `${s.row}${s.number}`).join(", ") || "—";
}

function zoneLabel(seats: AdminTicket["seats"]) {
  return [...new Set(seats.map((s) => s.zone).filter(Boolean))].join(", ") || "—";
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:\/\//i.test(src)) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Не удалось загрузить изображение билета"));
    img.src = src;
  });
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (current && ctx.measureText(next).width > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function fontFamily(cssVar: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim();
  return value || fallback;
}

export async function composeTemplateTicketPng(ticket: AdminTicket): Promise<Blob> {
  if (!ticket.ticket_template_url) {
    throw new Error("Нет шаблона билета");
  }

  const [template, qr] = await Promise.all([
    loadImage(ticket.ticket_template_url),
    loadImage(ticket.qrDataUrl),
  ]);

  const width = template.naturalWidth || 1600;
  const height = template.naturalHeight || 600;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas недоступен");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(template, 0, 0, width, height);

  const overlayX = width * 0.72;
  const overlayW = width * 0.28;
  const padX = width * 0.018;
  const padTop = width * 0.08;
  const innerW = overlayW - padX * 2;
  const qrSize = innerW * 0.52;
  const qrX = overlayX + padX + (innerW - qrSize) / 2;
  const qrY = padTop;

  ctx.drawImage(qr, qrX, qrY, qrSize, qrSize);

  const display = fontFamily("--font-unbounded", "Unbounded, sans-serif");
  const sans = fontFamily("--font-inter", "Inter, sans-serif");
  const scale = width / 1600;
  const textX = overlayX + overlayW / 2;
  const textMax = innerW * 0.92;
  let y = qrY + qrSize + 14 * scale;

  ctx.fillStyle = "#a3a3a3";
  ctx.font = `${7 * scale}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText(ticket.ticket_code ?? "", textX, y, textMax);
  y += 18 * scale;

  ctx.fillStyle = "#a3a3a3";
  ctx.font = `600 ${10 * scale}px ${sans}`;
  ctx.fillText("БИЛЕТ", textX, y, textMax);
  y += 20 * scale;

  ctx.fillStyle = "#171717";
  ctx.font = `700 ${16 * scale}px ${display}`;
  for (const line of wrapLines(ctx, ticket.event_title, textMax)) {
    ctx.fillText(line, textX, y, textMax);
    y += 22 * scale;
  }
  y += 10 * scale;

  ctx.font = `500 ${12 * scale}px ${sans}`;
  ctx.textAlign = "center";
  const floors = ticket.has_floors ? formatSeatFloors(ticket.seats) : "";
  const rows = [
    ["Места", seatLabel(ticket.seats)],
    ...(floors ? [["Этаж", floors]] : []),
    ["Сектор", zoneLabel(ticket.seats)],
    ["Гость", ticket.customer_name || "уточняется"],
  ];
  for (const [label, value] of rows) {
    ctx.fillStyle = "#a3a3a3";
    ctx.textAlign = "right";
    ctx.fillText(label, textX - 8 * scale, y);
    ctx.fillStyle = "#171717";
    ctx.textAlign = "left";
    ctx.fillText(value, textX + 8 * scale, y);
    y += 18 * scale;
  }

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Не удалось собрать файл билета");
  return blob;
}

export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
