import React from "react";

interface OnePathLogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
  textSize?: string;
}

export function OnePathLogo({
  className = "",
  size = 28,
  showText = true,
  textSize = "text-base",
}: OnePathLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* Concept 2: Rounded Square Icon with Geometric '1' Path */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 text-txt-primary"
      >
        {/* Outer Rounded Container Frame */}
        <rect
          x="2.5"
          y="2.5"
          width="31"
          height="31"
          rx="8.5"
          stroke="currentColor"
          strokeWidth="2.8"
          fill="none"
        />
        {/* Geometric Numeral '1' Path */}
        <path
          d="M14.5 15L19 11.5V24.5M12.5 24.5H23.5"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Brand Text Mark */}
      {showText && (
        <span className={`font-heading font-extrabold tracking-tight text-txt-primary ${textSize}`}>
          ONE<span className="text-txt-secondary font-normal ml-0.5">PATH</span>
        </span>
      )}
    </div>
  );
}
