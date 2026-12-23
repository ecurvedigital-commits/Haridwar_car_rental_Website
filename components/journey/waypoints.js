// Sights you drive past between two destinations. Key = "<from>-<to>".
// photo -> /public/sights/<file>.jpg (real photo, see public/sights/CREDITS.txt); kind -> fallback drawing.
const p = (f) => `/sights/${f}.jpg`;
export const WAYPOINTS = {
  "haridwar-rishikesh": [
    { name: "Mansa Devi Temple", kind: "temple", photo: p("mansa-devi"), tag: "Temple · Ropeway", note: "Udan khatola se Haridwar ka nazara." },
    { name: "Bhimgoda Barrage", kind: "river", photo: p("bhimgoda"), tag: "Ganga Barrage", note: "Ganga ka shaant kinara." },
    { name: "Rajaji Tiger Reserve", kind: "forest", photo: p("rajaji"), tag: "Jungle Drive", note: "Hathi aur mor kabhi kabhi sadak par." },
    { name: "Shivpuri · Ganga Rafting", kind: "rafting", photo: p("shivpuri"), tag: "River Rafting", note: "Ganga mein adventure rafting." },
  ],
  "rishikesh-mussoorie": [
    { name: "Laxman Jhula", kind: "bridge", photo: p("laxman"), tag: "Iconic Bridge", note: "Ganga par jhoolta pul." },
    { name: "Doon Valley · Dehradun", kind: "forest", photo: p("dehradun"), tag: "Valley View", note: "Doon ghati ka khula nazara." },
    { name: "Robber's Cave · Guchhupani", kind: "cave", photo: p("robbers-cave"), tag: "Cave & Stream", note: "Pani ki gufa — andar behti nadi." },
  ],
  "mussoorie-nainital": [
    { name: "Kempty Falls", kind: "falls", photo: p("kempty"), tag: "Waterfall", note: "Mussoorie ka sabse mashhoor jharna." },
    { name: "Robber's Cave · Guchhupani", kind: "cave", photo: p("robbers-cave"), tag: "Cave & Stream", note: "Dehradun ki anokhi pani wali gufa." },
    { name: "Corbett Falls", kind: "falls", photo: p("corbett-falls"), tag: "Picnic Spot", note: "Jungle ke beech chhota sa jharna." },
    { name: "Bhimtal Lake", kind: "lake", photo: p("bhimtal"), tag: "Lake View", note: "Nainital se pehle ki sundar jheel." },
  ],
  "nainital-corbett": [
    { name: "Naukuchiatal", kind: "lake", photo: p("naukuchiatal"), tag: "Nine-Corner Lake", note: "Nau kono wali gehri jheel." },
    { name: "Kosi River Valley", kind: "river", photo: p("kosi"), tag: "River Valley", note: "Kosi ki hari bhari ghati." },
    { name: "Garjiya Devi Temple", kind: "temple", photo: p("garjiya"), tag: "Temple on Rock", note: "Kosi ke beech chattan par mandir." },
  ],
  "corbett-yamunotri": [
    { name: "Kalsi · Ashoka Edict", kind: "city", photo: p("kalsi"), tag: "Heritage", note: "2300 saal purana shilalekh." },
    { name: "Dhanaulti Eco Park", kind: "forest", photo: p("dhanaulti"), tag: "Deodar Forest", note: "Ghane deodar aur thandi hawa." },
    { name: "Barkot", kind: "peak", photo: p("barkot"), tag: "Valley View", note: "Yamuna ke saath pahadi mod." },
  ],
  "yamunotri-gangotri": [
    { name: "Kashi Vishwanath · Uttarkashi", kind: "temple", photo: p("uttarkashi"), tag: "Temple", note: "Uttar ki Kashi ka prachin mandir." },
    { name: "Harsil Valley", kind: "peak", photo: p("harsil"), tag: "Apple Valley", note: "Bhagirathi kinare seb ke bagh." },
  ],
  "gangotri-kedarnath": [
    { name: "Tehri Lake", kind: "lake", photo: p("tehri"), tag: "Giant Lake", note: "Asia ke sabse bade baandhon mein se ek." },
    { name: "Devprayag Sangam", kind: "river", photo: p("devprayag"), tag: "Holy Confluence", note: "Bhagirathi aur Alaknanda ka milan." },
    { name: "Rudraprayag", kind: "river", photo: p("rudraprayag"), tag: "Confluence", note: "Mandakini aur Alaknanda ka sangam." },
  ],
  "kedarnath-badrinath": [
    { name: "Ukhimath", kind: "temple", photo: p("ukhimath"), tag: "Winter Seat", note: "Baba Kedar ka sheetkaleen nivas." },
    { name: "Chopta", kind: "peak", photo: p("chopta"), tag: "Mini Switzerland", note: "Tungnath ka base, bugyal aur Himalaya." },
    { name: "Tungnath Temple", kind: "temple", photo: p("tungnath"), tag: "Highest Shiva Temple", note: "Duniya ka sabse unchaa Shiv mandir." },
    { name: "Joshimath", kind: "city", photo: p("joshimath"), tag: "Gateway Town", note: "Badrinath ka dwar." },
    { name: "Vishnuprayag", kind: "river", photo: p("vishnuprayag"), tag: "Confluence", note: "Alaknanda aur Dhauliganga ka sangam." },
  ],
};

export const legKey = (a, b) => `${a}-${b}`;
