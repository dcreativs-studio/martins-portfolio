import { getSettings } from "@/lib/content";
import { cn } from "@/lib/utils";

/** Only real channels are linked. Missing ones are noted while preview mode is on. */
export async function ContactLinks({ large = false }: { large?: boolean }) {
  const { email, whatsapp, whatsappUrl, socials, previewMode } = await getSettings();
  const links = [
    ...(whatsappUrl ? [{ label: "WhatsApp", detail: whatsapp, href: whatsappUrl }] : []),
    ...(email ? [{ label: "Email", detail: email, href: `mailto:${email}` }] : []),
    ...socials.map((s) => ({ label: s.label, detail: s.handle, href: s.url })),
  ];
  const missing = previewMode
    ? [!whatsappUrl && "WhatsApp", !email && "Email", !socials.length && "Social links"].filter(Boolean)
    : [];

  return (
    <ul className={cn(large && "divide-y border-y")}>
      {links.map(({ label, detail, href }) => (
        <li key={href}>
          <a
            href={href}
            {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className={cn(
              "flex flex-wrap items-baseline gap-x-3 py-2 decoration-gold decoration-2 underline-offset-4 hover:underline",
              large && "justify-between py-4 text-lg",
            )}
          >
            <span className={cn(large && "font-medium")}>{label}</span>
            {large && <span className="break-all text-muted-foreground">{detail}</span>}
          </a>
        </li>
      ))}
      {missing.map((label) => (
        <li
          key={String(label)}
          className={cn("flex justify-between gap-3 py-2 text-muted-foreground", large && "py-4 text-lg")}
        >
          <span>{label}</span>
          <span>To be added</span>
        </li>
      ))}
    </ul>
  );
}
