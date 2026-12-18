export type DocType = "quotation" | "invoice";
export type DiscountType = "flat" | "percent";
export type GstMode = "intra" | "inter";
export type GstRate = 0 | 5 | 12 | 18;

export interface LineItem {
  id: string;
  description: string;
  unit: string;
  qty: number;
  rate: number;
}

export interface DocumentState {
  docType: DocType;
  docNumber: string;
  issueDate: string;
  dueDate: string;
  clientName: string;
  clientPhone: string;
  clientNote: string;
  items: LineItem[];
  discountType: DiscountType;
  discountValue: number;
  gstPercent: GstRate;
  gstMode: GstMode;
}

export interface CalculatedTotals {
  subtotal: number;
  discountAmount: number;
  taxableAmount: number;
  gstAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  grandTotal: number;
}
