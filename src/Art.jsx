import React from "react";

export function Logo() {
  return (
    <svg
      width="37"
      height="43"
      viewBox="0 0 40 46"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d="M2 41V19L10 15V37M10 15V10L16 7V35M16 7V4L20 2L24 4V7L30 10V15L38 19V41M24 7V35M30 15V37M20 6V34" />
      <path d="M1 43H39M6 39H34M6 22V35M34 22V35" strokeWidth="1.4" />
    </svg>
  );
}

export function Marker({ id }) {
  return (
    <svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true">
      <circle
        cx="20"
        cy="20"
        r="18"
        stroke="currentColor"
        strokeWidth="1.4"
        fill="none"
      />
      <circle cx="20" cy="20" r="15.3" fill="currentColor" />
      <text
        x="20"
        y="25.2"
        fill="#fff"
        fontFamily="Georgia,serif"
        textAnchor="middle"
        fontSize="16"
        fontWeight="bold"
      >
        {["I", "II", "III", "IV"][id]}
      </text>
    </svg>
  );
}

export function Atlas() {
  return (
    <svg className="atlas" width="100%" height="100%" aria-hidden="true">
      <defs>
        <pattern
          id="district"
          width="620"
          height="490"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-26)"
        >
          <g fill="none" stroke="currentColor">
            {Array.from({ length: 6 }, (_, i) => (
              <g key={i} transform={"translate(" + (i * 101 + 8) + " 0)"}>
                {[0, 1, 2, 3].map((j) => (
                  <g key={j} transform={"translate(0 " + (j * 118 + 9) + ")"}>
                    <rect width="91" height="107" rx="4" strokeWidth="1.35" />
                    <path
                      d="M7 6H84V101H7ZM43 6V101M7 41H43M7 70H43M43 58H84M59 6V58M69 58V101"
                      strokeWidth=".75"
                    />
                  </g>
                ))}
              </g>
            ))}
            <path d="M-1 488L620 488M618 0V490" strokeWidth="2" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#district)" />
      <svg
        viewBox="0 0 1500 940"
        preserveAspectRatio="none"
        width="100%"
        height="100%"
        fill="none"
      >
        <path
          d="M-80 120C390 288 -28 615 450 716S729 961 1110 982"
          stroke="currentColor"
          strokeWidth="92"
        />
        <path
          d="M-80 120C390 288 -28 615 450 716S729 961 1110 982"
          stroke="#f1f0eb"
          strokeWidth="84"
        />
      </svg>
    </svg>
  );
}
