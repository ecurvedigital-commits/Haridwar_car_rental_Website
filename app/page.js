import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Journey from "@/components/journey/Journey";
import Stats from "@/components/Stats";
import Marquee from "@/components/Marquee";
import ScrollProgress from "@/components/ScrollProgress";
import Destinations from "@/components/Destinations";
import CharDham from "@/components/CharDham";
import Fleet from "@/components/Fleet";
import Packages from "@/components/Packages";
import WhyUs from "@/components/WhyUs";
import Reviews from "@/components/Reviews";
import Faq from "@/components/Faq";
import { Cta, Footer } from "@/components/CtaFooter";
import FloatingActions from "@/components/FloatingActions";
import { SITE, FAQS } from "@/lib/site";

export default function Home() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": ["TaxiService", "LocalBusiness"],
      name: SITE.name, url: SITE.url, telephone: SITE.phoneRaw, email: SITE.email,
      image: `${SITE.url}/places/kedarnath-1.jpg`, priceRange: "₹₹",
      address: { "@type": "PostalAddress", streetAddress: SITE.address, addressLocality: "Haridwar", addressRegion: "Uttarakhand", postalCode: "249401", addressCountry: "IN" },
      areaServed: ["Haridwar", "Rishikesh", "Dehradun", "Mussoorie", "Nainital", "Kedarnath", "Badrinath", "Gangotri", "Yamunotri", "Jim Corbett"],
      openingHours: "Mo-Su 00:00-23:59",
      aggregateRating: { "@type": "AggregateRating", ratingValue: "4.9", reviewCount: "1500" },
    },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ScrollProgress />
      <Header />
      <main>
        <Hero />
        <Journey />
        <Stats />
        <Marquee />
        <Destinations />
        <CharDham />
        <Fleet />
        <Packages />
        <WhyUs />
        <Reviews />
        <Faq />
        <Cta />
      </main>
      <Footer />
      <FloatingActions />
    </>
  );
}
