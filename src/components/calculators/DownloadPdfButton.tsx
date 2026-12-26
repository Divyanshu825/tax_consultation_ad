"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Download, Loader2 } from "lucide-react";
import {
  generateCalculatorPdfReport,
  type CalculatorPdfReportOptions,
} from "@/lib/pdf/calculator-report";

export function DownloadPdfButton({
  getReportOptions,
  className = "",
}: {
  getReportOptions: () => CalculatorPdfReportOptions;
  className?: string;
}) {
  const [generating, setGenerating] = useState(false);

  const handleDownload = async () => {
    if (generating) return;
    setGenerating(true);
    try {
      const opts = getReportOptions();
      await generateCalculatorPdfReport(opts);
      toast.success("PDF report downloaded!");
    } catch (err) {
      console.error("PDF generation error:", err);
      toast.error("Failed to generate PDF report.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={generating}
      className={`inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60 ${className}`}
    >
      {generating ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Download className="h-3.5 w-3.5" />
      )}
      {generating ? "Generating..." : "Download PDF"}
    </button>
  );
}
