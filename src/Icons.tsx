import React from "react";

// Координаты всех пиктограмм заданы на сетке 48 × 48.
const frame = (
  <path d="M4 18v-4A10 10 0 0 1 14 4h4m12 0h4a10 10 0 0 1 10 10v4m0 12v4a10 10 0 0 1-10 10h-4m-12 0h-4A10 10 0 0 1 4 34v-4" />
);
const dots = (
  <g fill="currentColor" stroke="none">
    <circle cx="18" cy="18" r="6" opacity=".55" />
    <circle cx="32" cy="16" r="4" opacity=".33" />
    <circle cx="16" cy="32" r="4" opacity=".33" />
    <circle cx="30" cy="30" r="6" opacity=".55" />
  </g>
);
const history = (
  <>
    <path d="M4 16v-2A10 10 0 0 1 14 4h20a10 10 0 0 1 10 10v20a10 10 0 0 1-10 10h-5M4 16h5m15 0v8l5 5" />
    <path
      opacity=".45"
      strokeDasharray="1 7"
      d="M4 22v12a10 10 0 0 0 10 10h11"
    />
  </>
);
export const icons = {
  logo: (
    <>
      {frame}
      <g fill="currentColor" stroke="none">
        <circle cx="18" cy="18" r="5.6" />
        <circle cx="32" cy="16" r="4" opacity=".45" />
        <circle cx="16" cy="32" r="4" opacity=".45" />
        <circle cx="30" cy="30" r="5.6" />
      </g>
    </>
  ),
  control: (
    <>
      {frame}
      <path d="M11 24h26" opacity=".45" strokeWidth="4" />
    </>
  ),
  lab: (
    <>
      <path
        fill="currentColor"
        fillOpacity=".27"
        stroke="none"
        d="M10 24q6-4 14 0t14 0v14a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6Z"
      />
      <path d="M16 4h16M19 4v7l-7 7q-2 2-2 6v14a6 6 0 0 0 6 6h16a6 6 0 0 0 6-6V24q0-4-2-6l-7-7V4" />
      <g fill="currentColor" stroke="none">
        <circle cx="29" cy="27" r="3" />
        <circle cx="18" cy="34" r="2.3" />
      </g>
    </>
  ),
  journal: history,
  exit: (
    <>
      <path d="M44 15Q43 4 33 4H14A10 10 0 0 0 4 14v20a10 10 0 0 0 10 10h19q10 0 11-11" />
      <path opacity=".45" strokeWidth="4" d="M15 24h20m-7-7 7 7-7 7" />
    </>
  ),
  ready: (
    <rect
      x="4"
      y="4"
      width="40"
      height="40"
      rx="10"
      strokeWidth="3"
      stroke="#d0d0d6"
    />
  ),
  reading: (
    <g strokeWidth="3">
      {frame}
      {dots}
    </g>
  ),
  disconnected: (
    <>
      <g stroke="#d9d9df" strokeWidth="3">
        {frame}
      </g>
      <path stroke="#a1a1ab" strokeWidth="4" d="m16 16 16 16m0-16L16 32" />
    </>
  ),
  unknown: (
    <>
      <g stroke="#ffadad" strokeWidth="3">
        {frame}
      </g>
      <path
        stroke="#ff4747"
        strokeWidth="4"
        d="M18 20a6 6 0 1 1 9 5q-3 1-3 3m0 6v.1"
      />
    </>
  ),
  accept: (
    <>
      <path
        d="M8 40V12a8 8 0 0 1 8-8h16a8 8 0 0 1 8 8v28q0 6-5 3l-11-7-11 7q-5 3-5-3Z"
        fill="currentColor"
        fillOpacity=".23"
        strokeWidth="2.8"
      />
      <path d="m16 22 5 5 10-11" />
    </>
  ),
  reject: (
    <>
      <circle
        cx="24"
        cy="24"
        r="20"
        fill="currentColor"
        fillOpacity=".24"
        strokeWidth="2.8"
      />
      <path d="m18 18 12 12m0-12L18 30" />
    </>
  ),
  manual: (
    <path
      fill="currentColor"
      fillOpacity=".24"
      strokeWidth="2.8"
      d="M14 26V11a3 3 0 0 1 6 0v11V7a3 3 0 0 1 6 0v14V10a3 3 0 0 1 6 0v13-9a3 3 0 0 1 6 0v2a3 3 0 0 1 5 2v14q0 12-11 12H21q-6 0-9-5L5 28q-2-6 4-5l5 4Z"
    />
  ),
  combined: (
    <>
      <rect
        x="4"
        y="4"
        width="40"
        height="40"
        rx="10"
        fill="currentColor"
        fillOpacity=".23"
        strokeWidth="2.8"
      />
      <path d="M11 16h3c9 0 9 16 18 16h5m-4-4 4 4-4 4M11 32h3q3 0 6-4m8-8q2-4 6-4h3m-4-4 4 4-4 4" />
    </>
  ),
  auto: (
    <>
      <g fill="currentColor" fillOpacity=".25" strokeWidth="2.8">
        <rect x="7" y="14" width="34" height="30" rx="9" />
        <path d="M7 23H5q-3 0-3 3v5q0 3 5 3m34-11q5 0 5 3v5q0 3-5 3M24 14V8" />
        <circle cx="24" cy="5" r="3" />
      </g>
      <path strokeWidth="4" d="M17 25v2m14-2v2" />
      <path d="M21 36h6" />
    </>
  ),
  back: <path d="M38 24H11m10-10L10 24l11 10" strokeWidth="4" />,
  clock: (
    <>
      <path d="M24 4a20 20 0 0 1 0 40m0-30v10l6 7" />
      <path strokeDasharray="1.5 8" d="M19 43A20 20 0 0 1 21 4" />
    </>
  ),
  logout: <path d="M18 6h-7q-5 0-5 5v26q0 5 5 5h7m-1-18h25m-9-9 9 9-9 9" />,
  close: <path d="m14 14 20 20m0-20L14 34" />,
  reset: <path d="M9 10v11h11m-11 0a16 16 0 1 1 2 13" />,
  down: <path d="m14 20 10 10 10-10" />,
  download: (
    <path d="M18 6h12v13h7L24 33 11 19h7ZM6 32v5q0 5 5 5h26q5 0 5-5v-5" />
  ),
  print: (
    <path d="M14 15V6h20v9M13 35H6V20q0-5 5-5h26q5 0 5 5v15h-7m-22-6h22v13H13Zm21-7h1" />
  ),
  ok: (
    <>
      <circle fill="currentColor" stroke="none" cx="24" cy="24" r="22" />
      <path stroke="white" d="m16 24 6 6 10-11" />
    </>
  ),
  error: (
    <>
      <circle fill="currentColor" stroke="none" cx="24" cy="24" r="22" />
      <path stroke="white" d="M24 12v13m0 8v.1" />
    </>
  ),
};
export type SymbolName = keyof typeof icons;
export function Icon({ name }: { name: SymbolName }) {
  return (
    <svg
      className={"icon " + name}
      viewBox="0 0 48 48"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[name]}
    </svg>
  );
}

export function Tatneft() {
  return (
    <svg
      role="img"
      aria-label="Татнефть"
      viewBox="0 0 106 28"
      fill="currentColor"
    >
      <path d="M6 22C-8 12 12 9 8 0c11 9-7 12-2 22Zm3 6C-2 18 17 14 12 6c13 10-6 13-3 22Z" />
      <g fillRule="evenodd" transform="translate(20 17)">
        <path
          d="M0 0h13v2.6H9V10H4V2.6H0ZM10 10l5-10h6l5 10h-5l-.8-2h-5l-.8 2Zm6.3-4.3h3L18 2.4ZM23 0h13v2.6h-4V10h-5V2.6h-4ZM37 10V0h5l5 5V0h4.5v10h-5l-5-5v5ZM53 0h12v2.5h-7v1.3h6.5v2.3H58v1.4h7V10H53ZM66 0h11v2.6h-6v1.6h5.5V7H71v3h-5Z"
          transform="scale(.942 1)"
        />
        <path d="M73 0h13v2.6h-4V10h-5V2.6h-4Z" />
      </g>
    </svg>
  );
}
