import { SITE_CONFIG } from "../config/siteConfig";
import type { CalculatedTotals, DocumentState } from "../types/document";
import {
  amountInIndianWords,
  formatDisplayDate,
  formatINR,
  roundCurrency,
} from "../utils/formatters";

interface A4PreviewProps {
  doc: DocumentState;
  totals: CalculatedTotals;
}

export function A4Preview({ doc, totals }: A4PreviewProps) {
  const isInvoice = doc.docType === "invoice";
  const docBadgeLabel = isInvoice ? "TAX INVOICE" : "QUOTATION";
  const dueDateLabel = isInvoice ? "Due Date" : "Valid Until";
  const hasGstNumber = SITE_CONFIG.gstNumber.trim().length > 0;

  return (
    <article
      className="a4-sheet relative flex w-full max-w-[794px] aspect-[210/297] flex-col justify-between overflow-hidden border border-ink/10 bg-paper text-ink shadow-[0_24px_64px_-16px_rgba(21,22,24,0.14)]"
      aria-label="Live A4 Document Preview"
    >
      {/* Top architectural accent bar */}
      <div className="h-[5px] w-full shrink-0 bg-accent" />

      <div className="flex flex-1 flex-col justify-between px-7 py-6 sm:px-11 sm:py-9 print:px-[14mm] print:py-[12mm]">
        {/* Upper Section: Header + Bill To + Table */}
        <div>
          {/* Document Header */}
          <header className="flex flex-col gap-4 border-b border-ink/12 pb-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-[62%]">
              <h1 className="font-luxury text-[26px] leading-[1.08] font-semibold tracking-[-0.01em] text-ink sm:text-[32px]">
                {SITE_CONFIG.businessName}
              </h1>
              <p className="mt-1 text-[11px] font-medium tracking-[0.14em] text-accent uppercase">
                {SITE_CONFIG.tagline}
              </p>
              <div className="mt-3 space-y-0.5 text-[10.5px] leading-[1.5] text-ink/72">
                <p>{SITE_CONFIG.address}</p>
                <p className="font-numeric">
                  {SITE_CONFIG.phone}
                  <span className="mx-1.5 text-ink/30">·</span>
                  {SITE_CONFIG.email}
                </p>
                {hasGstNumber && (
                  <p className="font-numeric font-medium text-ink/85">
                    GSTIN: {SITE_CONFIG.gstNumber}
                  </p>
                )}
              </div>
            </div>

            {/* Right Metadata Block */}
            <div className="flex flex-col items-start sm:items-end">
              <div className="border border-accent px-3 py-1 text-[10.5px] font-semibold tracking-[0.18em] text-accent">
                {docBadgeLabel}
              </div>

              <dl className="font-numeric mt-3.5 grid grid-cols-[auto_auto] gap-x-4 gap-y-1 text-[10.5px]">
                <dt className="text-ink/55 sm:text-right">Document No.</dt>
                <dd className="font-semibold text-ink sm:text-right">
                  {doc.docNumber.trim() || `${SITE_CONFIG.defaultDocPrefix}001`}
                </dd>

                <dt className="text-ink/55 sm:text-right">Issue Date</dt>
                <dd className="font-medium text-ink sm:text-right">
                  {formatDisplayDate(doc.issueDate)}
                </dd>

                <dt className="text-ink/55 sm:text-right">{dueDateLabel}</dt>
                <dd className="font-medium text-ink sm:text-right">
                  {formatDisplayDate(doc.dueDate)}
                </dd>
              </dl>
            </div>
          </header>

          {/* Bill To & Supply Metadata */}
          <section className="mt-5 grid grid-cols-1 gap-4 border-b border-ink/10 pb-5 sm:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="text-[9.5px] font-semibold tracking-[0.16em] text-accent uppercase">
                {isInvoice ? "Billed To" : "Prepared For"}
              </p>
              <p className="mt-1.5 text-[14px] font-semibold tracking-[-0.01em] text-ink">
                {doc.clientName.trim() || "Valued Client"}
              </p>
              {doc.clientPhone.trim() && (
                <p className="font-numeric mt-0.5 text-[11px] text-ink/75">
                  {doc.clientPhone.trim()}
                </p>
              )}
              {doc.clientNote.trim() && (
                <p className="mt-1 whitespace-pre-line text-[10.5px] leading-[1.45] text-ink/70">
                  {doc.clientNote.trim()}
                </p>
              )}
            </div>

            <div className="flex flex-col justify-start sm:items-end sm:text-right">
              <p className="text-[9.5px] font-semibold tracking-[0.16em] text-accent uppercase">
                Billing Details
              </p>
              <div className="font-numeric mt-1.5 space-y-0.5 text-[10.5px] text-ink/75">
                <p>Currency: INR ({SITE_CONFIG.currencySymbol})</p>
                <p>
                  Tax Regime:{" "}
                  {doc.gstPercent === 0
                    ? "Exempt / Nil GST"
                    : doc.gstMode === "intra"
                      ? `Intra-State (${doc.gstPercent}% CGST+SGST)`
                      : `Inter-State (${doc.gstPercent}% IGST)`}
                </p>
              </div>
            </div>
          </section>

          {/* Line Items Table */}
          <section className="mt-5">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-ink/20 text-[9.5px] font-semibold tracking-[0.14em] text-ink/60 uppercase">
                  <th className="w-7 py-2 pr-2 font-semibold">#</th>
                  <th className="py-2 pr-3 font-semibold">Description</th>
                  <th className="w-16 py-2 px-2 text-right font-semibold">
                    Qty
                  </th>
                  <th className="w-24 py-2 px-2 text-right font-semibold">
                    Rate
                  </th>
                  <th className="w-28 py-2 pl-2 text-right font-semibold">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/8 text-[11px]">
                {doc.items.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-8 text-center text-[11px] text-ink/45"
                    >
                      Add services or custom line items from the editor to
                      populate this document.
                    </td>
                  </tr>
                ) : (
                  doc.items.map((item, index) => {
                    const qty = Math.max(0, Number(item.qty) || 0);
                    const rate = Math.max(0, Number(item.rate) || 0);
                    const lineAmount = roundCurrency(qty * rate);

                    return (
                      <tr key={item.id} className="align-top">
                        <td className="font-numeric py-2.5 pr-2 text-ink/50">
                          {String(index + 1).padStart(2, "0")}
                        </td>
                        <td className="py-2.5 pr-3">
                          <p className="font-medium text-ink">
                            {item.description.trim() || "Untitled Service"}
                          </p>
                          {item.unit.trim() && (
                            <p className="mt-0.5 text-[9.5px] text-ink/52">
                              Unit: {item.unit.trim()}
                            </p>
                          )}
                        </td>
                        <td className="font-numeric py-2.5 px-2 text-right text-ink/85">
                          {qty}
                        </td>
                        <td className="font-numeric py-2.5 px-2 text-right text-ink/85">
                          {formatINR(rate)}
                        </td>
                        <td className="font-numeric py-2.5 pl-2 text-right font-semibold text-ink">
                          {formatINR(lineAmount)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </section>

          {/* Totals Block */}
          <section className="mt-5 flex flex-col items-end border-t border-ink/15 pt-4">
            <div className="font-numeric w-full max-w-[270px] space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between text-ink/75">
                <span>Subtotal</span>
                <span className="font-medium text-ink">
                  {formatINR(totals.subtotal)}
                </span>
              </div>

              {totals.discountAmount > 0 && (
                <div className="flex items-center justify-between text-ink/75">
                  <span>
                    Discount
                    {doc.discountType === "percent"
                      ? ` (${Math.min(100, Math.max(0, doc.discountValue))}%)`
                      : ""}
                  </span>
                  <span className="font-medium text-ink">
                    −{formatINR(totals.discountAmount)}
                  </span>
                </div>
              )}

              {totals.discountAmount > 0 && doc.gstPercent > 0 && (
                <div className="flex items-center justify-between border-t border-ink/8 pt-1.5 text-ink/75">
                  <span>Taxable Value</span>
                  <span className="font-medium text-ink">
                    {formatINR(totals.taxableAmount)}
                  </span>
                </div>
              )}

              {doc.gstPercent > 0 && doc.gstMode === "intra" && (
                <>
                  <div className="flex items-center justify-between text-ink/75">
                    <span>CGST ({doc.gstPercent / 2}%)</span>
                    <span className="font-medium text-ink">
                      {formatINR(totals.cgstAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-ink/75">
                    <span>SGST ({doc.gstPercent / 2}%)</span>
                    <span className="font-medium text-ink">
                      {formatINR(totals.sgstAmount)}
                    </span>
                  </div>
                </>
              )}

              {doc.gstPercent > 0 && doc.gstMode === "inter" && (
                <div className="flex items-center justify-between text-ink/75">
                  <span>IGST ({doc.gstPercent}%)</span>
                  <span className="font-medium text-ink">
                    {formatINR(totals.igstAmount)}
                  </span>
                </div>
              )}

              <div className="mt-2 flex items-baseline justify-between border-t-2 border-b border-t-ink border-b-accent/40 py-2.5">
                <span className="text-[11px] font-semibold tracking-[0.12em] uppercase">
                  Grand Total
                </span>
                <span className="text-[16px] font-bold tracking-[-0.01em] text-ink">
                  {formatINR(totals.grandTotal)}
                </span>
              </div>
            </div>

            <p className="mt-2 text-right text-[9.5px] text-ink/60">
              Amount in words:{" "}
              <span className="font-medium text-ink/80">
                {amountInIndianWords(totals.grandTotal)}
              </span>
            </p>
          </section>
        </div>

        {/* Lower Section: UPI Payment, Terms, Signatory & Credit */}
        <footer className="mt-6 border-t border-ink/12 pt-4">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-[1.5fr_1fr]">
            <div className="space-y-3">
              <div>
                <p className="text-[9.5px] font-semibold tracking-[0.16em] text-accent uppercase">
                  Payment Details
                </p>
                <p className="font-numeric mt-1 text-[11px] text-ink/85">
                  UPI ID:{" "}
                  <span className="font-semibold text-ink">
                    {SITE_CONFIG.upiId}
                  </span>
                </p>
              </div>

              {SITE_CONFIG.terms.length > 0 && (
                <div>
                  <p className="text-[9.5px] font-semibold tracking-[0.16em] text-ink/55 uppercase">
                    Terms &amp; Conditions
                  </p>
                  <ol className="mt-1 space-y-0.5 text-[9.5px] leading-[1.45] text-ink/68">
                    {SITE_CONFIG.terms.map((term, idx) => (
                      <li key={idx}>
                        {idx + 1}. {term}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>

            <div className="flex flex-col items-start justify-end sm:items-end">
              <div className="w-48 pt-6 text-left sm:text-right">
                <div className="border-t border-ink/35 pt-1.5">
                  <p className="text-[10px] font-semibold tracking-[0.08em] text-ink uppercase">
                    Authorized Signatory
                  </p>
                  <p className="mt-0.5 text-[9.5px] text-ink/60">
                    For {SITE_CONFIG.businessName}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {SITE_CONFIG.creditText.trim() && (
            <div className="mt-4 flex items-center justify-between border-t border-ink/8 pt-2 text-[9px] text-ink/45">
              <span>{SITE_CONFIG.businessName}</span>
              <span>{SITE_CONFIG.creditText}</span>
            </div>
          )}
        </footer>
      </div>
    </article>
  );
}
