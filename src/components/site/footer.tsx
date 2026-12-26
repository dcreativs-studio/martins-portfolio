import Link from "next/link";
import { getNav, getSettings } from "@/lib/content";
import { ContactLinks } from "./contact-links";
import { Wordmark } from "./logo";

export async function Footer() {
  const [settings, nav] = await Promise.all([getSettings(), getNav()]);
  return (
    <footer className="dark overflow-hidden border-t bg-background text-foreground">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-lg font-semibold tracking-tight">{settings.name}</p>
          <p className="mt-1 text-muted-foreground">{settings.role}</p>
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
      <div className="wrap pb-6 text-sm text-muted-foreground">© {settings.brand}</div>
      {/* Decorative: runs almost edge to edge and sinks into the background. */}
      <div className="px-3 sm:px-6">
        <Wordmark className="-mb-[2.5%] h-auto w-full mask-[linear-gradient(to_bottom,black_25%,rgb(0_0_0/0.12)_95%)]" />
      </div>
    </footer>
  );
}
