import { renderHeroOgImage } from "@/lib/og-hero-image";

export const runtime = "nodejs";
export const dynamic = "force-static";

export const alt =
  "Portfolio of Josua Ronaldo — Frontend Engineer, Business Analyst & UI/UX Designer";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/jpeg";

export default async function OpenGraphImage() {
  return renderHeroOgImage();
}
