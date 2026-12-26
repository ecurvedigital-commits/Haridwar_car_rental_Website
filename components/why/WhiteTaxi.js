import Image from "next/image";

// Real white Innova photo dressed as an Uttarakhand taxi. Overlays use the photo's own pixels (1544 x 765).
const PLATE = "UK 08 TAXI"; // UK 08 = Haridwar. Apni gaadi ka number yahan likh sakte ho.

export default function WhiteTaxi({ className = "" }) {
  return (
    <div className={`relative ${className}`} style={{ aspectRatio: "1544 / 765", rotate: "1.6deg" }} aria-hidden="true">
      <svg viewBox="0 0 1544 765" className="absolute inset-0 h-full w-full overflow-visible"><ellipse cx="800" cy="672" rx="760" ry="34" fill="#0a1017" opacity=".35" transform="rotate(-2 800 672)" /></svg>
      <Image src="/taxi/taxi.webp" alt="" fill sizes="480px" className="select-none" />
      <svg viewBox="0 0 1544 765" className="absolute inset-0 h-full w-full overflow-visible">
        {/* yellow tape, slightly see-through so the door gaps still show */}
        <g fill="none" stroke="#ffc400" opacity=".9">
          <path d="M150 384 Q700 404 1425 412" strokeWidth="24" />
          <path d="M150 407 Q700 427 1425 431" strokeWidth="6" />
        </g>
        {/* yellow commercial number plate */}
        <g transform="translate(125 -6) rotate(-.6 690 498)">
          <rect x="545" y="460" width="290" height="76" rx="9" fill="#ffc400" stroke="#14181d" strokeWidth="5" />
          <text x="690" y="514" textAnchor="middle" fontSize="43" fontWeight="800" letterSpacing="1" fill="#14181d" fontFamily="system-ui, sans-serif">{PLATE}</text>
        </g>
        {/* mirrored brand text on the roof rail */}
        <rect x="250" y="46" width="64" height="16" fill="#16181b" />
        {/* roof lamp */}
        <g transform="rotate(5 690 20)">
          <rect x="585" y="-34" width="214" height="72" rx="14" fill="#ffc400" stroke="#14181d" strokeWidth="5" />
          <text x="692" y="21" textAnchor="middle" fontSize="56" fontWeight="800" letterSpacing="6" fill="#14181d" fontFamily="system-ui, sans-serif">TAXI</text>
        </g>
      </svg>
    </div>
  );
}
