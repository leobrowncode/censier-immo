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
      <path
        d="M44 43V15C44 9.5 39.2 6 33.5 6C26 6 20 13.5 18 28.5C17.2 34.5 16.5 39.5 15.5 43"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M44 15C44 9.5 48.8 6 54.5 6C62 6 68 13.5 70 28.5C70.8 34.5 71.5 39.5 72.5 43"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M44 20C42 15 38.5 12.5 34.2 12.5C28.8 12.5 24.8 18.2 23.4 30.5C22.8 35.5 22.3 39.5 21.8 43"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeOpacity="0.8"
      />
      <path
        d="M44 20C46 15 49.5 12.5 53.8 12.5C59.2 12.5 63.2 18.2 64.6 30.5C65.2 35.5 65.7 39.5 66.2 43"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeOpacity="0.8"
      />
      <path
        d="M44 27C41.5 23.5 38.5 22.5 35.5 25C33.2 27 31.8 33 31 43"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeOpacity="0.6"
      />
      <path
        d="M44 27C46.5 23.5 49.5 22.5 52.5 25C54.8 27 56.2 33 57 43"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeOpacity="0.6"
      />
      <path d="M11 43.5H77" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M14 43.5C15.5 49.2 22 52.5 31 53.5H57C66 52.5 72.5 49.2 74 43.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M18 53.5H70" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M9 57.5H79" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path
        d="M5 61H83"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeOpacity="0.7"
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
  const textColor = tone === "light" ? "text-craie" : "text-ardoise";
  const subColor = tone === "light" ? "text-craie/70" : "text-ardoise/60";

  if (variant === "stacked") {
    return (
      <div
        className={`inline-flex select-none flex-col items-start ${textColor} ${className}`}
      >
        <FountainEmblem className="mb-3 h-11 w-14" />
        <span className="font-accent text-[2rem] leading-none tracking-[0.08em]">
          CENSIER
        </span>
        <span
          className={`mt-1.5 text-[0.8rem] font-medium tracking-[0.32em] ${subColor}`}
        >
          IMMOBILIER
        </span>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex select-none items-center gap-2.5 ${textColor} ${className}`}
    >
      <FountainEmblem className="h-7 w-9 shrink-0" />
      <div className="flex flex-col">
        <span className="font-accent text-[1.3rem] leading-none tracking-[0.08em]">
          CENSIER
        </span>
        <span
          className={`mt-1 text-[0.56rem] font-medium leading-none tracking-[0.42em] ${subColor}`}
        >
          IMMOBILIER
        </span>
      </div>
    </div>
  );
}
