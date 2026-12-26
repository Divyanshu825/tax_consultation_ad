import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms and Conditions for using TaxPeCharcha.",
};

export default function TermsPage() {
  return (
    <div className="bg-background py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <h1 className="font-serif text-4xl font-semibold text-heading">
          Terms &amp; Conditions
        </h1>
        <p className="mt-3 text-xs text-muted-foreground">
          Last updated: {new Date().getFullYear()}
        </p>

        <div className="tpc-prose mt-8">
          <p>
            By accessing and using TaxPeCharcha, you agree to comply with these
            Terms &amp; Conditions.
          </p>
          <h2>Educational Use</h2>
          <p>
            All articles, guides, and resources published on TaxPeCharcha are
            for general informational and educational purposes only.
          </p>
          <h2>Account Responsibility</h2>
          <p>
            If you register for an account, you are responsible for maintaining
            the confidentiality of your login credentials.
          </p>
          <h2>Modifications</h2>
          <p>
            We reserve the right to update these terms at any time without prior
            notice.
          </p>
        </div>
      </div>
    </div>
  );
}
