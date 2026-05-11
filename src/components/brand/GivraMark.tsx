/**
 * The Givra Gate — wordmark + symbol per PRODUCT.md.
 * Two ink uprights, top bar, cerulean mid-bar, wine base bar.
 */
export function GivraMark({
  size = 24,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Givra"
    >
      {/* Ink uprights */}
      <rect x="4" y="4" width="4" height="24" rx="0.5" fill="currentColor" />
      <rect x="24" y="4" width="4" height="24" rx="0.5" fill="currentColor" />
      {/* Top bar — ink */}
      <rect x="4" y="4" width="24" height="4" rx="0.5" fill="currentColor" />
      {/* Mid bar — cerulean */}
      <rect x="4" y="14" width="24" height="4" rx="0.5" fill="#3AAFD4" />
      {/* Base bar — wine */}
      <rect x="4" y="24" width="24" height="4" rx="0.5" fill="#7B1E3E" />
    </svg>
  );
}

export function GivraWordmark({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <GivraMark size={24} />
      <span className="text-lg font-semibold tracking-tight text-foreground">Givra</span>
    </div>
  );
}
