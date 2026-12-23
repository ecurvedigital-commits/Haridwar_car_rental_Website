import { notFound } from "next/navigation";
import Image from "next/image";
import { MapPin, Clock, CalendarDays } from "lucide-react";
import Header from "@/components/Header";
import Faq from "@/components/Faq";
import Fleet from "@/components/Fleet";
import { Cta, Footer } from "@/components/CtaFooter";
import FloatingActions from "@/components/FloatingActions";
import BookingForm from "@/components/BookingForm";
import { SEO_PAGES, PLACES, SITE } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => SEO_PAGES.map((p) => ({ slug: p.slug }));

const get = (slug) => SEO_PAGES.find((p) => p.slug === slug);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = get(slug);
  if (!page) return {};
  return {
    title: `${page.title} | Fixed Fare, 24x7`,
    description: `${page.title} — AC sedan, Ertiga, Innova Crysta aur Tempo Traveller. Verified drivers, fixed fare, free quote in 15 minutes. Call ${SITE.phone}.`,
    alternates: { canonical: `/taxi/${slug}` },
  };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const page = get(slug);
  if (!page) notFound();
  const place = PLACES.find((p) => p.id === page.place);
  const faqs = [
    { q: `${page.title} ka kiraya kitna hai?`, a: `Kiraya gaadi aur din par depend karta hai. Free fixed quote ke liye ${SITE.phone} par call/WhatsApp karein.` },
    { q: `Haridwar se ${place.name} kitni door hai?`, a: `Haridwar se ${place.name} lagbhag ${place.km} hai aur pahunchne mein ${place.time} lagta hai.` },
    { q: `${place.name} jaane ka best time kya hai?`, a: `${place.name} ghoomne ka best time ${place.season} hai.` },
  ];
  return (
    <>
      <Header />
      <main>
        <section className="grain relative isolate overflow-hidden bg-ink pb-20 pt-36 text-white">
          <Image src={`/places/${place.id}-1.jpg`} alt={place.name} fill priority sizes="100vw" className="kenburns -z-20 object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/95 via-ink/70 to-ink/30" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-transparent to-ink/50" />
          <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-gold">{place.gate}</p>
              <h1 className="mt-4 font-display text-4xl font-medium leading-[1.05] tracking-tight sm:text-6xl">{page.title}</h1>
              <p className="mt-6 max-w-xl text-lg text-white/75">{place.blurb} Safe AC taxi, anubhavi driver aur transparent fare ke saath.</p>
              <div className="mt-8 flex flex-wrap gap-3 text-sm font-medium">
                {[[MapPin, place.km], [Clock, place.time], [CalendarDays, place.season]].map(([Icon, t]) => <span key={t} className="glass flex items-center gap-2 rounded-full px-4 py-2"><Icon size={15} className="text-gold" /> {t}</span>)}
              </div>
            </div>
            <BookingForm defaultDestination={place.id === "haridwar" ? "" : place.name} id="enquiry" compact />
          </div>
        </section>
        <Fleet />
        <Faq items={faqs} />
        <Cta defaultDestination={place.name} />
      </main>
      <Footer />
      <FloatingActions />
    </>
  );
}
