/** The μ mark from web/public/icon.svg (see DA.md), decorative next to the name. */
export default function Logo({ size = 28 }) {
  return (
    <svg className="logo" aria-hidden="true" width={size} height={size} viewBox="0 0 512 512">
      <rect width="512" height="512" rx="112" fill="#3a5bd9" />
      <g transform="translate(0 -24)" fill="none" stroke="#fff" strokeWidth="56" strokeLinecap="round" strokeLinejoin="round">
        <path d="M178 176V404" />
        <path d="M178 262a78 78 0 0 0 156 0" />
        <path d="M334 176V340" />
      </g>
    </svg>
  );
}
