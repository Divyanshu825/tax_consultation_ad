import { Resend } from "resend";
import { getSiteUrl, isResendConfigured } from "@/config/env";

function getResendClient(): Resend | null {
  if (!isResendConfigured()) return null;
  return new Resend(process.env.RESEND_API_KEY!.trim());
}

export async function sendNewsletterConfirmationEmail(params: {
  email: string;
  name?: string;
  verificationToken: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const resend = getResendClient();
  if (!resend) {
    return { sent: false, reason: "RESEND_API_KEY is not configured" };
  }

  const from =
    process.env.RESEND_FROM_EMAIL?.trim() || "TaxPeCharcha <noreply@taxpecharcha.in>";
  const verifyUrl = `${getSiteUrl()}/api/public/newsletter/verify?token=${encodeURIComponent(
    params.verificationToken
  )}`;

  try {
    await resend.emails.send({
      from,
      to: params.email,
      subject: "Confirm your TaxPeCharcha Dispatch subscription",
      html: `
        <div style="font-family: Inter, Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #0F172A;">
          <h2 style="color: #0B132B;">Welcome to TaxPeCharcha${
            params.name ? `, ${params.name}` : ""
          }</h2>
          <p>Thank you for subscribing to weekly Indian Income Tax, GST, and Compliance briefings.</p>
          <p>Please verify your email address by clicking the button below:</p>
          <p style="margin: 24px 0;">
            <a href="${verifyUrl}" style="background:#2563EB;color:#FFFFFF;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;">
              Confirm Subscription
            </a>
          </p>
          <p style="font-size: 12px; color: #64748B;">If you did not request this subscription, you can safely ignore this email.</p>
        </div>
      `,
    });
    return { sent: true };
  } catch (error) {
    console.error("Resend newsletter error:", error);
    return { sent: false, reason: "Failed to dispatch email" };
  }
}

export async function sendConsultationConfirmationEmail(params: {
  email: string;
  name: string;
  subject: string;
  category: string;
}): Promise<{ sent: boolean }> {
  const resend = getResendClient();
  if (!resend) return { sent: false };

  const from =
    process.env.RESEND_FROM_EMAIL?.trim() || "TaxPeCharcha <noreply@taxpecharcha.in>";

  try {
    await resend.emails.send({
      from,
      to: params.email,
      subject: `Inquiry Received: ${params.subject}`,
      html: `
        <div style="font-family: Inter, Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #0F172A;">
          <h2 style="color: #0B132B;">Consultation Inquiry Logged</h2>
          <p>Dear ${params.name},</p>
          <p>We have received your consultation inquiry regarding <strong>${params.category}</strong> (${params.subject}).</p>
          <p>A verified TaxPeCharcha advisor will review your inquiry and reach out to coordinate next steps.</p>
          <p style="font-size: 12px; color: #64748B;">Note: Submitting an inquiry does not establish an engagement or confirm a live slot until confirmed by the advisor.</p>
        </div>
      `,
    });
    return { sent: true };
  } catch (error) {
    console.error("Resend consultation email error:", error);
    return { sent: false };
  }
}
