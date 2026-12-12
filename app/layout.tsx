import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Montserrat, Poppins } from "next/font/google";
import MusicPlayer from "@/components/common/MusicPlayer";
import { Analytics } from "@vercel/analytics/next";
import { AOSInit } from "@/components/providers/AOSInit";
import { SITE_URL } from "@/config/hero";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const DEFAULT_DESCRIPTION =
  "Transforming business needs into scalable, user-centric digital solutions through Business Analysis, UI/UX Design, and Frontend Development.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Portfolio of Josua Ronaldo",
  description: DEFAULT_DESCRIPTION,
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "Portfolio of Josua Ronaldo",
    description: DEFAULT_DESCRIPTION,
    url: SITE_URL,
    siteName: "Josua Ronaldo Portfolio",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Portfolio of Josua Ronaldo",
    description: DEFAULT_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${montserrat.variable} ${poppins.variable}`}
      suppressHydrationWarning
    >
      <body
        suppressHydrationWarning
        className="min-h-screen antialiased bg-background text-foreground"
      >
        <ThemeProvider>
          <AOSInit />
          <Navbar />
          <main className="pt-16">{children}</main>
          <Footer />
          <MusicPlayer />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
