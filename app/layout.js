import { Inter, Fraunces } from "next/font/google";
import "./globals.css";
import Analytics from "@/components/Analytics";
import { SITE } from "@/lib/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Haridwar Taxi Service | Char Dham Yatra, Mussoorie, Rishikesh Cab Booking", template: `%s | ${SITE.name}` },
  description: "Haridwar se Char Dham Yatra, Kedarnath, Badrinath, Mussoorie, Rishikesh, Nainital aur Jim Corbett ke liye AC taxi & cab booking. Fixed fare, verified drivers, 24x7 pickup.",
  keywords: ["Haridwar taxi service", "Haridwar car rental", "Char Dham yatra taxi", "Haridwar to Mussoorie taxi", "Haridwar to Kedarnath taxi", "Haridwar to Rishikesh cab", "Uttarakhand tour packages", "Innova on rent Haridwar"],
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "en_IN", siteName: SITE.name, title: "Haridwar Taxi Service — Char Dham & Uttarakhand Tours", description: "AC taxi booking from Haridwar. Fixed fare, 24x7 pickup.", images: ["/places/kedarnath-1.jpg"] },
  robots: { index: true, follow: true },
};

export const viewport = { themeColor: "#0a1017" };

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
