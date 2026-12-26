import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "Educational and professional disclaimer for TaxPeCharcha.",
};

export default function DisclaimerPage() {
  return (
    <div className="bg-background py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <h1 className="font-serif text-4xl font-semibold text-heading">
          Disclaimer
        </h1>
        <div className="tpc-prose mt-8">
          <p>
            The information provided on <strong>TaxPeCharcha</strong> is for
            general educational and informational purposes only.
          </p>
          <p>
            Indian tax laws, GST rules, notifications, and compliance deadlines
            are subject to frequent amendments by the Central Board of Direct
            Taxes (CBDT), Central Board of Indirect Taxes and Customs (CBIC),
            and other statutory authorities.
          </p>
          <p>
            Content published on this platform should not be construed as
            individualized professional, legal, or tax advice. Before making
            financial or compliance decisions, please consult a qualified
            professional regarding your specific circumstances.
          </p>
        </div>
      </div>
    </div>
  );
}
