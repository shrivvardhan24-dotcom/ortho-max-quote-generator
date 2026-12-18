import { SITE_CONFIG } from "../config/siteConfig";
import type { CalculatedTotals, DocumentState } from "../types/document";

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatINR(
  amount: number,
  currencySymbol: string = SITE_CONFIG.currencySymbol
): string {
  const rounded = roundCurrency(Number.isFinite(amount) ? amount : 0);
  const hasDecimals = Math.abs(rounded - Math.round(rounded)) > 0.001;
  const formatted = rounded.toLocaleString("en-IN", {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return `${currencySymbol}${formatted}`;
}

export function calculateTotals(doc: DocumentState): CalculatedTotals {
  const subtotal = roundCurrency(
    doc.items.reduce((sum, item) => {
      const qty = Math.max(0, Number(item.qty) || 0);
      const rate = Math.max(0, Number(item.rate) || 0);
      return sum + qty * rate;
    }, 0)
  );

  const rawDiscount = Math.max(0, Number(doc.discountValue) || 0);
  const discountAmount = roundCurrency(
    doc.discountType === "percent"
      ? subtotal * (Math.min(100, rawDiscount) / 100)
      : Math.min(subtotal, rawDiscount)
  );

  const taxableAmount = roundCurrency(Math.max(0, subtotal - discountAmount));
  const gstAmount = roundCurrency(taxableAmount * (doc.gstPercent / 100));

  const cgstAmount =
    doc.gstMode === "intra" ? roundCurrency(gstAmount / 2) : 0;
  const sgstAmount =
    doc.gstMode === "intra" ? roundCurrency(gstAmount - cgstAmount) : 0;
  const igstAmount = doc.gstMode === "inter" ? gstAmount : 0;

  const grandTotal = roundCurrency(taxableAmount + gstAmount);

  return {
    subtotal,
    discountAmount,
    taxableAmount,
    gstAmount,
    cgstAmount,
    sgstAmount,
    igstAmount,
    grandTotal,
  };
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return "—";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const date = new Date(year, month, day);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDaysISO(isoDate: string, days: number): string {
  const parts = isoDate.split("-");
  const date =
    parts.length === 3
      ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
      : new Date();
  date.setDate(date.getDate() + days);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];

const TENS = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

function twoDigitsToWords(n: number): string {
  if (n === 0) return "";
  if (n < 20) return ONES[n];
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return ones ? `${TENS[tens]} ${ONES[ones]}` : TENS[tens];
}

function integerToIndianWords(num: number): string {
  if (num === 0) return "Zero";
  let n = Math.floor(num);
  const segments: string[] = [];

  const crore = Math.floor(n / 10000000);
  n %= 10000000;
  if (crore > 0) {
    segments.push(
      `${crore >= 100 ? integerToIndianWords(crore) : twoDigitsToWords(crore)} Crore`
    );
  }

  const lakh = Math.floor(n / 100000);
  n %= 100000;
  if (lakh > 0) {
    segments.push(`${twoDigitsToWords(lakh)} Lakh`);
  }

  const thousand = Math.floor(n / 1000);
  n %= 1000;
  if (thousand > 0) {
    segments.push(`${twoDigitsToWords(thousand)} Thousand`);
  }

  const hundred = Math.floor(n / 100);
  n %= 100;
  if (hundred > 0) {
    segments.push(`${ONES[hundred]} Hundred`);
  }

  if (n > 0) {
    segments.push(twoDigitsToWords(n));
  }

  return segments.join(" ").trim();
}

export function amountInIndianWords(amount: number): string {
  const rounded = roundCurrency(Math.max(0, amount));
  const rupees = Math.floor(rounded);
  const paise = Math.round((rounded - rupees) * 100);

  if (rupees === 0 && paise === 0) {
    return "Zero Rupees Only";
  }

  const rupeePart = rupees > 0 ? `${integerToIndianWords(rupees)} Rupees` : "";
  const paisePart =
    paise > 0 ? `${twoDigitsToWords(paise)} Paise` : "";

  if (rupeePart && paisePart) {
    return `${rupeePart} and ${paisePart} Only`;
  }
  return `${rupeePart || paisePart} Only`;
}

export function resolveWhatsAppRecipient(clientPhone: string): string {
  const raw = clientPhone.replace(/\D/g, "");
  if (raw.length === 10) {
    return `91${raw}`;
  }
  if (raw.length === 11 && raw.startsWith("0")) {
    return `91${raw.slice(1)}`;
  }
  if (raw.length >= 10) {
    return raw;
  }
  return SITE_CONFIG.whatsappNumber.replace(/\D/g, "");
}

export function buildWhatsAppUrl(
  doc: DocumentState,
  totals: CalculatedTotals
): string {
  const recipient = resolveWhatsAppRecipient(doc.clientPhone);
  const docLabel = doc.docType === "invoice" ? "TAX INVOICE" : "QUOTATION";
  const dateLabel = doc.docType === "invoice" ? "Due Date" : "Valid Until";
  const clientLabel = doc.clientName.trim() || "Valued Client";

  const itemLines =
    doc.items.length > 0
      ? doc.items
          .map((item, idx) => {
            const lineAmt = roundCurrency(
              Math.max(0, item.qty) * Math.max(0, item.rate)
            );
            const unitText = item.unit.trim() ? ` ${item.unit.trim()}` : "";
            return `${idx + 1}. ${item.description || "Service"} (${item.qty}${unitText}) — ${formatINR(lineAmt)}`;
          })
          .join("\n")
      : "No items added yet.";

  const taxLines: string[] = [];
  if (totals.discountAmount > 0) {
    taxLines.push(`Discount: -${formatINR(totals.discountAmount)}`);
  }
  if (doc.gstPercent > 0) {
    if (doc.gstMode === "intra") {
      const half = doc.gstPercent / 2;
      taxLines.push(`CGST (${half}%): ${formatINR(totals.cgstAmount)}`);
      taxLines.push(`SGST (${half}%): ${formatINR(totals.sgstAmount)}`);
    } else {
      taxLines.push(`IGST (${doc.gstPercent}%): ${formatINR(totals.igstAmount)}`);
    }
  }

  const lines = [
    `*${SITE_CONFIG.businessName}*`,
    `${docLabel} · *${doc.docNumber || SITE_CONFIG.defaultDocPrefix}*`,
    `Client: ${clientLabel}`,
    `Date: ${formatDisplayDate(doc.issueDate)} | ${dateLabel}: ${formatDisplayDate(doc.dueDate)}`,
    ``,
    `*Summary of Services:*`,
    itemLines,
    ``,
    `Subtotal: ${formatINR(totals.subtotal)}`,
    ...taxLines,
    `*Grand Total: ${formatINR(totals.grandTotal)}*`,
    ``,
    `UPI Payment ID: ${SITE_CONFIG.upiId}`,
    `For queries: ${SITE_CONFIG.phone}`,
  ];

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${recipient}?text=${text}`;
}
