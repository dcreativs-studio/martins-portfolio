import Link from "next/link";
import { getNav, getSettings } from "@/lib/content";
import { ContactLinks } from "./contact-links";

export async function Footer() {
  const [settings, nav] = await Promise.all([getSettings(), getNav()]);
  return (
    <footer className="dark border-t bg-background text-foreground">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-lg font-semibold tracking-tight">{settings.brand}</p>
          <p className="mt-1 text-muted-foreground">
            {settings.name}, {settings.role}
          </p>
        </div>
        <nav aria-label="Footer">
          <ul>
            {[...nav, { href: "/contact", label: "Contact" }].map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="inline-block py-2 text-muted-foreground hover:text-foreground">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ContactLinks />
      </div>
      <div className="wrap pb-8 text-sm text-muted-foreground">© {settings.brand}</div>
    </footer>
  );
}
