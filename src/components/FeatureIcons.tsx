/**
 * Abstract SVG illustrations for the feature tiles.
 * Uses Givra brand palette: Cerulean #3AAFD4, Wine #7B1E3E, Ink #0E1117.
 * Each icon uses a 48x48 viewBox with subtle SMIL animations.
 */

/* ─── 1. White Label — paint drops merging into host brand ─── */
export function WhiteLabelIcon() {
  return (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" className="h-full w-full">
      <title>White label</title>
      <defs>
        <linearGradient id="wl-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3AAFD4" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#3AAFD4" stopOpacity="0.04" />
        </linearGradient>
      </defs>
      {/* Background shape */}
      <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#wl-grad)" />
      {/* Outer frame — the "host brand" */}
      <rect x="10" y="10" width="28" height="28" rx="6" stroke="#3AAFD4" strokeWidth="1.5" fill="none" strokeDasharray="4 3">
        <animate attributeName="stroke-dashoffset" values="0;-14" dur="4s" repeatCount="indefinite" />
      </rect>
      {/* Inner filled card — "your brand" */}
      <rect x="16" y="16" width="16" height="16" rx="3" fill="#3AAFD4" fillOpacity="0.2" stroke="#3AAFD4" strokeWidth="1">
        <animate attributeName="fillOpacity" values="0.2;0.35;0.2" dur="3s" repeatCount="indefinite" calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" />
      </rect>
      {/* Accent mark — the "brand accent" */}
      <rect x="20" y="22" width="8" height="2" rx="1" fill="#3AAFD4" />
      <rect x="20" y="26" width="5" height="2" rx="1" fill="#7B1E3E" fillOpacity="0.6" />
    </svg>
  );
}

/* ─── 2. Web2-feel — abstract Stripe-like checkout card ─── */
export function Web2FeelIcon() {
  return (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" className="h-full w-full">
      <title>Web2 feel checkout</title>
      <defs>
        <linearGradient id="w2-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3AAFD4" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#3AAFD4" stopOpacity="0.03" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#w2-grad)" />
      {/* Card body */}
      <rect x="9" y="13" width="30" height="22" rx="4" stroke="#3AAFD4" strokeWidth="1.2" fill="none" />
      {/* Magnetic stripe */}
      <rect x="9" y="18" width="30" height="3" fill="#3AAFD4" fillOpacity="0.15" />
      {/* Chip */}
      <rect x="13" y="23" width="5" height="4" rx="1" fill="#3AAFD4" fillOpacity="0.3" stroke="#3AAFD4" strokeWidth="0.5" />
      {/* Data lines */}
      <line x1="21" y1="25" x2="32" y2="25" stroke="#3AAFD4" strokeWidth="0.8" strokeOpacity="0.3" strokeLinecap="round" />
      <line x1="21" y1="28" x2="28" y2="28" stroke="#3AAFD4" strokeWidth="0.8" strokeOpacity="0.2" strokeLinecap="round" />
      {/* Pulsing "tap" ripple */}
      <circle cx="35" cy="13" r="0" fill="none" stroke="#3AAFD4" strokeWidth="0.8">
        <animate attributeName="r" values="0;5;0" dur="2.5s" repeatCount="indefinite" />
        <animate attributeName="strokeOpacity" values="0.5;0;0.5" dur="2.5s" repeatCount="indefinite" />
      </circle>
    </svg>
  );
}

/* ─── 3. Settles in 400ms — speed ring with pulse ─── */
export function SpeedIcon() {
  return (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" className="h-full w-full">
      <title>Settles in 400ms</title>
      <defs>
        <linearGradient id="sp-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3AAFD4" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#3AAFD4" stopOpacity="0.03" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#sp-grad)" />
      {/* Outer track */}
      <circle cx="24" cy="24" r="14" stroke="#3AAFD4" strokeWidth="1" strokeOpacity="0.15" fill="none" />
      {/* Animated progress arc */}
      <circle cx="24" cy="24" r="14" stroke="#3AAFD4" strokeWidth="1.5" fill="none"
        strokeLinecap="round" strokeDasharray="66 88" transform="rotate(-90 24 24)">
        <animate attributeName="stroke-dashoffset" values="66;0;0;66" dur="2.5s" repeatCount="indefinite"
          calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0.4 0 0.2 1" />
      </circle>
      {/* Lightning bolt */}
      <path d="M22 17l-2 7h4l-2 7 6-9h-4l2-5z" fill="#3AAFD4" fillOpacity="0.6">
        <animate attributeName="fillOpacity" values="0.6;0.9;0.6" dur="1.5s" repeatCount="indefinite" />
      </path>
    </svg>
  );
}

/* ─── 4. One line of HTML — code brackets with cursor ─── */
export function EmbedCodeIcon() {
  return (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" className="h-full w-full">
      <title>One line of HTML</title>
      <defs>
        <linearGradient id="ec-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3AAFD4" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#3AAFD4" stopOpacity="0.03" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#ec-grad)" />
      {/* Left bracket */}
      <path d="M17 16l-5 8 5 8" stroke="#3AAFD4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* Right bracket */}
      <path d="M31 16l5 8-5 8" stroke="#3AAFD4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* Slash */}
      <line x1="26" y1="15" x2="22" y2="33" stroke="#7B1E3E" strokeWidth="1.2" strokeOpacity="0.45" strokeLinecap="round" />
      {/* Blinking cursor */}
      <rect x="23" y="22" width="1.5" height="5" rx="0.5" fill="#3AAFD4">
        <animate attributeName="opacity" values="1;0;1" dur="1.2s" repeatCount="indefinite" />
      </rect>
    </svg>
  );
}

/* ─── 5. You own the funds — vault/shield ─── */
export function VaultIcon() {
  return (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" className="h-full w-full">
      <title>You own the funds</title>
      <defs>
        <linearGradient id="vt-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3AAFD4" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#3AAFD4" stopOpacity="0.03" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#vt-grad)" />
      {/* Shield outline */}
      <path d="M24 8L12 14v8c0 8 5 14.5 12 16 7-1.5 12-8 12-16v-8L24 8z"
        stroke="#3AAFD4" strokeWidth="1.3" fill="none" />
      {/* Inner shield fill */}
      <path d="M24 12l-8 4v6c0 5.5 3.5 10 8 11.2 4.5-1.2 8-5.7 8-11.2v-6l-8-4z"
        fill="#3AAFD4" fillOpacity="0.08">
        <animate attributeName="fillOpacity" values="0.08;0.18;0.08" dur="3s" repeatCount="indefinite"
          calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" />
      </path>
      {/* Checkmark */}
      <path d="M19 23l3.5 3.5L29 20" stroke="#3AAFD4" strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round" fill="none"
        strokeDasharray="16" strokeDashoffset="16">
        <animate attributeName="stroke-dashoffset" values="16;0" dur="0.8s" fill="freeze" />
      </path>
    </svg>
  );
}

/* ─── 6. Free for charities — open gift / heart ─── */
export function FreeCharityIcon() {
  return (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" className="h-full w-full">
      <title>Free for charities</title>
      <defs>
        <linearGradient id="fc-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3AAFD4" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#3AAFD4" stopOpacity="0.03" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#fc-grad)" />
      {/* Gift box body */}
      <rect x="12" y="24" width="24" height="14" rx="3" stroke="#3AAFD4" strokeWidth="1.2" fill="none" />
      {/* Gift box lid */}
      <rect x="10" y="20" width="28" height="5" rx="2" stroke="#3AAFD4" strokeWidth="1.2" fill="#3AAFD4" fillOpacity="0.08" />
      {/* Vertical ribbon */}
      <line x1="24" y1="20" x2="24" y2="38" stroke="#3AAFD4" strokeWidth="1" strokeOpacity="0.3" />
      {/* Bow — two arcs */}
      <path d="M24 20c-2-4-8-5-8-1s6 3 8 1" stroke="#3AAFD4" strokeWidth="1" fill="#3AAFD4" fillOpacity="0.12" />
      <path d="M24 20c2-4 8-5 8-1s-6 3-8 1" stroke="#3AAFD4" strokeWidth="1" fill="#3AAFD4" fillOpacity="0.12" />
      {/* Floating sparkle */}
      <circle cx="34" cy="14" r="1" fill="#3AAFD4">
        <animate attributeName="opacity" values="0;1;0" dur="2s" repeatCount="indefinite" />
        <animate attributeName="cy" values="14;11;14" dur="2s" repeatCount="indefinite"
          calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" />
      </circle>
      <circle cx="14" cy="12" r="0.8" fill="#7B1E3E" fillOpacity="0.5">
        <animate attributeName="opacity" values="0;0.7;0" dur="2.5s" begin="0.8s" repeatCount="indefinite" />
        <animate attributeName="cy" values="12;9;12" dur="2.5s" begin="0.8s" repeatCount="indefinite"
          calcMode="spline" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" />
      </circle>
    </svg>
  );
}
