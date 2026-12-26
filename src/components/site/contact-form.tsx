"use client";

import { useActionState, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { sendEnquiry, type EnquiryState } from "@/app/(site)/contact/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initial: EnquiryState = { status: "idle" };

/**
 * Sends by email when Resend is configured. Otherwise the same form opens a
 * pre-filled WhatsApp or email message, so it works from day one.
 */
export function ContactForm({
  emailReady,
  email,
  whatsappUrl,
  services,
}: {
  emailReady: boolean;
  email: string;
  whatsappUrl: string | null;
  services: { slug: string; title: string }[];
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const requested = useSearchParams().get("service");
  const preselected = services.find((s) => s.slug === requested)?.title ?? "";
  const [values, setValues] = useState({ name: "", email: "", service: preselected, message: "" });
  const [state, action, pending] = useActionState(sendEnquiry, initial);
  const [opened, setOpened] = useState("");

  const field = (key: keyof typeof values) => ({
    id: key,
    name: key,
    value: values[key],
    onChange: (e: { target: { value: string } }) => setValues((v) => ({ ...v, [key]: e.target.value })),
  });

  const handOff = (channel: "WhatsApp" | "email") => {
    if (!formRef.current?.reportValidity()) return;
    const body = [
      `Hi, I'm ${values.name}.`,
      values.service && `I'm interested in: ${values.service}`,
      values.message,
      `You can reach me at ${values.email}.`,
    ]
      .filter(Boolean)
      .join("\n\n");
    if (channel === "WhatsApp") {
      window.open(`${whatsappUrl}?text=${encodeURIComponent(body)}`, "_blank", "noopener,noreferrer");
    } else {
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(`Project enquiry from ${values.name}`)}&body=${encodeURIComponent(body)}`;
    }
    setOpened(`Your message is ready in ${channel}. Press send there to finish.`);
  };

  if (state.status === "sent") {
    return (
      <div role="status" className="self-start border-t-2 border-gold pt-6">
        <h2 className="text-2xl font-semibold tracking-tight">Message sent</h2>
        <p className="mt-2 text-lg text-muted-foreground">Thank you. I&apos;ll reply to {values.email}.</p>
      </div>
    );
  }

  const primary = emailReady ? "send" : whatsappUrl ? "WhatsApp" : email ? "email" : null;

  return (
    <form
      ref={formRef}
      action={emailReady ? action : undefined}
      onSubmit={
        emailReady
          ? undefined
          : (e) => {
              e.preventDefault();
              if (primary === "WhatsApp" || primary === "email") handOff(primary);
            }
      }
      className="space-y-6"
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input {...field("name")} required maxLength={100} autoComplete="name" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input {...field("email")} type="email" required maxLength={200} autoComplete="email" />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="service">What do you need?</Label>
        <select
          {...field("service")}
          className="h-12 w-full rounded-md border border-input bg-background px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <option value="">Not sure yet</option>
          {services.map(({ slug, title }) => (
            <option key={slug} value={title}>
              {title}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="message">About the project</Label>
        <Textarea
          {...field("message")}
          required
          minLength={10}
          maxLength={5000}
          aria-describedby="message-hint"
        />
        <p id="message-hint" className="text-sm text-muted-foreground">
          What the video is for, roughly how long, and when you need it.
        </p>
      </div>
      <div className="hidden" aria-hidden>
        <label>
          Leave this empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        {primary === "send" && (
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? "Sending..." : "Send message"}
          </Button>
        )}
        {primary === "WhatsApp" && (
          <Button type="submit" size="lg">
            Continue on WhatsApp
          </Button>
        )}
        {primary === "email" && (
          <Button type="submit" size="lg">
            Continue by email
          </Button>
        )}
        {primary === "WhatsApp" && email && (
          <Button type="button" size="lg" variant="outline" onClick={() => handOff("email")}>
            Continue by email
          </Button>
        )}
        {!primary && (
          <Button type="submit" size="lg" disabled>
            Send message
          </Button>
        )}
      </div>
      {!primary && (
        <p className="text-muted-foreground">
          This form switches on once a WhatsApp number or email address is added.
        </p>
      )}
      <p role="status" className="empty:hidden">
        {opened}
      </p>
      {state.status === "error" && (
        <p role="alert" className="text-destructive">
          {state.error}
        </p>
      )}
    </form>
  );
}
