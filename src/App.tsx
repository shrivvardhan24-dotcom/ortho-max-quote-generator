import { Printer } from "lucide-react";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { A4Preview } from "./components/A4Preview";
import { EditorPanel } from "./components/EditorPanel";
import { SITE_CONFIG, type PresetService } from "./config/siteConfig";
import type { DocumentState, LineItem } from "./types/document";
import {
  addDaysISO,
  calculateTotals,
  getTodayISO,
} from "./utils/formatters";

type MobileTab = "editor" | "preview";

const STORAGE_KEY = `quote_invoice_draft_${SITE_CONFIG.defaultDocPrefix.replace(/[^a-zA-Z0-9]/g, "") || "default"}`;

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `item_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function createInitialDocument(sequence = 101): DocumentState {
  const today = getTodayISO();
  const initialServices = SITE_CONFIG.presetServices.slice(0, 2);

  return {
    docType: "quotation",
    docNumber: `${SITE_CONFIG.defaultDocPrefix}${new Date().getFullYear()}-${String(sequence).padStart(3, "0")}`,
    issueDate: today,
    dueDate: addDaysISO(today, 15),
    clientName: "",
    clientPhone: "",
    clientNote: "",
    items: initialServices.map((service) => ({
      id: createId(),
      description: service.name,
      unit: service.unit,
      qty: 1,
      rate: service.defaultPrice,
    })),
    discountType: "flat",
    discountValue: 0,
    gstPercent: SITE_CONFIG.defaultGstPercent,
    gstMode: "intra",
  };
}

function createBlankDocument(sequence: number): DocumentState {
  const today = getTodayISO();
  return {
    docType: "quotation",
    docNumber: `${SITE_CONFIG.defaultDocPrefix}${new Date().getFullYear()}-${String(sequence).padStart(3, "0")}`,
    issueDate: today,
    dueDate: addDaysISO(today, 15),
    clientName: "",
    clientPhone: "",
    clientNote: "",
    items: [],
    discountType: "flat",
    discountValue: 0,
    gstPercent: SITE_CONFIG.defaultGstPercent,
    gstMode: "intra",
  };
}

export default function App() {
  const [mobileTab, setMobileTab] = useState<MobileTab>("editor");
  const [quoteCounter, setQuoteCounter] = useState<number>(102);

  const [doc, setDoc] = useState<DocumentState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as DocumentState;
        if (parsed && Array.isArray(parsed.items)) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage read errors in restricted environments
    }
    return createInitialDocument(101);
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
    } catch {
      // Ignore storage write errors
    }
  }, [doc]);

  const totals = useMemo(() => calculateTotals(doc), [doc]);

  const updateDoc = <K extends keyof DocumentState>(
    key: K,
    value: DocumentState[K]
  ) => {
    setDoc((prev) => ({ ...prev, [key]: value }));
  };

  const handleAddPreset = (service: PresetService) => {
    const newItem: LineItem = {
      id: createId(),
      description: service.name,
      unit: service.unit,
      qty: 1,
      rate: service.defaultPrice,
    };
    setDoc((prev) => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const handleAddCustomRow = () => {
    const newItem: LineItem = {
      id: createId(),
      description: "",
      unit: "Unit",
      qty: 1,
      rate: 0,
    };
    setDoc((prev) => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const handleUpdateItem = (id: string, patch: Partial<LineItem>) => {
    setDoc((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const handleRemoveItem = (id: string) => {
    setDoc((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  };

  const handleReset = () => {
    const nextSeq = quoteCounter;
    setQuoteCounter((c) => c + 1);
    setDoc(createBlankDocument(nextSeq));
  };

  const handlePrint = () => {
    window.print();
  };

  const themeVars = {
    "--theme-accent": SITE_CONFIG.theme.accent,
    "--theme-ink": SITE_CONFIG.theme.ink,
    "--theme-paper": SITE_CONFIG.theme.paper,
    "--theme-canvas": SITE_CONFIG.theme.canvas,
  } as CSSProperties;

  return (
    <div
      style={{
        ...themeVars,
        backgroundColor: SITE_CONFIG.theme.canvas,
        color: SITE_CONFIG.theme.ink,
      }}
      className="print-root min-h-screen"
    >
      {/* Slim Top Bar (hidden on print) */}
      <header className="no-print sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-ink/10 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
        <span className="font-luxury truncate text-[21px] font-semibold tracking-[-0.01em] text-ink whitespace-nowrap">
          {SITE_CONFIG.businessName}
        </span>

        {/* Mobile/Tablet Tab Switcher */}
        <div
          className="flex items-center gap-1 rounded-md bg-canvas p-0.5 lg:hidden"
          role="tablist"
          aria-label="Workspace View"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === "editor"}
            onClick={() => setMobileTab("editor")}
            className={`cursor-pointer rounded px-3 py-1.5 text-[12px] font-medium whitespace-nowrap transition-colors ${
              mobileTab === "editor"
                ? "bg-white text-ink shadow-2xs"
                : "text-ink/60 hover:text-ink"
            }`}
          >
            Editor
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === "preview"}
            onClick={() => setMobileTab("preview")}
            className={`cursor-pointer rounded px-3 py-1.5 text-[12px] font-medium whitespace-nowrap transition-colors ${
              mobileTab === "preview"
                ? "bg-white text-ink shadow-2xs"
                : "text-ink/60 hover:text-ink"
            }`}
          >
            A4 Preview
          </button>
        </div>

        {/* Desktop Subtle Metadata */}
        <div className="hidden items-center gap-2 text-[12px] text-ink/55 lg:flex">
          <span>Quotation &amp; Invoice Generator</span>
          <span aria-hidden="true">·</span>
          <span>A4 Print Ready</span>
        </div>

        {/* Single Primary Top Action */}
        <button
          type="button"
          onClick={handlePrint}
          className="hidden min-h-[36px] shrink-0 cursor-pointer items-center gap-2 rounded-md bg-ink px-3.5 py-1.5 text-[12.5px] font-semibold text-white whitespace-nowrap transition-opacity hover:opacity-90 sm:inline-flex"
        >
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          Download PDF
        </button>
      </header>

      {/* Main Split-Screen Workspace */}
      <main className="print-root mx-auto flex max-w-[1600px] flex-col lg:grid lg:grid-cols-[490px_1fr] xl:grid-cols-[520px_1fr]">
        {/* Left Panel: Fast Editor */}
        <aside
          className={`no-print border-r border-ink/10 bg-white lg:block ${
            mobileTab === "editor" ? "block" : "hidden"
          }`}
        >
          <EditorPanel
            doc={doc}
            totals={totals}
            onUpdateDoc={updateDoc}
            onAddPreset={handleAddPreset}
            onAddCustomRow={handleAddCustomRow}
            onUpdateItem={handleUpdateItem}
            onRemoveItem={handleRemoveItem}
            onReset={handleReset}
            onPrint={handlePrint}
          />
        </aside>

        {/* Right Panel: Live A4 Luxury Preview */}
        <section
          className={`print-stage flex-col items-center justify-start px-3 py-5 sm:px-6 sm:py-8 lg:flex xl:px-10 xl:py-10 ${
            mobileTab === "preview" ? "flex" : "hidden"
          }`}
        >
          <div className="no-print mb-3 flex w-full max-w-[794px] items-center justify-between text-[11.5px] text-ink/55">
            <span>Live A4 Sheet Preview (210 × 297 mm)</span>
            <span className="font-numeric">
              {doc.docType === "invoice" ? "Tax Invoice" : "Quotation"}
            </span>
          </div>

          <A4Preview doc={doc} totals={totals} />
        </section>
      </main>
    </div>
  );
}
