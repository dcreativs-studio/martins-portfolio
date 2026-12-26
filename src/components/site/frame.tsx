import Image from "next/image";
import { cn } from "@/lib/utils";

/** Safe-area corner marks, borrowed from an editor's viewer. */
function SafeArea() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-[7%]">
      <span className="absolute top-0 left-0 size-4 border-t border-l border-gold" />
      <span className="absolute top-0 right-0 size-4 border-t border-r border-gold" />
      <span className="absolute bottom-0 left-0 size-4 border-b border-l border-gold" />
      <span className="absolute right-0 bottom-0 size-4 border-r border-b border-gold" />
    </span>
  );
}

/** Fills its parent with an image, or a labelled empty frame until there is one. */
export function Frame({
  src,
  alt,
  label,
  sizes,
  className,
  preload,
  marks = true,
}: {
  src: string | null;
  alt: string;
  label?: string;
  sizes: string;
  className?: string;
  preload?: boolean;
  marks?: boolean;
}) {
  if (src) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        preload={preload}
        className={cn("object-cover", className)}
      />
    );
  }
  return (
    <span className="absolute inset-0 grid place-items-center bg-[#1d2025] text-center">
      {marks && <SafeArea />}
      {label && <span className="max-w-[70%] text-sm text-[#a9adb4]">{label}</span>}
    </span>
  );
}
