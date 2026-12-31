// QuoteCraft Studio logo: a folded quote sheet carrying a bold quotation
// mark, in the violet-to-teal brand gradient with an amber fold. Pure SVG,
// legible from 16px favicon to header size. Same artwork as app/icon.svg.
export function LogoMark({ size = 48, className, idSuffix = "qc" }) {
  const gid = `quotecraft-bg-${idSuffix}`;
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="QuoteCraft Studio logo"
      focusable="false"
    >
      <title>QuoteCraft Studio</title>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7c3aed" />
          <stop offset="0.58" stopColor="#6d28d9" />
          <stop offset="1" stopColor="#0d9488" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill={`url(#${gid})`} />
      <path
        d="M20 11h15l9 9v29a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V15a4 4 0 0 1 4-4Z"
        fill="#fdfbf5"
      />
      <path d="M35 11v9h9" fill="#f2c94c" />
      <g fill="#6d28d9">
        <circle cx="25" cy="28" r="3.6" />
        <circle cx="35" cy="28" r="3.6" />
      </g>
      <path
        d="M25 31.5c0 3-1.4 5-3.6 6.4M35 31.5c0 3-1.4 5-3.6 6.4"
        fill="none"
        stroke="#6d28d9"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path d="M22 44h16" stroke="#0f766e" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M22 49.5h10" stroke="#c4b5fd" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  );
}

// Mark + wordmark lockup. `tagline` adds the small line under the name.
export default function Logo({ size = 48, tagline = false, idSuffix = "qc" }) {
  return (
    <span className="logo-lockup">
      <LogoMark size={size} idSuffix={idSuffix} />
      <span className="brand-text">
        <span className="brand-name">QuoteCraft Studio</span>
        {tagline ? (
          <span className="tagline">Beautiful, professional quotes in minutes</span>
        ) : null}
      </span>
    </span>
  );
}
