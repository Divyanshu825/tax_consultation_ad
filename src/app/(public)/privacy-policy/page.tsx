import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for TaxPeCharcha.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-background py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <h1 className="font-serif text-4xl font-semibold text-heading">
          Privacy Policy
        </h1>
        <p className="mt-3 text-xs text-muted-foreground">
          Last updated: {new Date().getFullYear()}
        </p>

        <div className="tpc-prose mt-8">
          <p>
            TaxPeCharcha respects your privacy and is committed to protecting
            the personal information you share with us through our website,
            enquiry forms, and newsletter subscriptions.
          </p>
          <h2>Information We Collect</h2>
          <p>
            When you submit an enquiry, create an account, or subscribe to our
            newsletter, we may collect your name, email address, phone number,
            and the details of your request.
          </p>
          <h2>How We Use Information</h2>
          <p>
            We use this information solely to respond to your enquiries,
            provide requested educational updates, and improve our platform. We
            do not sell or rent your personal data to third parties.
          </p>
          <h2>Contact</h2>
          <p>
            For any privacy-related questions, please reach out to{" "}
            <a href="mailto:contact@taxpecharcha.in">contact@taxpecharcha.in</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
