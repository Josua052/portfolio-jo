import type { Metadata } from "next";
import PromoStudioClient from "@/components/promo/PromoStudioClient";

export const metadata: Metadata = {
  title: "Promo MP4 Studio | Josua Ronaldo",
  description: "Internal browser-based 60fps MP4 promo exporter for Josua Ronaldo Portfolio.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PromoPage() {
  return <PromoStudioClient />;
}
