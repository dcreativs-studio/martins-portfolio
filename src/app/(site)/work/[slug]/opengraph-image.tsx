import { notFound } from "next/navigation";
import { getProjects } from "@/lib/content";
import { shareImage, shareSize } from "@/lib/share-image";

export const alt = "A video project by Okonta";
export const size = shareSize;
export const contentType = "image/jpeg";

export async function generateStaticParams() {
  return (await getProjects()).map(({ slug }) => ({ slug }));
}

export default async function ProjectImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = (await getProjects()).find((p) => p.slug === slug);
  if (!project) notFound();
  return shareImage({
    title: project.title,
    subtitle: project.categoryName || "Video project",
    image: project.poster,
    wide: project.orientation === "landscape",
  });
}
