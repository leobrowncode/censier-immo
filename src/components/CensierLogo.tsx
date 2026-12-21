import React from "react";

interface CensierLogoProps {
  variant?: "horizontal" | "stacked";
  tone?: "light" | "dark";
  className?: string;
}

export function FountainEmblem({
  className = "h-10 w-12",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 88 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Jets d'eau principaux en double arche */}
      <path
        d="M44 43V15C44 9.5 39.2 6 33.5 6C26 6 20 13.5 18 28.5C17.2 34.5 16.5 39.5 15.5 43"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M44 15C44 9.5 48.8 6 54.5 6C62 6 68 13.5 70 28.5C70.8 34.5 71.5 39.5 72.5 43"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      {/* Arches intérieures fines */}
      <path
        d="M44 20C42 15 38.5 12.5 34.2 12.5C28.8 12.5 24.8 18.2 23.4 30.5C22.8 35.5 22.3 39.5 21.8 43"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeOpacity="0.82"
      />
      <path
        d="M44 20C46 15 49.5 12.5 53.8 12.5C59.2 12.5 63.2 18.2 64.6 30.5C65.2 35.5 65.7 39.5 66.2 43"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeOpacity="0.82"
      />
      {/* Petits jets centraux */}
      <path
        d="M44 27C41.5 23.5 38.5 22.5 35.5 25C33.2 27 31.8 33 31 43"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      <path
        d="M44 27C46.5 23.5 49.5 22.5 52.5 25C54.8 27 56.2 33 57 43"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      {/* Vasque parisienne moulurée */}
      <path
        d="M11 43.5H77"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M14 43.5C15.5 49.2 22 52.5 31 53.5H57C66 52.5 72.5 49.2 74 43.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 47.8H68"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeOpacity="0.7"
      />
      {/* Socle et degrés de la fontaine */}
      <path
        d="M18 53.5H70"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M9 57.5H79"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M5 61H83"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeOpacity="0.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CensierLogo({
  variant = "horizontal",
  tone = "light",
  className = "",
}: CensierLogoProps) {
  const textColor = tone === "light" ? "text-[#FAF8F4]" : "text-[#1B2A36]";
  const ruleColor = tone === "light" ? "bg-[#FAF8F4]/55" : "bg-[#1B2A36]/45";
  const subColor =
    tone === "light" ? "text-[#FAF8F4]/85" : "text-[#1B2A36]/80";

  if (variant === "stacked") {
    return (
      <div
        className={`inline-flex flex-col items-center select-none ${textColor} ${className}`}
      >
        <FountainEmblem className="h-12 w-16 mb-1.5" />
        <span className="font-serif text-[1.5rem] leading-none tracking-[0.16em] font-normal">
          CENSIER
        </span>
        <div className="mt-1.5 flex items-center gap-2 w-full">
          <span className={`h-px flex-1 ${ruleColor}`} />
          <span
            className={`font-serif italic text-[0.76rem] tracking-[0.12em] lowercase leading-none ${subColor}`}
          >
            immobilier
          </span>
          <span className={`h-px flex-1 ${ruleColor}`} />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-3 select-none ${textColor} ${className}`}
    >
      <FountainEmblem className="h-10 w-13 shrink-0" />
      <div className="flex flex-col">
        <span className="font-serif text-[1.42rem] sm:text-[1.55rem] leading-none tracking-[0.15em] font-normal">
          CENSIER
        </span>
        <div className="mt-1 flex items-center gap-2">
          <span className={`h-px w-4 ${ruleColor}`} />
          <span
            className={`font-serif italic text-[0.74rem] tracking-[0.12em] lowercase leading-none ${subColor}`}
          >
            immobilier
          </span>
          <span className={`h-px flex-1 min-w-4 ${ruleColor}`} />
        </div>
      </div>
    </div>
  );
}
