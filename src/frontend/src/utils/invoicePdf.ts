import type { Invoice } from "@/types";
import { jsPDF } from "jspdf";

// A4 dimensions in points: 595 x 842
const PAGE_W = 595;
const PAGE_H = 842;
const MARGIN = 40;
const CONTENT_W = PAGE_W - MARGIN * 2;

// Color helpers
const _BLACK = [0, 0, 0] as const;
const WHITE = [255, 255, 255] as const;
const DARK_BG = [17, 17, 17] as const; // #111111
const ACCENT = [26, 35, 126] as const; // #1A237E
const TEXT_SECONDARY = [160, 160, 160] as const; // #A0A0A0
const ROW_ALT = [30, 30, 30] as const; // alternating row bg
const BORDER_COLOR = [80, 80, 80] as const; // #505050

type RGBTuple = readonly [number, number, number];

function setFill(doc: jsPDF, rgb: RGBTuple) {
  doc.setFillColor(rgb[0], rgb[1], rgb[2]);
}
function setTextColor(doc: jsPDF, rgb: RGBTuple) {
  doc.setTextColor(rgb[0], rgb[1], rgb[2]);
}
function setDrawColor(doc: jsPDF, rgb: RGBTuple) {
  doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
}

export function generateInvoicePdf(invoice: Invoice): void {
  const doc = new jsPDF({ unit: "pt", format: "a4", orientation: "portrait" });

  // ── Dark background ──────────────────────────────────────────────────────
  setFill(doc, DARK_BG);
  doc.rect(0, 0, PAGE_W, PAGE_H, "F");

  let y = MARGIN;

  // ── Header band ──────────────────────────────────────────────────────────
  setFill(doc, ACCENT);
  doc.rect(0, 0, PAGE_W, 80, "F");

  // Logo / Shop name
  doc.setFontSize(26);
  doc.setFont("helvetica", "bold");
  setTextColor(doc, WHITE);
  doc.text(invoice.shopName || "ByteShop", MARGIN, 42);

  // "INVOICE" label on the right
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("INVOICE", PAGE_W - MARGIN, 42, { align: "right" });

  y = 95;

  // ── Invoice meta + shop contact ──────────────────────────────────────────
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  setTextColor(doc, TEXT_SECONDARY);

  // Left: invoice details
  const leftCol = MARGIN;
  doc.setFont("helvetica", "bold");
  setTextColor(doc, WHITE);
  doc.text("Invoice Number:", leftCol, y);
  doc.setFont("helvetica", "normal");
  setTextColor(doc, TEXT_SECONDARY);
  doc.text(invoice.invoiceNumber, leftCol + 90, y);

  y += 14;
  doc.setFont("helvetica", "bold");
  setTextColor(doc, WHITE);
  doc.text("Issue Date:", leftCol, y);
  doc.setFont("helvetica", "normal");
  setTextColor(doc, TEXT_SECONDARY);
  const issuedDate = new Date(Number(invoice.issuedAt) / 1_000_000);
  doc.text(
    issuedDate.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
    leftCol + 90,
    y,
  );

  y += 14;
  doc.setFont("helvetica", "bold");
  setTextColor(doc, WHITE);
  doc.text("Order ID:", leftCol, y);
  doc.setFont("helvetica", "normal");
  setTextColor(doc, TEXT_SECONDARY);
  doc.text(`#${invoice.orderId}`, leftCol + 90, y);

  // Right: shop contact
  const rightCol = PAGE_W - MARGIN;
  const shopY = 95;
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  setTextColor(doc, WHITE);
  doc.text(invoice.shopAddress || "India", rightCol, shopY, { align: "right" });
  doc.setFont("helvetica", "normal");
  setTextColor(doc, TEXT_SECONDARY);
  doc.text(invoice.shopContact || "support@byteshop.in", rightCol, shopY + 14, {
    align: "right",
  });

  y += 22;

  // ── Horizontal divider ───────────────────────────────────────────────────
  setDrawColor(doc, BORDER_COLOR);
  doc.setLineWidth(0.5);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 18;

  // ── BILL TO ─────────────────────────────────────────────────────────────
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  setTextColor(
    doc,
    ACCENT.map((v) => Math.min(v + 80, 255)) as unknown as RGBTuple,
  );
  doc.text("BILL TO", MARGIN, y);
  y += 14;

  const addr = invoice.shippingAddress;
  // Customer name — prefer explicit customerName field, fall back to address name
  const billName = invoice.customerName || addr.name;
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  setTextColor(doc, WHITE);
  doc.text(billName, MARGIN, y);
  y += 13;

  doc.setFont("helvetica", "normal");
  setTextColor(doc, TEXT_SECONDARY);
  const addrLine2 = [addr.street, addr.city, addr.state, addr.zip]
    .filter(Boolean)
    .join(", ");
  const addrLine3 = addr.country;
  doc.text(addrLine2, MARGIN, y);
  y += 12;
  doc.text(addrLine3, MARGIN, y);
  y += 12;

  // Customer email
  const customerEmail = invoice.customerEmail || addr.email;
  if (customerEmail) {
    doc.text(`Email: ${customerEmail}`, MARGIN, y);
    y += 12;
  }
  // Customer phone
  const customerPhone = invoice.customerPhone || addr.phone;
  if (customerPhone) {
    doc.text(`Phone: ${customerPhone}`, MARGIN, y);
    y += 12;
  }
  y += 10;

  // ── Items Table ──────────────────────────────────────────────────────────
  const COL_PRODUCT = MARGIN;
  const COL_QTY = MARGIN + 270;
  const COL_UNIT = MARGIN + 340;
  const COL_TOTAL = PAGE_W - MARGIN;
  const ROW_H = 24;

  // Table header
  setFill(doc, ACCENT);
  doc.rect(MARGIN, y, CONTENT_W, ROW_H, "F");

  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  setTextColor(doc, WHITE);
  doc.text("Product", COL_PRODUCT + 6, y + 15.5);
  doc.text("Qty", COL_QTY, y + 15.5, { align: "center" });
  doc.text("Unit Price", COL_UNIT, y + 15.5, { align: "right" });
  doc.text("Total", COL_TOTAL, y + 15.5, { align: "right" });
  y += ROW_H;

  // Item rows
  invoice.items.forEach((item, idx) => {
    const rowBg = idx % 2 === 0 ? ROW_ALT : DARK_BG;
    setFill(doc, rowBg);
    doc.rect(MARGIN, y, CONTENT_W, ROW_H, "F");

    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    setTextColor(doc, WHITE);
    // Truncate long product names
    const name =
      item.productName.length > 42
        ? `${item.productName.slice(0, 40)}…`
        : item.productName;
    doc.text(name, COL_PRODUCT + 6, y + 15.5);

    setTextColor(doc, TEXT_SECONDARY);
    doc.text(String(Number(item.quantity)), COL_QTY, y + 15.5, {
      align: "center",
    });
    doc.text(
      `₹${(Number(item.unitPrice) / 100).toFixed(2)}`,
      COL_UNIT,
      y + 15.5,
      { align: "right" },
    );

    setTextColor(doc, WHITE);
    doc.text(
      `₹${(Number(item.lineTotal) / 100).toFixed(2)}`,
      COL_TOTAL,
      y + 15.5,
      { align: "right" },
    );
    y += ROW_H;
  });

  // Table bottom border
  setDrawColor(doc, BORDER_COLOR);
  doc.setLineWidth(0.5);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 16;

  // ── Totals block ────────────────────────────────────────────────────────
  const TOTALS_X = MARGIN + 300;
  const TOTALS_VAL_X = COL_TOTAL;
  const LINE_H = 16;

  function totalsRow(
    label: string,
    value: string,
    bold = false,
    highlight = false,
  ) {
    doc.setFontSize(bold ? 9.5 : 8.5);
    doc.setFont("helvetica", bold ? "bold" : "normal");
    setTextColor(doc, highlight ? (WHITE as RGBTuple) : TEXT_SECONDARY);
    doc.text(label, TOTALS_X, y);
    setTextColor(doc, highlight ? WHITE : TEXT_SECONDARY);
    doc.text(value, TOTALS_VAL_X, y, { align: "right" });
    y += LINE_H;
  }

  totalsRow("Subtotal", `₹${(Number(invoice.subtotal) / 100).toFixed(2)}`);
  totalsRow("Shipping", `₹${(Number(invoice.shippingCost) / 100).toFixed(2)}`);
  if (Number(invoice.taxAmount) > 0) {
    totalsRow("Tax (GST)", `₹${(Number(invoice.taxAmount) / 100).toFixed(2)}`);
  }

  y += 4;
  // Total highlight row
  setFill(doc, ACCENT);
  doc.rect(TOTALS_X - 8, y - 12, COL_TOTAL - TOTALS_X + 8 + MARGIN, 22, "F");
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  setTextColor(doc, WHITE);
  doc.text("TOTAL", TOTALS_X, y + 4);
  doc.text(
    `₹${(Number(invoice.totalAmount) / 100).toFixed(2)}`,
    TOTALS_VAL_X,
    y + 4,
    { align: "right" },
  );
  y += 26;

  // ── Payment details ─────────────────────────────────────────────────────
  y += 8;
  setDrawColor(doc, BORDER_COLOR);
  doc.setLineWidth(0.3);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 14;

  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  setTextColor(
    doc,
    ACCENT.map((v) => Math.min(v + 80, 255)) as unknown as RGBTuple,
  );
  doc.text("PAYMENT DETAILS", MARGIN, y);
  y += 14;

  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  setTextColor(doc, TEXT_SECONDARY);
  doc.text("Method: ", MARGIN, y);
  doc.setFont("helvetica", "bold");
  setTextColor(doc, WHITE);
  doc.text(invoice.paymentMethod || "Online Payment", MARGIN + 45, y);
  y += 14;

  if (invoice.paymentRef) {
    doc.setFont("helvetica", "normal");
    setTextColor(doc, TEXT_SECONDARY);
    doc.text("Reference: ", MARGIN, y);
    doc.setFont("helvetica", "bold");
    setTextColor(doc, WHITE);
    doc.text(invoice.paymentRef, MARGIN + 55, y);
    y += 14;
  }

  // ── Footer ──────────────────────────────────────────────────────────────
  const footerY = PAGE_H - 50;
  setFill(doc, ACCENT);
  doc.rect(0, footerY, PAGE_W, 50, "F");

  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  setTextColor(doc, WHITE);
  doc.text("Thank you for shopping with us!", PAGE_W / 2, footerY + 18, {
    align: "center",
  });

  doc.setFontSize(7.5);
  doc.setFont("helvetica", "normal");
  setTextColor(doc, WHITE);
  doc.text(
    `${invoice.shopName || "ByteShop"} · ${invoice.shopContact || ""} · This is a system-generated invoice.`,
    PAGE_W / 2,
    footerY + 34,
    { align: "center" },
  );

  // Page numbers
  doc.setFontSize(7);
  setTextColor(doc, TEXT_SECONDARY);
  doc.text("Page 1 of 1", PAGE_W - MARGIN, footerY + 18, { align: "right" });

  // Save / download
  doc.save(`invoice-${invoice.invoiceNumber}.pdf`);
}
