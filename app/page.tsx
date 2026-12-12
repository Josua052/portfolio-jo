import type { Metadata } from "next";
import dynamic from "next/dynamic";
import HeroSection from "@/components/sections/HeroSection";
import { SITE_URL } from "@/config/hero";

const AtGlanceSection = dynamic(() => import("@/components/sections/Home/AtGlanceSection"), { ssr: true });
const AboutQuotes = dynamic(() => import("@/components/sections/About/Quotes"), { ssr: true });
const ContactSection = dynamic(() => import("@/components/sections/Home/ContactSection"), { ssr: true });
const TestimonialsSection = dynamic(() => import("@/components/sections/Testimonial/TestimonialsSection"), { ssr: true });

// Revalidate every 60s so social/WhatsApp link-preview crawlers always get an instant edge response
export const revalidate = 60;

const HOME_DESCRIPTION =
  "Explore my projects, skills, and experience in Business Analysis, UI/UX Design, and Frontend Development.";

export const metadata: Metadata = {
  title: "Portfolio of Josua | Homepage",
  description: HOME_DESCRIPTION,
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "Portfolio of Josua Ronaldo",
    description: HOME_DESCRIPTION,
    url: SITE_URL,
    siteName: "Josua Ronaldo Portfolio",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Portfolio of Josua Ronaldo",
    description: HOME_DESCRIPTION,
  },
};

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <AtGlanceSection />
      <AboutQuotes />
      <ContactSection />
      <TestimonialsSection />
    </main>
  );
}
