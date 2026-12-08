export function BrandMark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <rect x="1" y="1" width="22" height="22" rx="5" fill="var(--on-color)" />
      <rect x="3" y="3" width="8" height="8" rx="2" fill="var(--yellow)" />
      <rect x="13" y="3" width="8" height="8" rx="2" fill="var(--blue)" />
      <rect x="3" y="13" width="8" height="8" rx="2" fill="var(--coral)" />
      <rect x="13" y="13" width="8" height="8" rx="2" fill="var(--acid)" />
    </svg>
  );
}
