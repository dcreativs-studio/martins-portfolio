"use server";

import { z } from "zod";
import { getSettings } from "@/lib/content";

const enquiry = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email().max(200),
  service: z.string().trim().max(100),
  message: z.string().trim().min(10).max(5000),
});

export type EnquiryState = { status: "idle" | "sent" | "error"; error?: string };

export async function sendEnquiry(_: EnquiryState, form: FormData): Promise<EnquiryState> {
  // Hidden field that only bots fill in.
  if (form.get("website")) return { status: "sent" };

  const parsed = enquiry.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    return { status: "error", error: "Check your name, email address and message, then send again." };
  }

  const failed: EnquiryState = {
    status: "error",
    error: "Your message was not sent. Please use one of the direct contact options instead.",
  };
  const key = process.env.RESEND_API_KEY;
  const { email: to } = await getSettings();
  if (!key || !to) return failed;

  const { name, email, service, message } = parsed.data;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM ?? "Portfolio <onboarding@resend.dev>",
        to,
        reply_to: email,
        subject: `Project enquiry from ${name.replace(/[\r\n]+/g, " ")}`,
        text: `Name: ${name}\nEmail: ${email}\nService: ${service || "Not specified"}\n\n${message}`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return { status: "sent" };
    console.error("Contact form: Resend returned", response.status, await response.text());
  } catch (error) {
    console.error("Contact form: request failed", error);
  }
  return failed;
}
