/**
 * The STACKBROS wordmark, set like the logo: wide geometric capitals (Syncopate),
 * an "A" with no crossbar and a small gold diamond inside it, "STACK" in ink and
 * "BROS" in gold. `tone` picks the ink colour for dark or light backgrounds.
 */
export default function Wordmark({
  tone = "light",
  className = "",
  tagline = false,
}: {
  tone?: "light" | "dark";
  className?: string;
  tagline?: boolean;
}) {
  const ink = tone === "light" ? "text-[#F5EBDF]" : "text-[#031A2C]";
  return (
    <span className={`inline-flex flex-col ${className}`}>
      <span className="font-brand whitespace-nowrap leading-none" aria-label="StackBros">
        <span aria-hidden className={ink}>
          ST
          <span className="relative inline-block">
            A
            <span className="absolute left-1/2 top-[61%] h-[0.115em] w-[0.115em] -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#C19E7B]" />
          </span>
          CK
        </span>
        <span aria-hidden className="bg-gradient-to-b from-[#D6B994] via-[#C19E7B] to-[#A3805F] bg-clip-text text-transparent">
          BROS
        </span>
      </span>
      {tagline && (
        <span
          className={`font-brand-light mt-[0.7em] whitespace-nowrap text-center text-[max(9px,0.26em)] tracking-[0.42em] ${
            tone === "light" ? "text-white/70" : "text-[#031A2C]/70"
          }`}
        >
          WE BUILD YOUR IDEAS
        </span>
      )}
    </span>
  );
}
