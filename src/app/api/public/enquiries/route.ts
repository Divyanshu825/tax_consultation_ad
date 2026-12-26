import { NextResponse } from "next/server";
import { z } from "zod";
import { createEnquiry } from "@/services/platform.service";

const enquirySchema = z.object({
  fullName: z.string().min(2, "Full name is required").max(120),
  email: z.string().email("Valid email is required").max(160),
  phone: z.string().min(7, "Valid phone number is required").max(20),
  subject: z.string().min(2, "Subject is required").max(200),
  serviceInterestedIn: z.string().min(1, "Please select a service").max(120),
  message: z.string().min(10, "Please provide more details (min 10 chars)").max(3000),
  sourcePage: z.string().optional(),
  website: z.string().optional(), // honeypot
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = enquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    // Honeypot spam check
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json({ ok: true, id: "accepted" }, { status: 200 });
    }

    const { website: _honeypot, ...enquiryData } = parsed.data;
    const id = await createEnquiry(enquiryData);

    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    console.error("Enquiry submission error:", err);
    return NextResponse.json(
      { error: "Unable to submit enquiry right now. Please try again later." },
      { status: 500 }
    );
  }
}
