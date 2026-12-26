import Image from "next/image";
import { getClients } from "@/lib/content";

export async function Logos() {
  const clients = await getClients();
  if (!clients.length) return null;
  return (
    <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border md:grid-cols-4">
      {clients.map(({ slug, name, logo, url }) => {
        const mark = logo ? (
          <Image src={logo} alt={name} width={160} height={56} className="max-h-12 w-auto object-contain" />
        ) : (
          <span className="text-muted-foreground">{name}</span>
        );
        return (
          <li key={slug} className="grid min-h-28 grow place-items-center bg-background p-6">
            {url ? (
              <a href={url} target="_blank" rel="noopener noreferrer">
                {mark}
              </a>
            ) : (
              mark
            )}
          </li>
        );
      })}
    </ul>
  );
}
