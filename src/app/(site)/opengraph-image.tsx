import { getSettings } from "@/lib/content";
import { shareImage, shareSize } from "@/lib/share-image";

export const alt = "Okonta, the portfolio of Martins Chukwuma";
export const size = shareSize;
export const contentType = "image/jpeg";

export default async function OpenGraphImage() {
  const { name, role, portrait } = await getSettings();
  return shareImage({ subtitle: `${name}, ${role}`, image: portrait });
}
