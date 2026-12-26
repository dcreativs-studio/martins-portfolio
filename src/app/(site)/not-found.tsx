import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="wrap py-24 sm:py-32">
      <h1 className="display text-5xl sm:text-6xl">This page isn&apos;t here</h1>
      <p className="mt-5 text-lg text-muted-foreground">It may have moved. The work is still easy to find.</p>
      <Button asChild size="lg" className="mt-8">
        <Link href="/work">View My Work</Link>
      </Button>
    </div>
  );
}
