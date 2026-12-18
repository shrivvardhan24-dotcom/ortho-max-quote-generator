import {
  FileText,
  MessageCircle,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { SITE_CONFIG, type PresetService } from "../config/siteConfig";
import type {
  CalculatedTotals,
  DiscountType,
  DocType,
  DocumentState,
  GstMode,
  GstRate,
  LineItem,
} from "../types/document";
import { buildWhatsAppUrl, formatINR, roundCurrency } from "../utils/formatters";

interface EditorPanelProps {
  doc: DocumentState;
  totals: CalculatedTotals;
  onUpdateDoc: <K extends keyof DocumentState>(
    key: K,
    value: DocumentState[K]
  ) => void;
  onAddPreset: (service: PresetService) => void;
  onAddCustomRow: () => void;
  onUpdateItem: (id: string, patch: Partial<LineItem>) => void;
  onRemoveItem: (id: string) => void;
  onReset: () => void;
  onPrint: () => void;
}

const GST_RATES: GstRate[] = [0, 5, 12, 18];

export function EditorPanel({
  doc,
  totals,
  onUpdateDoc,
  onAddPreset,
  onAddCustomRow,
  onUpdateItem,
  onRemoveItem,
  onReset,
  onPrint,
}: EditorPanelProps) {
  const isInvoice = doc.docType === "invoice";
  const whatsappUrl = buildWhatsAppUrl(doc, totals);

  const handleDocTypeChange = (nextType: DocType) => {
    onUpdateDoc("docType", nextType);
  };

  return (
    <div className="flex flex-col divide-y divide-ink/10 bg-white">
      {/* Section 1: Document Mode & Metadata */}
      <section className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[13px] font-semibold tracking-tight text-ink">
            Document Type
          </h2>
          <span className="font-numeric text-[12px] text-ink/55">
            {doc.docNumber.trim() || `${SITE_CONFIG.defaultDocPrefix}001`}
          </span>
        </div>

        {/* Quotation vs Tax Invoice Toggle */}
        <div
          className="mt-3 grid grid-cols-2 gap-1 rounded-lg bg-canvas p-1"
          role="tablist"
          aria-label="Document Type"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isInvoice}
            onClick={() => handleDocTypeChange("quotation")}
            className={`min-h-[40px] cursor-pointer rounded-md px-3 py-2 text-[13px] font-medium whitespace-nowrap transition-all duration-150 ${
              !isInvoice
                ? "bg-white text-ink shadow-xs"
                : "text-ink/65 hover:text-ink"
            }`}
          >
            Quotation / Estimate
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isInvoice}
            onClick={() => handleDocTypeChange("invoice")}
            className={`min-h-[40px] cursor-pointer rounded-md px-3 py-2 text-[13px] font-medium whitespace-nowrap transition-all duration-150 ${
              isInvoice
                ? "bg-white text-ink shadow-xs"
                : "text-ink/65 hover:text-ink"
            }`}
          >
            Tax Invoice
          </button>
        </div>

        {/* Doc #, Issue Date, Valid Until / Due Date */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label
              htmlFor="doc-number"
              className="block text-[12px] font-medium text-ink/75"
            >
              Document No.
            </label>
            <input
              id="doc-number"
              type="text"
              value={doc.docNumber}
              onChange={(e) => onUpdateDoc("docNumber", e.target.value)}
              placeholder={`${SITE_CONFIG.defaultDocPrefix}001`}
              className="font-numeric mt-1.5 h-10 w-full rounded-md border border-ink/15 bg-white px-3 text-[13px] font-medium text-ink transition-colors outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/20"
            />
          </div>

          <div>
            <label
              htmlFor="issue-date"
              className="block text-[12px] font-medium text-ink/75"
            >
              Issue Date
            </label>
            <input
              id="issue-date"
              type="date"
              value={doc.issueDate}
              onChange={(e) => onUpdateDoc("issueDate", e.target.value)}
              className="font-numeric mt-1.5 h-10 w-full rounded-md border border-ink/15 bg-white px-2.5 text-[13px] text-ink transition-colors outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/20"
            />
          </div>

          <div>
            <label
              htmlFor="due-date"
              className="block text-[12px] font-medium text-ink/75"
            >
              {isInvoice ? "Due Date" : "Valid Until"}
            </label>
            <input
              id="due-date"
              type="date"
              value={doc.dueDate}
              onChange={(e) => onUpdateDoc("dueDate", e.target.value)}
              className="font-numeric mt-1.5 h-10 w-full rounded-md border border-ink/15 bg-white px-2.5 text-[13px] text-ink transition-colors outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/20"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Client Details */}
      <section className="p-5 sm:p-6">
        <h2 className="text-[13px] font-semibold tracking-tight text-ink">
          Client Details
        </h2>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="client-name"
              className="block text-[12px] font-medium text-ink/75"
            >
              Client Name
            </label>
            <input
              id="client-name"
              type="text"
              value={doc.clientName}
              onChange={(e) => onUpdateDoc("clientName", e.target.value)}
              placeholder="e.g. Aarav Malhotra"
              className="mt-1.5 h-10 w-full rounded-md border border-ink/15 bg-white px-3 text-[13px] text-ink placeholder:text-ink/35 transition-colors outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/20"
            />
          </div>

          <div>
            <label
              htmlFor="client-phone"
              className="block text-[12px] font-medium text-ink/75"
            >
              Phone / WhatsApp
            </label>
            <input
              id="client-phone"
              type="tel"
              value={doc.clientPhone}
              onChange={(e) => onUpdateDoc("clientPhone", e.target.value)}
              placeholder="+91 98110 12345"
              className="font-numeric mt-1.5 h-10 w-full rounded-md border border-ink/15 bg-white px-3 text-[13px] text-ink placeholder:text-ink/35 transition-colors outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/20"
            />
          </div>
        </div>

        <div className="mt-3">
          <label
            htmlFor="client-note"
            className="block text-[12px] font-medium text-ink/75"
          >
            Address or Clinical / Project Note{" "}
            <span className="font-normal text-ink/45">(Optional)</span>
          </label>
          <textarea
            id="client-note"
            rows={2}
            value={doc.clientNote}
            onChange={(e) => onUpdateDoc("clientNote", e.target.value)}
            placeholder="Billing address, patient case reference, or special remarks"
            className="mt-1.5 w-full resize-none rounded-md border border-ink/15 bg-white px-3 py-2 text-[13px] leading-[1.45] text-ink placeholder:text-ink/35 transition-colors outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/20"
          />
        </div>
      </section>

      {/* Section 3: Line Items Builder */}
      <section className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[13px] font-semibold tracking-tight text-ink">
            Services &amp; Line Items
          </h2>
          <button
            type="button"
            onClick={onAddCustomRow}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border border-ink/15 bg-white px-3 py-1.5 text-[12px] font-medium text-ink whitespace-nowrap transition-colors hover:border-ink/35 hover:bg-canvas/60"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Custom Row
          </button>
        </div>

        {/* Quick-Add Preset Services */}
        {SITE_CONFIG.presetServices.length > 0 && (
          <div className="mt-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] font-medium text-ink/60">
                Quick-Add Presets
              </span>
              <select
                aria-label="Quick-add service from dropdown"
                value=""
                onChange={(e) => {
                  const idx = Number(e.target.value);
                  if (!Number.isNaN(idx) && SITE_CONFIG.presetServices[idx]) {
                    onAddPreset(SITE_CONFIG.presetServices[idx]);
                  }
                }}
                className="h-8 max-w-[210px] cursor-pointer rounded border border-ink/12 bg-canvas/60 px-2 text-[11.5px] text-ink outline-none focus-visible:border-accent"
              >
                <option value="" disabled>
                  Select preset service...
                </option>
                {SITE_CONFIG.presetServices.map((service, idx) => (
                  <option key={service.name} value={idx}>
                    {service.name} ({formatINR(service.defaultPrice)})
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {SITE_CONFIG.presetServices.map((service) => (
                <button
                  key={service.name}
                  type="button"
                  onClick={() => onAddPreset(service)}
                  className="group flex min-h-[40px] cursor-pointer items-center justify-between gap-2 rounded-md border border-ink/12 bg-paper px-2.5 py-1.5 text-left transition-colors duration-150 hover:border-accent hover:bg-white"
                >
                  <span className="truncate text-[12px] font-medium text-ink/85 group-hover:text-ink">
                    + {service.name}
                  </span>
                  <span className="font-numeric shrink-0 text-[11.5px] font-semibold text-ink/65 group-hover:text-ink">
                    {formatINR(service.defaultPrice)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Active Editable Rows */}
        <div className="mt-4 space-y-2.5">
          {doc.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-ink/18 bg-canvas/40 px-4 py-7 text-center">
              <FileText
                className="h-5 w-5 text-ink/35"
                aria-hidden="true"
              />
              <p className="mt-2 text-[13px] font-medium text-ink/75">
                No line items added
              </p>
              <p className="mt-0.5 text-[12px] text-ink/50">
                Choose a preset service above or add a custom row.
              </p>
            </div>
          ) : (
            doc.items.map((item, idx) => {
              const rowTotal = roundCurrency(
                Math.max(0, Number(item.qty) || 0) *
                  Math.max(0, Number(item.rate) || 0)
              );

              return (
                <div
                  key={item.id}
                  className="rounded-lg border border-ink/12 bg-paper/70 p-3 transition-colors focus-within:border-accent/70"
                >
                  <div className="flex items-start gap-2">
                    <span className="font-numeric mt-2 w-5 shrink-0 text-[11px] font-semibold text-ink/40">
                      {String(idx + 1).padStart(2, "0")}
                    </span>

                    <div className="min-w-0 flex-1 space-y-2">
                      <input
                        type="text"
                        aria-label={`Item ${idx + 1} description`}
                        value={item.description}
                        onChange={(e) =>
                          onUpdateItem(item.id, { description: e.target.value })
                        }
                        placeholder="Service or procedure name"
                        className="h-9 w-full rounded border border-ink/14 bg-white px-2.5 text-[13px] font-medium text-ink placeholder:text-ink/35 outline-none focus-visible:border-accent"
                      />

                      <div className="grid grid-cols-[1fr_72px_1fr_auto] items-center gap-2">
                        <div>
                          <label className="sr-only">Unit</label>
                          <input
                            type="text"
                            aria-label={`Item ${idx + 1} unit`}
                            value={item.unit}
                            onChange={(e) =>
                              onUpdateItem(item.id, { unit: e.target.value })
                            }
                            placeholder="Unit"
                            className="h-9 w-full rounded border border-ink/14 bg-white px-2.5 text-[12px] text-ink/80 placeholder:text-ink/35 outline-none focus-visible:border-accent"
                          />
                        </div>

                        <div>
                          <label className="sr-only">Quantity</label>
                          <input
                            type="number"
                            min={0}
                            step="1"
                            aria-label={`Item ${idx + 1} quantity`}
                            value={item.qty}
                            onFocus={(e) => e.currentTarget.select()}
                            onChange={(e) =>
                              onUpdateItem(item.id, {
                                qty: Math.max(0, Number(e.target.value)),
                              })
                            }
                            className="font-numeric h-9 w-full rounded border border-ink/14 bg-white px-2 text-right text-[12.5px] font-medium text-ink outline-none focus-visible:border-accent"
                          />
                        </div>

                        <div className="relative">
                          <label className="sr-only">Rate</label>
                          <span className="font-numeric pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[12px] text-ink/45">
                            {SITE_CONFIG.currencySymbol}
                          </span>
                          <input
                            type="number"
                            min={0}
                            step="100"
                            aria-label={`Item ${idx + 1} rate`}
                            value={item.rate}
                            onFocus={(e) => e.currentTarget.select()}
                            onChange={(e) =>
                              onUpdateItem(item.id, {
                                rate: Math.max(0, Number(e.target.value)),
                              })
                            }
                            className="font-numeric h-9 w-full rounded border border-ink/14 bg-white pr-2.5 pl-6 text-right text-[12.5px] font-medium text-ink outline-none focus-visible:border-accent"
                          />
                        </div>

                        <div className="font-numeric min-w-[78px] text-right text-[12.5px] font-semibold text-ink">
                          {formatINR(rowTotal)}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Remove item ${idx + 1}`}
                      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded text-ink/40 transition-colors hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Section 4: Discounts & GST Controls */}
      <section className="p-5 sm:p-6">
        <h2 className="text-[13px] font-semibold tracking-tight text-ink">
          Discounts &amp; GST
        </h2>

        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Discount Control */}
          <div>
            <label
              htmlFor="discount-value"
              className="block text-[12px] font-medium text-ink/75"
            >
              Discount
            </label>
            <div className="mt-1.5 flex h-10 overflow-hidden rounded-md border border-ink/15 bg-white focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
              <div className="flex shrink-0 border-r border-ink/12 bg-canvas/70 p-0.5">
                {(["flat", "percent"] as DiscountType[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onUpdateDoc("discountType", mode)}
                    className={`cursor-pointer rounded px-2.5 text-[12px] font-semibold transition-colors ${
                      doc.discountType === mode
                        ? "bg-white text-ink shadow-2xs"
                        : "text-ink/55 hover:text-ink"
                    }`}
                  >
                    {mode === "flat" ? SITE_CONFIG.currencySymbol : "%"}
                  </button>
                ))}
              </div>
              <input
                id="discount-value"
                type="number"
                min={0}
                max={doc.discountType === "percent" ? 100 : undefined}
                value={doc.discountValue}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => {
                  const raw = Math.max(0, Number(e.target.value) || 0);
                  onUpdateDoc(
                    "discountValue",
                    doc.discountType === "percent" ? Math.min(100, raw) : raw
                  );
                }}
                className="font-numeric w-full bg-transparent px-3 text-right text-[13px] font-medium text-ink outline-none"
              />
            </div>
          </div>

          {/* GST Rate Selector */}
          <div>
            <span className="block text-[12px] font-medium text-ink/75">
              GST Rate
            </span>
            <div
              className="mt-1.5 grid h-10 grid-cols-4 gap-1 rounded-md bg-canvas p-1"
              role="group"
              aria-label="GST Percentage"
            >
              {GST_RATES.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => onUpdateDoc("gstPercent", rate)}
                  className={`font-numeric cursor-pointer rounded text-[12px] font-semibold transition-colors ${
                    doc.gstPercent === rate
                      ? "bg-white text-ink shadow-2xs"
                      : "text-ink/60 hover:text-ink"
                  }`}
                >
                  {rate}%
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Intra-State vs Inter-State Toggle */}
        {doc.gstPercent > 0 && (
          <div className="mt-3">
            <span className="block text-[12px] font-medium text-ink/75">
              GST Supply Mode
            </span>
            <div
              className="mt-1.5 grid grid-cols-2 gap-1 rounded-md bg-canvas p-1"
              role="group"
              aria-label="GST Supply Mode"
            >
              {(
                [
                  {
                    value: "intra" as GstMode,
                    label: "Intra-State (CGST + SGST)",
                  },
                  {
                    value: "inter" as GstMode,
                    label: "Inter-State (IGST)",
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateDoc("gstMode", opt.value)}
                  className={`min-h-[36px] cursor-pointer rounded px-2.5 py-1.5 text-[12px] font-medium whitespace-nowrap transition-colors ${
                    doc.gstMode === opt.value
                      ? "bg-white text-ink shadow-2xs"
                      : "text-ink/60 hover:text-ink"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Section 5: Live Summary & Primary Actions */}
      <section className="bg-paper p-5 sm:p-6">
        <div className="font-numeric flex items-baseline justify-between border-b border-ink/10 pb-3.5">
          <div>
            <span className="block text-[11px] font-medium tracking-[0.12em] text-ink/55 uppercase">
              Estimated Grand Total
            </span>
            <span className="text-[11.5px] text-ink/55">
              {doc.items.length} {doc.items.length === 1 ? "item" : "items"}
              {doc.gstPercent > 0 ? ` · Incl. ${doc.gstPercent}% GST` : ""}
            </span>
          </div>
          <span className="text-[22px] font-bold tracking-tight text-ink">
            {formatINR(totals.grandTotal)}
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onPrint}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-ink px-4 py-2.5 text-[13.5px] font-semibold text-white transition-opacity duration-150 hover:opacity-92"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Download / Print PDF
          </button>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1.5fr_1fr]">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#15803D] px-4 py-2 text-[13px] font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#166534]"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              Send Summary on WhatsApp
            </a>

            <button
              type="button"
              onClick={onReset}
              className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-md border border-ink/18 bg-white px-3 py-2 text-[13px] font-medium text-ink/80 whitespace-nowrap transition-colors duration-150 hover:border-ink/35 hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Reset / New Quote
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
