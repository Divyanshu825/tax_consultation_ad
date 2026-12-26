import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { BrandLogo } from "./Navbar";
import { NewsletterForm } from "@/components/common/NewsletterForm";

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Blogs & Insights", href: "/blogs" },
  { label: "Contact Us", href: "/contact" },
];

const SERVICE_LINKS = [
  { label: "Income Tax Consultation", href: "/services/income-tax-consultation" },
  { label: "GST Registration & Compliance", href: "/services/gst-registration-compliance" },
  { label: "GST Return Filing", href: "/services/gst-return-filing" },
  { label: "Business Tax Advisory", href: "/services/business-tax-advisory" },
  { label: "TDS Compliance", href: "/services/tds-compliance" },
];

const CATEGORY_LINKS = [
  { label: "Income Tax", href: "/blogs?category=income-tax" },
  { label: "GST", href: "/blogs?category=gst" },
  { label: "Business & Finance", href: "/blogs?category=business-finance" },
  { label: "General", href: "/blogs?category=general" },
];

export function Footer() {
  const currentYear = 2026;

  return (
    <footer className="border-t border-border bg-surface text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Brand & Newsletter */}
          <div className="lg:col-span-4">
            <BrandLogo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-foreground">
              An Indian tax, GST, and financial compliance knowledge platform
              built to bring clarity, practical guidance, and confidence to
              individuals and businesses.
            </p>

            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-heading">
                Subscribe to Tax &amp; Compliance Briefs
              </p>
              <div className="mt-2.5 max-w-sm">
                <NewsletterForm />
              </div>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-heading">
                Platform
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {QUICK_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-foreground transition-colors hover:text-secondary"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-heading">
                Services
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {SERVICE_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-foreground transition-colors hover:text-secondary"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-heading">
                Categories &amp; Contact
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {CATEGORY_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-foreground transition-colors hover:text-secondary"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-6 space-y-2 border-t border-border pt-4 text-xs text-foreground">
                <p className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-secondary" />
                  <span>contact@taxpecharcha.in</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-secondary" />
                  <span>+91 98765 43210</span>
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-secondary" />
                  <span>New Delhi, India</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Educational Disclaimer & Bottom Bar */}
        <div className="mt-12 border-t border-border pt-6">
          <p className="text-xs leading-relaxed text-muted-foreground">
            <strong>Educational Disclaimer:</strong> Tax laws, GST rules, and
            compliance deadlines in India are subject to periodic amendments.
            Content published on TaxPeCharcha is for educational and
            informational purposes only and should not be construed as
            individualized professional, legal, or tax advice.
          </p>

          <div className="mt-5 flex flex-col items-start justify-between gap-4 border-t border-border pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center">
            <p>&copy; {currentYear} TaxPeCharcha. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-5">
              <Link href="/privacy-policy" className="hover:text-heading">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-heading">
                Terms &amp; Conditions
              </Link>
              <Link href="/disclaimer" className="hover:text-heading">
                Disclaimer
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
