// ====== TOUR PACKAGES: YAHAN PLAN BADLO ======
// road  = taxi kis raste se jaati hai (naam TOWNS mein hone chahiye)
// days  = har din ka plan. `stop` = road list mein us din taxi kahan rukti hai (0 se ginti)
//         night = raat kahan, hotel = apne hotel ka naam yahan likho (likhoge tabhi dikhega)
//         walk  = [road ka aakhri point, mandir], jahan gaadi nahi jaati
// Distance aur time andaazan hain.

// [latitude, longitude, map par label kis taraf]
export const TOWNS = {
  "Haridwar": [29.945, 78.164, "right"], "Rishikesh": [30.087, 78.268, "right"], "Laxman Jhula": [30.126, 78.33, "left"],
  "Jolly Grant": [30.19, 78.18, "right"], "Dehradun": [30.316, 78.032, "right"], "Mussoorie": [30.459, 78.064, "right"], "Kempty Falls": [30.488, 78.037, "left"],
  "Barkot": [30.808, 78.206, "left"], "Janki Chatti": [30.975, 78.437, "left"], "Yamunotri": [31.014, 78.46, "top"],
  "Dharasu": [30.61, 78.31], "Uttarkashi": [30.727, 78.435, "right"], "Harsil": [31.038, 78.738], "Gangotri": [30.994, 78.941, "right"],
  "Tehri": [30.38, 78.43], "Srinagar": [30.222, 78.784], "Devprayag": [30.146, 78.598], "Rudraprayag": [30.285, 78.981, "bottom"],
  "Guptkashi": [30.523, 79.078, "left"], "Sonprayag": [30.632, 78.998, "left"], "Kedarnath": [30.735, 79.067, "top"],
  "Chopta": [30.486, 79.17], "Chamoli": [30.404, 79.336], "Joshimath": [30.555, 79.564], "Badrinath": [30.744, 79.493, "top"],
  "Roorkee": [29.854, 77.888], "Meerut": [28.985, 77.706], "Delhi Airport": [28.556, 77.1, "right"],
};

const place = (id, n = 1) => `/places/${id}-${n}.jpg`;
const sight = (f) => `/sights/${f}.jpg`;

// Kedarnath + Badrinath wale din dono yatraon mein same hain
const kedarBadri = (first) => [
  { title: "Guptkashi → Kedarnath", drive: "Sonprayag tak ~30 km", time: "1–1.5 hrs", text: "Gaadi Sonprayag mein rukti hai. Aage shuttle se Gaurikund, phir lagbhag 16 km ki paidal yatra.", night: "Kedarnath", stop: first, walk: ["Sonprayag", "Kedarnath"], photo: place("kedarnath") },
  { title: "Kedarnath → Guptkashi", drive: "Sonprayag se ~30 km", time: "1–1.5 hrs", text: "Subah darshan ke baad wapas utrai. Sonprayag se taxi aapko hotel le jaayegi.", night: "Guptkashi", stop: first + 1, walk: ["Sonprayag", "Kedarnath"], photo: place("kedarnath", 2) },
  { title: "Guptkashi → Badrinath", drive: "~190 km", time: "7–8 hrs", text: "Chopta aur Joshimath hote hue Badrinath. Shaam ko darshan.", night: "Badrinath", stop: first + 5, photo: place("badrinath") },
  { title: "Badrinath → Rudraprayag", drive: "~150 km", time: "5–6 hrs", text: "Subah Mana gaon, phir Vishnuprayag ke raste neeche.", night: "Rudraprayag", stop: first + 8, photo: sight("rudraprayag") },
  { title: "Rudraprayag → Haridwar", drive: "~165 km", time: "5–6 hrs", text: "Devprayag sangam aur Rishikesh hote hue Haridwar drop.", stop: first + 12, photo: sight("devprayag") },
];
const KEDAR_BADRI_ROAD = ["Guptkashi", "Sonprayag", "Guptkashi", "Chopta", "Chamoli", "Joshimath", "Badrinath", "Joshimath", "Chamoli", "Rudraprayag", "Srinagar", "Devprayag", "Rishikesh", "Haridwar"];

export const PACKAGES = [
  {
    id: "char-dham", title: "Char Dham Yatra", days: "10 – 12 Days", tag: "Most Booked", cover: place("kedarnath"), taxi: "Innova Crysta", unit: "Din",
    about: "Yamunotri, Gangotri, Kedarnath aur Badrinath, ek hi yatra mein. Neeche 10 din ka plan hai; 11–12 din mein aaram ke din jud jaate hain.",
    road: ["Haridwar", "Dehradun", "Mussoorie", "Barkot", "Janki Chatti", "Barkot", "Dharasu", "Uttarkashi", "Harsil", "Gangotri", "Harsil", "Uttarkashi", "Dharasu", "Tehri", "Srinagar", "Rudraprayag", ...KEDAR_BADRI_ROAD],
    plan: [
      { title: "Haridwar → Barkot", drive: "~175 km", time: "6–7 hrs", text: "Dehradun aur Mussoorie ke raste, beech mein Kempty Falls.", night: "Barkot", stop: 3, photo: sight("barkot") },
      { title: "Yamunotri darshan", drive: "~90 km aana-jaana", time: "3–4 hrs", text: "Gaadi Janki Chatti tak, aage lagbhag 6 km paidal, ghoda ya palki. Shaam ko Barkot wapas.", night: "Barkot", stop: 5, walk: ["Janki Chatti", "Yamunotri"], photo: place("yamunotri") },
      { title: "Barkot → Uttarkashi", drive: "~85 km", time: "3–4 hrs", text: "Halka din. Uttarkashi mein Kashi Vishwanath mandir ke darshan.", night: "Uttarkashi", stop: 7, photo: sight("uttarkashi") },
      { title: "Gangotri darshan", drive: "~200 km aana-jaana", time: "7–8 hrs", text: "Harsil ghati se hote hue Gangotri mandir tak gaadi, phir Uttarkashi wapas.", night: "Uttarkashi", stop: 11, photo: place("gangotri") },
      { title: "Uttarkashi → Guptkashi", drive: "~200 km", time: "8–9 hrs", text: "Tehri aur Rudraprayag ke raste. Yatra ka sabse lamba driving din.", night: "Guptkashi", stop: 16, photo: sight("tehri") },
      ...kedarBadri(17),
    ],
  },
  {
    id: "do-dham", title: "Do Dham Yatra", days: "6 – 7 Days", tag: "Kedar + Badri", cover: place("badrinath"), taxi: "Innova Crysta", unit: "Din",
    about: "Kam din mein Kedarnath aur Badrinath, dono dham ke darshan. Neeche 6 din ka plan hai.",
    road: ["Haridwar", "Rishikesh", "Devprayag", "Srinagar", "Rudraprayag", ...KEDAR_BADRI_ROAD],
    plan: [
      { title: "Haridwar → Guptkashi", drive: "~205 km", time: "7–8 hrs", text: "Rishikesh, Devprayag sangam aur Rudraprayag hote hue.", night: "Guptkashi", stop: 5, photo: sight("devprayag") },
      ...kedarBadri(6),
    ],
  },
  {
    id: "mussoorie", title: "Haridwar – Mussoorie", days: "1 – 2 Days", tag: "Weekend Trip", cover: place("mussoorie", 2), taxi: "Sedan", unit: "Din",
    about: "Weekend ke liye pahadon ki rani. Ek din mein bhi ho sakta hai, 2 din mein aaram se ghoom sakte hain.",
    road: ["Haridwar", "Dehradun", "Mussoorie", "Kempty Falls", "Mussoorie", "Dehradun", "Haridwar"],
    plan: [
      { title: "Haridwar → Mussoorie", drive: "~90 km", time: "~3 hrs", text: "Raste mein Dehradun ki Robber's Cave, shaam ko Mall Road aur Gun Hill.", night: "Mussoorie", stop: 2, photo: place("mussoorie") },
      { title: "Kempty Falls → Haridwar", drive: "~120 km", time: "4–5 hrs", text: "Subah Kempty Falls, phir Dehradun hote hue Haridwar drop.", stop: 6, photo: sight("kempty") },
    ],
  },
  {
    id: "local", title: "Haridwar – Rishikesh Local", days: "1 Day", tag: "Day Tour", cover: place("rishikesh"), taxi: "Sedan", unit: "",
    about: "Ek hi din mein Haridwar aur Rishikesh ke mukhya mandir, ghat aur Ganga aarti.",
    road: ["Haridwar", "Rishikesh", "Laxman Jhula", "Rishikesh", "Haridwar"],
    plan: [
      { label: "Subah", title: "Har Ki Pauri, Mansa Devi", drive: "Haridwar city", time: "2–3 hrs", text: "Ganga snan aur Mansa Devi mandir, ropeway se ya paidal.", stop: 0, photo: sight("mansa-devi") },
      { label: "Dopahar", title: "Haridwar → Rishikesh", drive: "~30 km", time: "~1 hr", text: "Laxman Jhula aur Ram Jhula ka ilaka, ghat aur ashram.", stop: 2, photo: sight("laxman") },
      { label: "Shaam", title: "Ganga aarti, Haridwar", drive: "~30 km", time: "~1 hr", text: "Suryast se pehle Har Ki Pauri wapas, aarti ke baad drop.", stop: 4, photo: place("haridwar") },
    ],
  },
  {
    id: "rishikesh-mussoorie", title: "Rishikesh + Mussoorie", days: "2 – 3 Days", tag: "Ganga & Hills", cover: place("rishikesh", 3), taxi: "Ertiga / Marazzo", unit: "Din",
    about: "Ganga kinare ek raat aur pahadon mein ek raat. Neeche 3 din ka plan hai.",
    road: ["Haridwar", "Rishikesh", "Jolly Grant", "Dehradun", "Mussoorie", "Kempty Falls", "Mussoorie", "Dehradun", "Haridwar"],
    plan: [
      { title: "Haridwar → Rishikesh", drive: "~25 km", time: "~45 min", text: "Laxman Jhula, Ram Jhula aur Triveni Ghat ki shaam ki aarti. Season mein rafting bhi.", night: "Rishikesh", stop: 1, photo: sight("shivpuri") },
      { title: "Rishikesh → Mussoorie", drive: "~80 km", time: "~3 hrs", text: "Dehradun mein Robber's Cave, shaam ko Mall Road.", night: "Mussoorie", stop: 4, photo: place("mussoorie", 3) },
      { title: "Kempty Falls → Haridwar", drive: "~120 km", time: "4–5 hrs", text: "Subah Kempty Falls, phir Dehradun hote hue Haridwar drop.", stop: 8, photo: sight("kempty") },
    ],
  },
  {
    id: "transfer", title: "Airport / Station Transfer", days: "One way", tag: "24×7", cover: place("haridwar"), taxi: "Sedan", unit: "", options: true,
    about: "Haridwar se airport ya station, dono taraf pickup aur drop. Din ho ya raat.",
    road: ["Haridwar", "Jolly Grant", "Dehradun", "Jolly Grant", "Haridwar", "Roorkee", "Meerut", "Delhi Airport"],
    plan: [
      { label: "Paas", title: "Haridwar ⇄ Jolly Grant Airport", drive: "~40 km", time: "~1 hr", text: "Dehradun airport ka sabse seedha rasta.", stop: 1, photo: sight("rajaji") },
      { label: "Station", title: "Haridwar ⇄ Dehradun", drive: "~55 km", time: "1.5–2 hrs", text: "Railway station, bus stand ya hotel se pickup.", stop: 2, photo: sight("dehradun") },
      { label: "Door", title: "Haridwar ⇄ Delhi Airport", drive: "~220 km", time: "5–6 hrs", text: "Flight se kam se kam 9 ghante pehle nikalna behtar hai.", stop: 7, photo: place("haridwar", 2) },
    ],
  },
];

// Hotel ki pasand, WhatsApp enquiry mein jaati hai
export const STAYS = [
  { name: "Budget", text: "Saaf kamra, attached bathroom" },
  { name: "Standard", text: "Bada kamra, garam paani, restaurant" },
  { name: "Deluxe", text: "Jagah ke behtar hotel aur view" },
  { name: "Sirf taxi", text: "Hotel main khud book karunga" },
];
