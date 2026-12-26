// ====== YAHAN APNI DETAILS BADLO ======
export const SITE = {
  name: "Haridwar Car Rental",
  tagline: "Haridwar Taxi & Char Dham Yatra Specialists",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://www.example.com",
  phone: "+91 98765 43210",
  phoneRaw: "+919876543210",
  whatsapp: "919876543210", // country code ke saath, + ke bina
  email: "info@example.com",
  address: "Railway Station Road, Haridwar, Uttarakhand 249401",
  city: "Haridwar",
};

export const waLink = (text = "Hello, I want to book a taxi from Haridwar.") =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

// spot/district/alt (metre)/road = hero ke taxi route par dikhne wali asli location
// x = car ki position road par (%), photos = /public/places/<id>-N.jpg
// hero = hero background mein kaunsi photo dikhe (default 1)
export const PLACES = [
  {
    id: "haridwar", name: "Haridwar", x: 5, photos: 4, group: "start",
    spot: "Har Ki Pauri", district: "Haridwar", alt: 314, road: "Yatra yahin se shuru",
    gate: "Har Ki Pauri · Gateway to the Gods", accent: "#ff8a1f",
    sky: ["#ffb26b", "#ffe3b8"], km: "Start", time: "—", season: "All year",
    blurb: "Ganga aarti, Har Ki Pauri aur Mansa Devi — yahin se shuru hoti hai Uttarakhand ki yatra.",
  },
  {
    id: "rishikesh", name: "Rishikesh", x: 17, photos: 4, hero: 3, group: "popular",
    spot: "Laxman Jhula", district: "Tehri · Pauri Garhwal", alt: 372, road: "Gaadi Rishikesh tak",
    gate: "Laxman Jhula · Yoga Capital", accent: "#0ea5a4",
    sky: ["#7dd3fc", "#e0f7ff"], km: "25 km", time: "~45 min", season: "Sep – Jun",
    blurb: "Laxman Jhula, Ganga ghat, river rafting aur yoga ki rajdhani.",
  },
  {
    id: "mussoorie", name: "Mussoorie", x: 29, photos: 4, hero: 2, group: "popular",
    spot: "Mall Road", district: "Dehradun", alt: 2005, road: "Gaadi Mussoorie tak",
    gate: "Welcome to Mussoorie · Queen of Hills", accent: "#10b981",
    sky: ["#93c5fd", "#e8f6ec"], km: "~90 km", time: "~3 hrs", season: "Mar – Jun, Sep – Nov",
    blurb: "Mall Road, Kempty Falls, Gun Hill aur dhundh mein lipti hui pahadiyan.",
  },
  {
    id: "yamunotri", name: "Yamunotri", x: 64, photos: 4, group: "chardham", num: 1,
    spot: "Yamunotri Temple", district: "Uttarkashi", alt: 3293, road: "Gaadi Janki Chatti tak, aage paidal yatra",
    gate: "Jai Maa Yamune · Yamunotri Dham", accent: "#f43f5e",
    sky: ["#fda4af", "#fff1f2"], km: "~270 km", time: "~10 hrs", season: "May – Oct",
    blurb: "Char Dham ka pehla padav — Maa Yamuna ka udgam sthal aur Surya Kund.",
  },
  {
    id: "gangotri", name: "Gangotri", x: 75, photos: 4, group: "chardham", num: 2,
    spot: "Gangotri Temple", district: "Uttarkashi", alt: 3100, road: "Gaadi Gangotri parking tak",
    gate: "Jai Maa Ganga · Gangotri Dham", accent: "#38bdf8",
    sky: ["#bae6fd", "#f0f9ff"], km: "~300 km", time: "~11 hrs", season: "May – Oct",
    blurb: "Maa Ganga ka udgam, Gaumukh glacier aur Bhagirathi ke saath himalayan raste.",
  },
  {
    id: "kedarnath", name: "Kedarnath", x: 86, photos: 4, group: "chardham", num: 3,
    spot: "Kedarnath Temple", district: "Rudraprayag", alt: 3583, road: "Gaadi Sonprayag tak, aage Gaurikund se paidal yatra",
    gate: "Jai Baba Kedar · Kedarnath Dham", accent: "#a855f7",
    sky: ["#c4b5fd", "#f5f3ff"], km: "~240 km (Sonprayag)", time: "~9 hrs", season: "May – Oct",
    blurb: "12 Jyotirlingo mein se ek — barfeeli choti ke neeche Baba Kedar ka dham.",
  },
  {
    id: "badrinath", name: "Badrinath", x: 95, photos: 4, group: "chardham", num: 4,
    spot: "Badrinath Temple", district: "Chamoli", alt: 3133, road: "Gaadi Badrinath tak",
    gate: "Jai Badri Vishal · Badrinath Dham", accent: "#f59e0b",
    sky: ["#fcd34d", "#fffbeb"], km: "~320 km", time: "~11 hrs", season: "May – Nov",
    blurb: "Bhagwan Vishnu ka dham, Alaknanda ke kinare Neelkanth parvat ki chhaya mein.",
  },
];

export const mapsLink = (p) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.spot}, ${p.name}, Uttarakhand`)}`;

export const FLEET = [
  { name: "Sedan", models: "Swift Dzire / Etios", seats: "4 + 1", bags: "2 bags", ac: true, best: "Couples, small families, airport transfers", cap: 4 },
  { name: "Ertiga / Marazzo", models: "Maruti Ertiga · Mahindra Marazzo", seats: "6 + 1", bags: "3 bags", ac: true, best: "Family trips, hill sightseeing", cap: 6 },
  { name: "Innova Crysta", models: "Toyota Innova Crysta", seats: "7 + 1", bags: "4 bags", ac: true, best: "Char Dham, ghat roads, long routes", cap: 7, popular: true },
  { name: "Tempo Traveller", models: "12 / 17 seater", seats: "12 / 17", bags: "Large luggage", ac: true, best: "Groups, pilgrim parties", cap: 17 },
];

// Tour packages: lib/packages.js

// WhyUs section mein bolne wala driver. Asli photo: public/people/ mein daalo aur photo: "/people/driver.jpg" likho
export const DRIVER = { name: "Aapke driver", role: "Hamari team", photo: "" };

// say = text ka Hindi roop, awaaz ke liye. text badlo to say bhi badlo.
export const WHY = [
  { icon: "ShieldCheck", title: "Verified Drivers", text: "Anubhavi pahadi drivers jo ghat roads ko haath ki lakeer ki tarah jaante hain.",
    say: "अनुभवी पहाड़ी ड्राइवर, जो घाट रोड्स को हाथ की लकीर की तरह जानते हैं।" },
  { icon: "BadgeIndianRupee", title: "Transparent Pricing", text: "Fixed fare quote — koi hidden charge nahi. Toll aur parking pehle hi bata di jaati hai.",
    say: "फिक्स्ड फेयर कोट, कोई हिडन चार्ज नहीं। टोल और पार्किंग पहले ही बता दी जाती है।" },
  { icon: "Clock", title: "24×7 Pickup", text: "Railway station, bus stand ya hotel se kisi bhi time pickup — Haridwar, Rishikesh, Dehradun.",
    say: "रेलवे स्टेशन, बस स्टैंड या होटल से, किसी भी टाइम पिकअप। हरिद्वार, ऋषिकेश, देहरादून।" },
  { icon: "Sparkles", title: "Clean AC Cars", text: "Sanitized, well-maintained gaadiyan with carrier, music system aur charging point.",
    say: "सैनिटाइज़्ड, वेल मेंटेन्ड गाड़ियाँ, कैरियर, म्यूज़िक सिस्टम और चार्जिंग पॉइंट के साथ।" },
  { icon: "MapPinned", title: "Local Guidance", text: "Best view points, famous dhabas aur darshan timing ki poori jaankari driver se milegi.",
    say: "बेस्ट व्यू पॉइंट्स, फेमस ढाबे और दर्शन टाइमिंग की पूरी जानकारी ड्राइवर से मिलेगी।" },
  { icon: "HeartHandshake", title: "Pilgrim Friendly", text: "Bujurgon aur bachchon ke saath yatra — slow & safe driving, comfortable breaks.",
    say: "बुज़ुर्गों और बच्चों के साथ यात्रा। धीमी और सुरक्षित ड्राइविंग, आरामदायक ब्रेक।" },
];

export const STEPS = [
  { n: "01", title: "Enquiry Bhejo", text: "Form bharo ya WhatsApp karo — destination aur date batao." },
  { n: "02", title: "Quote & Confirm", text: "15 minute mein best fare quote. Advance dekar booking confirm." },
  { n: "03", title: "Gaadi Aapke Darwaze", text: "Driver details pehle hi mil jaati hain. Time par pickup, mast safar!" },
];

// about = WHY ka title jiske jawab mein yeh review bola jaata hai, look = animated character
// Asli yatri ki photo (unki anumati se): photo: "/people/rajesh.jpg"
export const REVIEWS = [
  { name: "Rajesh Sharma", from: "Delhi", text: "Char Dham yatra ke liye Innova li thi. Driver bahut anubhavi tha, 11 din mein ek bhi dikkat nahi. Highly recommended!", stars: 5,
    look: "rajesh", about: "Verified Drivers", say: "चार धाम यात्रा के लिए इनोवा ली थी। ड्राइवर बहुत अनुभवी था, ग्यारह दिन में एक भी दिक्कत नहीं। हाइली रिकमेंडेड!" },
  { name: "Priya & Amit", from: "Mumbai", text: "Mussoorie aur Rishikesh ka trip tha. Gaadi bilkul saaf, driver ne best photo spots bhi dikhaye.", stars: 5,
    look: "couple", about: "Clean AC Cars", say: "मसूरी और ऋषिकेश का ट्रिप था। गाड़ी बिल्कुल साफ, ड्राइवर ने बेस्ट फोटो स्पॉट्स भी दिखाए।" },
  { name: "Sunita Verma", from: "Jaipur", text: "Parivaar ke saath Kedarnath gaye. Booking se lekar drop tak sab time par. Price bhi fair thi.", stars: 5,
    look: "sunita", about: "Transparent Pricing", say: "परिवार के साथ केदारनाथ गए। बुकिंग से लेकर ड्रॉप तक सब टाइम पर। प्राइस भी फेयर थी।" },
  { name: "Vikram Singh", from: "Lucknow", text: "Late night station pickup bhi on time mila. WhatsApp par turant reply. Great service.", stars: 5,
    look: "vikram", about: "24×7 Pickup", say: "लेट नाइट स्टेशन पिकअप भी ऑन टाइम मिला। व्हाट्सएप पर तुरंत रिप्लाई। ग्रेट सर्विस।" },
];

export const FAQS = [
  { q: "Haridwar se Char Dham yatra taxi ka kitna kharcha aata hai?", a: "Char Dham taxi ka kiraya gaadi (Sedan, Ertiga, Innova ya Tempo Traveller), din aur route par depend karta hai. Aap WhatsApp ya call karke 15 minute mein exact fixed quote le sakte hain." },
  { q: "Char Dham yatra kitne din mein hoti hai?", a: "Taxi se poori Char Dham yatra aam taur par 10 se 12 din leti hai. Do Dham (Kedarnath + Badrinath) 6-7 din mein ho jaata hai." },
  { q: "Kya Haridwar se Mussoorie ek din mein ho sakta hai?", a: "Haan, Haridwar se Mussoorie lagbhag 90 km (3 ghante) hai. Ek din ka round trip possible hai, lekin 2 din ka plan aaram se ghoomne ke liye behtar rehta hai." },
  { q: "Kya aap 24×7 railway station / airport pickup dete hain?", a: "Ji haan. Haridwar Junction, Rishikesh, Dehradun, Jolly Grant Airport aur Delhi airport — sab jagah 24×7 pickup aur drop available hai." },
  { q: "Char Dham yatra ka best time kya hai?", a: "Mausam ke hisaab se May se October (monsoon ko chhodkar) sabse accha samay hai. Dham ke kapaat aam taur par Akshaya Tritiya ke aas-paas khulte hain." },
  { q: "Booking kaise karein?", a: "Website ka enquiry form bharein, WhatsApp karein ya seedha call karein. Thodi advance rashi dekar booking confirm ho jaati hai." },
];

export const SEO_PAGES = [
  ...PLACES.filter((p) => p.id !== "haridwar").map((p) => ({
    slug: `haridwar-to-${p.id}-taxi`,
    place: p.id,
    title: `Haridwar to ${p.name} Taxi Service`,
  })),
  { slug: "haridwar-taxi-service", place: "haridwar", title: "Haridwar Taxi Service — Local & Outstation" },
  { slug: "char-dham-yatra-taxi-from-haridwar", place: "kedarnath", title: "Char Dham Yatra Taxi from Haridwar" },
];
