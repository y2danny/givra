import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useEffect, useCallback, useState } from "react";
import * as THREE from "three";
// @ts-ignore
import GLOBE from "vanta/dist/vanta.globe.min";
import {
  ArrowRight,
  ArrowLeft,
  Check,
} from "lucide-react";
import { GivraWordmark, GivraMark } from "@/components/brand/GivraMark";
import HowItWorks from "@/components/HowItWorks";
import {
  WhiteLabelIcon,
  Web2FeelIcon,
  SpeedIcon,
  EmbedCodeIcon,
  VaultIcon,
  FreeCharityIcon,
} from "@/components/FeatureIcons";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Givra — Private donations, your brand" },
      {
        name: "description",
        content:
          "Givra lets NGOs, churches, schools and community projects embed a fully branded donation form on their own website. Every donation is private. Your donors never see Givra. Free for charities.",
      },
      {
        property: "og:title",
        content: "Givra — Private donations, your brand",
      },
      {
        property: "og:description",
        content:
          "Embed a branded donation form on your website in minutes. Every donation is private. Free for charities.",
      },
    ],
  }),
  component: LandingPage,
});

/* ─── Interactive Vanta Globe Background ─── */
function VantaGlobeBackground() {
  const [vantaEffect, setVantaEffect] = useState<any>(null);
  const myRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!vantaEffect && myRef.current) {
      const effect = GLOBE({
        el: myRef.current,
        THREE: THREE,
        mouseControls: true,
        touchControls: true,
        gyroControls: false,
        minHeight: 10.00,
        minWidth: 200.00,
        scale: 1.00,
        scaleMobile: 1.00,
        size: 0.8,
        backgroundColor: 0xffffff,
        color: 0x3AAFD4, // Givra Cerulean
        color2: 0x7B1E3E // Givra Wine
      });
      setVantaEffect(effect);

      // Vanta normally anchors the globe to the right side.
      // Instead of hacking CSS widths which causes clipping, we directly shift the 3D scene to the left.
      // We make this responsive because mobile viewports require much less shifting.
      const shiftScene = () => {
        if (effect && effect.scene) {
          const isMobile = window.innerWidth < 768;
          effect.scene.position.x = isMobile ? -15 : -45;
          
          if (isMobile) {
            effect.scene.position.y = 10; // Shift slightly up on mobile
          }
        }
      };
      
      shiftScene();
      // Apply again after a slight delay in case Vanta overwrites it on initial paint
      setTimeout(shiftScene, 100);
    }
    
    // Handle resize to re-center
    const handleResize = () => {
      if (vantaEffect && vantaEffect.scene) {
        const isMobile = window.innerWidth < 768;
        vantaEffect.scene.position.x = isMobile ? -15 : -45;
        vantaEffect.scene.position.y = isMobile ? 10 : 0;
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (vantaEffect) vantaEffect.destroy();
    };
  }, [vantaEffect]);

  return (
    <div className="absolute inset-0 z-0 pointer-events-none" style={{ mixBlendMode: 'multiply' }}>
      <div ref={myRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}

/* ─── Page ─── */
function LandingPage() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 80);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      {/* ───────── Header ───────── */}
      <header className="sticky top-0 z-50 border-b border-black/[0.06] bg-[#FAFAFA]/80 backdrop-blur-lg">
        <div className="mx-auto flex h-[64px] w-full max-w-7xl items-center justify-between px-6 lg:px-10">
          <Link to="/" className="flex items-center gap-2">
            <GivraMark size={24} />
            <span className="text-[16px] font-semibold tracking-tight text-[#0E1117]">
              Givra
            </span>
          </Link>
          <nav className="hidden items-center gap-7 md:flex">
            <a
              href="#features"
              className="text-[13.5px] font-medium text-[#0E1117]/55 transition-colors hover:text-[#0E1117]"
            >
              Features
            </a>
            <a
              href="#how"
              className="text-[13.5px] font-medium text-[#0E1117]/55 transition-colors hover:text-[#0E1117]"
            >
              How it works
            </a>
            <a
              href="#pricing"
              className="text-[13.5px] font-medium text-[#0E1117]/55 transition-colors hover:text-[#0E1117]"
            >
              Pricing
            </a>
          </nav>
          <div className="flex items-center gap-4">
            <Link
              to="/app"
              className="hidden text-[13.5px] font-medium text-[#0E1117]/55 transition-colors hover:text-[#0E1117] sm:inline"
            >
              Sign in
            </Link>
            <Link to="/app">
              <button className="h-[38px] rounded-lg bg-[#DEFF52] px-5 text-[13px] font-semibold text-[#0E1117] transition-all hover:bg-[#d0f03e] active:scale-[0.97]">
                Get started
              </button>
            </Link>
          </div>
        </div>
      </header>

      {/* ───────── Hero ───────── */}
      <section className="relative overflow-hidden">
        {/* Vanta Globe background */}
        <VantaGlobeBackground />

        <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10 pt-16 sm:pt-20 md:pt-28 pb-8">
          {/* Badge */}
          <div
            className={`flex justify-start mb-6 transition-all duration-700 ease-out ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white/70 backdrop-blur-sm px-3.5 py-1.5">
              <span className="flex h-[18px] items-center rounded-full bg-[#3AAFD4] px-2 text-[10px] font-semibold text-white tracking-wide">
                FREE
              </span>
              <span className="text-[12.5px] font-medium text-[#0E1117]/60">
                For brands, NGOs, churches, schools &amp; community projects, anyone!
              </span>
            </div>
          </div>

          {/* Headline */}
          <h1
            className={`max-w-3xl text-[clamp(2.8rem,6vw,4.8rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-[#0E1117] transition-all duration-700 delay-100 ease-out ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
          >
            Your donors give in private.
            <br className="hidden sm:block" />
            Your brand stays{" "}
            <span className="bg-gradient-to-r from-[#3AAFD4] to-[#2A8BA8] bg-clip-text text-transparent">
              front and centre.
            </span>
          </h1>
          <p
            className={`mt-5 max-w-xl text-[clamp(1rem,2vw,1.15rem)] leading-relaxed text-[#0E1117]/50 transition-all duration-700 delay-150 ease-out ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
          >
            Embed a donation form into your website in minutes. Your logo, your colours, your copy — and every donation is private. No donor's identity or amount is ever exposed.
          </p>

          {/* CTA row */}
          <div
            className={`mt-10 flex flex-col gap-3 sm:flex-row sm:items-center transition-all duration-700 delay-200 ease-out ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
          >
            <Link to="/app">
              <button className="group h-[52px] rounded-lg bg-[#DEFF52] px-7 text-[15px] font-semibold text-[#0E1117] transition-all hover:bg-[#d0f03e] hover:shadow-[0_4px_20px_rgba(222,255,82,0.35)] active:scale-[0.97]">
                Get started for free
                <ArrowRight className="ml-2 inline-block h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </Link>
            <a href="#how">
              <button className="h-[52px] rounded-lg border border-black/[0.1] bg-white/60 px-7 text-[15px] font-medium text-[#0E1117]/70 backdrop-blur-sm transition-all hover:bg-white hover:border-black/[0.15] active:scale-[0.97]">
                See how it works
              </button>
            </a>
          </div>

          <p
            className={`mt-4 text-[12px] text-[#0E1117]/35 transition-all duration-700 delay-300 ease-out ${loaded ? "opacity-100" : "opacity-0"}`}
          >
            No credit card · No account setup · Free for charities
          </p>
        </div>

        {/* Video showcase */}
        <div className="relative z-10 mx-auto max-w-6xl px-6 lg:px-10 pb-24 sm:pb-32">
          <div
            className={`transition-all duration-1000 delay-400 ease-out ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
          >
            <div className="relative rounded-2xl overflow-hidden border border-black/[0.08] bg-[#F0F0EE] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)]">
              {/* Browser chrome */}
              <div className="flex items-center gap-2 border-b border-black/[0.06] bg-[#F5F5F3] px-4 py-3">
                <div className="flex gap-1.5">
                  <div className="h-[10px] w-[10px] rounded-full bg-black/[0.08]" />
                  <div className="h-[10px] w-[10px] rounded-full bg-black/[0.08]" />
                  <div className="h-[10px] w-[10px] rounded-full bg-black/[0.08]" />
                </div>
                <div className="mx-auto flex h-7 w-72 items-center justify-center rounded-md bg-white/80 border border-black/[0.06] px-3">
                  <span className="text-[11px] text-[#0E1117]/30 truncate">
                    givra.com/widget/hope-wells
                  </span>
                </div>
              </div>
              {/* Video */}
              <video
                className="w-full block"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
              >
                <source src="/hero.mp4" type="video/mp4" />
              </video>
            </div>
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#FAFAFA] to-transparent pointer-events-none z-20" />
      </section>

      {/* ───────── Features ───────── */}
      <FeaturesCarousel />

      {/* ───────── How it works ───────── */}
      <HowItWorks />

      {/* ───────── Embed Section ───────── */}
      <EmbedSection />

      {/* ───────── Pricing & Footer Wrapper ───────── */}
      <div className="relative overflow-hidden bg-[#FAFAFA]">
        {/* SVG Colored Shapes Background */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img 
            src="/Colored%20Shapes%20t.svg" 
            alt="Decorative colored shapes" 
            className="w-full h-full object-cover object-bottom"
          />
        </div>

        {/* ───────── Pricing ───────── */}
        <section id="pricing" className="relative z-10 pt-16 pb-6 md:pt-24 md:pb-8">
          <div className="mx-auto max-w-3xl px-8 lg:px-12 py-12 text-center rounded-3xl bg-white/40 backdrop-blur-[6px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50">
            <h2 className="text-[clamp(1.8rem,3.5vw,2.5rem)] font-semibold tracking-tight text-[#0E1117] leading-[1.15]">
              Free, forever, for charities
            </h2>
            <p className="mt-5 text-[16px] text-[#0E1117]/60 font-medium leading-relaxed max-w-2xl mx-auto">
              Givra is open-source. Charities under threshold pay 0%. Above that
              we take 0.5% (capped) to keep the lights on. Premium plans add
              custom domains, advanced analytics, and KYC tools.
            </p>
            <div className="mt-10 flex justify-center">
              <Link to="/app">
                <button className="group h-[52px] rounded-lg bg-[#DEFF52] px-8 text-[15px] font-semibold text-[#0E1117] transition-all hover:bg-[#d0f03e] hover:shadow-[0_4px_20px_rgba(222,255,82,0.35)] active:scale-[0.97]">
                  Get started — it's free
                  <ArrowRight className="ml-2 inline-block h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </Link>
            </div>
          </div>
        </section>

        {/* ───────── Footer ───────── */}
        <footer className="relative z-10 pt-4 pb-12">
          {/* Footer Content */}
          <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 px-6 lg:px-10 text-sm text-[#0E1117]/70 md:flex-row bg-white/40 backdrop-blur-[4px] py-4 rounded-xl border border-white/30">
            <GivraWordmark />
            <p className="font-medium">© {new Date().getFullYear()} Givra · Open source</p>
          </div>
        </footer>
      </div>
    </div>
  );
}

/* ─── Features Carousel ─── */
const FEATURES = [
  {
    icon: <WhiteLabelIcon />,
    title: "100% white-label",
    body: "Your logo, your colours, your CTA copy. The donor never sees Givra except for an 11px attribution line.",
    bullets: [
      "Your brand on every screen",
      "Custom colours and logo",
      "Removable Givra attribution on paid plans",
    ],
    gradient: "linear-gradient(135deg, #3AAFD4 0%, #2A8BA8 50%, #1D6B85 100%)",
  },
  {
    icon: <Web2FeelIcon />,
    title: "Web2-feel checkout",
    body: "No \u2018wallet\u2019, \u2018transaction\u2019, or \u2018blockchain\u2019 anywhere. Donors see a Stripe-style flow they already know.",
    bullets: [
      "Familiar card-first payment UI",
      "Zero crypto vocabulary on donor surface",
      "Mobile-optimised responsive layout",
    ],
    gradient: "linear-gradient(135deg, #457B9D 0%, #2A6F97 50%, #1D5573 100%)",
  },
  {
    icon: <SpeedIcon />,
    title: "Settles in 400ms",
    body: "Donations confirm before the donor closes the tab. Withdraw to your treasury with one signature.",
    bullets: [
      "Sub-second confirmation on Solana",
      "Donor sees success while still on screen",
      "One-click withdrawal to treasury",
    ],
    gradient: "linear-gradient(135deg, #3AAFD4 0%, #5DD8F7 50%, #3AAFD4 100%)",
  },
  {
    icon: <EmbedCodeIcon />,
    title: "One line of HTML",
    body: "Paste an iframe into WordPress, Webflow, Squarespace, or plain HTML. No JavaScript, no plugins.",
    bullets: [
      "Works on any website builder",
      "No developer required",
      "Theme via URL parameters",
    ],
    gradient: "linear-gradient(135deg, #264653 0%, #2A6F97 50%, #3AAFD4 100%)",
  },
  {
    icon: <VaultIcon />,
    title: "You own the funds",
    body: "Funds settle directly to a wallet you control. No custodial intake, no holds, no chargebacks.",
    bullets: [
      "Non-custodial — your keys, your funds",
      "No platform holds or delays",
      "Transparent on-chain settlement",
    ],
    gradient: "linear-gradient(135deg, #1D5573 0%, #3AAFD4 50%, #7B1E3E 100%)",
  },
  {
    icon: <FreeCharityIcon />,
    title: "Free for charities",
    body: "Open-source. 0% platform fee for charities under threshold. 0.5% capped above. No surprises.",
    bullets: [
      "Open-source codebase",
      "0% fee for qualifying charities",
      "0.5% capped fee above threshold",
    ],
    gradient: "linear-gradient(135deg, #3AAFD4 0%, #7B1E3E 70%, #5A1530 100%)",
  },
];

function FeaturesCarousel() {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = useCallback((dir: "left" | "right") => {
    if (!scrollRef.current) return;
    const cardWidth = scrollRef.current.querySelector("div")?.offsetWidth ?? 440;
    scrollRef.current.scrollBy({
      left: dir === "right" ? cardWidth + 20 : -(cardWidth + 20),
      behavior: "smooth",
    });
  }, []);

  return (
    <section id="features" className="relative py-24 md:py-32 bg-[#FAFAFA] overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Header row */}
        <div className="flex items-end justify-between mb-14">
          <div className="max-w-xl">
            <h2 className="text-[clamp(1.8rem,3.5vw,2.5rem)] font-semibold tracking-tight text-[#0E1117] leading-[1.15]">
              Built for organizations that care about their brand
            </h2>
            <p className="mt-5 text-[16px] text-[#0E1117]/45 leading-relaxed">
              Most on-chain donation tools force their brand and crypto
              vocabulary into your donor flow. Givra disappears so your
              organization stays front and centre.
            </p>
          </div>
          {/* Nav arrows */}
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={() => scroll("left")}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#0E1117]/40 transition-all hover:bg-[#0E1117] hover:text-white hover:border-transparent active:scale-95"
              aria-label="Scroll left"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => scroll("right")}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#3AAFD4]/30 bg-[#3AAFD4] text-[#0E1117] transition-all hover:bg-[#2A8BA8] active:scale-95"
              aria-label="Scroll right"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scroll track — starts aligned with heading, bleeds right */}
        <div
          ref={scrollRef}
          className="flex gap-5 overflow-x-auto pr-6 pb-4 snap-x snap-mandatory scroll-smooth"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {FEATURES.map((f, i) => (
            <FeatureCard key={i} {...f} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Feature Card ─── */
function FeatureCard({
  icon,
  title,
  body,
  bullets,
  gradient,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  bullets: string[];
  gradient: string;
}) {
  return (
    <div className="group flex w-[500px] min-w-[500px] max-w-[500px] snap-start flex-col overflow-hidden rounded-lg border border-black/[0.06] bg-white transition-shadow duration-300 hover:shadow-[0_8px_40px_rgba(0,0,0,0.1)]">
      {/* Top — white border with inset grey graphic */}
      <div className="p-1 pb-0">
        <div
          className="relative flex h-[300px] items-center justify-center overflow-hidden rounded-md bg-[#F0F0EE] transition-all duration-500 ease-out group-hover:h-[270px]"
        >
          {/* Gradient overlay on hover */}
          <div
            className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{ background: gradient }}
          />
          {/* Icon */}
          <div className="relative z-10 h-24 w-24 transition-transform duration-500 group-hover:scale-90">
            {icon}
          </div>
        </div>
      </div>

      {/* Bottom — text area */}
      <div className="flex flex-1 flex-col p-7">
        <h3 className="text-[26px] font-bold tracking-tight text-[#0E1117]" style={{ fontFamily: 'Rules' }}>
          {title}
        </h3>
        <p className="mt-3 text-[16px] leading-relaxed text-[#0E1117]/45">
          {body}
        </p>
        <ul className="mt-6 flex flex-col gap-3">
          {bullets.map((b, i) => (
            <li key={i} className="flex items-start gap-3 text-[15px] text-[#0E1117]/55">
              <svg viewBox="0 0 20 20" className="mt-[3px] h-[18px] w-[18px] shrink-0" xmlns="http://www.w3.org/2000/svg">
                <circle cx="10" cy="10" r="9" fill="#F2D0DB" stroke="#7B1E3E" strokeWidth="0.8" />
                <path d="M6 10.5l2.5 2.5 5.5-6" fill="none" stroke="#7B1E3E"
                  strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
                  className="checkmark-draw"
                  style={{ animationDelay: `${0.3 + i * 0.15}s` }}
                />
              </svg>
              {b}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ─── Step Card ─── */
function Step({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-black/[0.06] bg-[#FAFAFA] p-6">
      <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#DEFF52] text-sm font-bold text-[#0E1117]">
        {n}
      </div>
      <h3 className="text-[15px] font-semibold text-[#0E1117]">{title}</h3>
      <p className="mt-2 text-[14px] leading-relaxed text-[#0E1117]/45">{body}</p>
    </div>
  );
}

/* ─── Embed Section ─── */

const EMBED_PLATFORMS = [
  {
    id: "iframe",
    label: "iFrame",
    icon: "</>",
    tabs: ["Basic", "With branding"],
    code: [
      `<iframe\n  src="https://pay.givra.so/c/YOUR-SLUG"\n  width="420"\n  style="border:none;\n         border-radius:16px;\n         overflow:hidden;"\n  title="Donate"\n></iframe>`,
      `<iframe\n  src="https://pay.givra.so/c/YOUR-SLUG\n       ?primary=3AAFD4\n       &logo=https://yoursite.com/logo.png\n       &cta=Donate+Now"\n  width="420"\n  style="border:none;\n         border-radius:16px;\n         overflow:hidden;"\n  title="Donate"\n></iframe>`,
    ],
  },
  {
    id: "react",
    label: "React",
    icon: "⚛",
    tabs: ["Component", "Next.js"],
    code: [
      `export function DonateWidget() {\n  return (\n    <iframe\n      src="https://pay.givra.so/c/YOUR-SLUG"\n      width={420}\n      style={{\n        border: 'none',\n        borderRadius: 16,\n        overflow: 'hidden',\n      }}\n      title="Donate"\n    />\n  );\n}`,
      `// app/donate/page.tsx\nexport default function DonatePage() {\n  return (\n    <main>\n      <iframe\n        src="https://pay.givra.so/c/YOUR-SLUG"\n        width={420}\n        style={{ border: 'none', borderRadius: 16 }}\n        title="Donate"\n      />\n    </main>\n  );\n}`,
    ],
  },
  {
    id: "wordpress",
    label: "WordPress",
    icon: "WP",
    tabs: ["HTML Block"],
    code: [
      `<!-- Add a Custom HTML block\n     in the WordPress editor: -->\n\n<iframe\n  src="https://pay.givra.so/c/YOUR-SLUG"\n  width="100%"\n  style="border:none;\n         border-radius:16px;\n         max-width:420px;"\n  title="Donate"\n></iframe>`,
    ],
  },
  {
    id: "webflow",
    label: "Webflow",
    icon: "WF",
    tabs: ["Embed Block"],
    code: [
      `<!-- 1. Add an Embed element to your page\n     2. Paste this into the code field: -->\n\n<iframe\n  src="https://pay.givra.so/c/YOUR-SLUG"\n  width="420"\n  style="border:none;\n         border-radius:16px;\n         overflow:hidden;"\n  title="Donate"\n></iframe>`,
    ],
  },
  {
    id: "squarespace",
    label: "Squarespace",
    icon: "SQ",
    tabs: ["Code Block"],
    code: [
      `<!-- Add a Code Block to your page\n     then paste this inside: -->\n\n<iframe\n  src="https://pay.givra.so/c/YOUR-SLUG"\n  width="420"\n  style="border:none;\n         border-radius:16px;\n         overflow:hidden;"\n  title="Donate"\n></iframe>`,
    ],
  },
  {
    id: "html",
    label: "HTML",
    icon: "H",
    tabs: ["Embed code"],
    code: [
      `<!-- Paste anywhere in your HTML: -->\n\n<iframe\n  src="https://pay.givra.so/c/YOUR-SLUG"\n  width="420"\n  style="border:none;\n         border-radius:16px;\n         overflow:hidden;"\n  title="Donate"\n></iframe>`,
    ],
  },
];

function EmbedSection() {
  const [activePlatformId, setActivePlatformId] = useState("iframe");
  const [activeTab, setActiveTab] = useState(0);

  const platform = EMBED_PLATFORMS.find((p) => p.id === activePlatformId)!;

  function handlePlatformChange(id: string) {
    setActivePlatformId(id);
    setActiveTab(0);
  }

  const codeLines = platform.code[activeTab].split("\n");

  return (
    <section className="relative bg-[#080808] py-24 md:py-32 overflow-hidden">

      <div className="relative mx-auto max-w-5xl px-6 lg:px-10">
        {/* Section video */}
        <div className="flex justify-center mb-8">
          <div className="h-24 w-24 overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.04] flex items-center justify-center">
            <video className="h-full w-full object-cover" autoPlay muted loop playsInline>
              <source src="/section.mp4" type="video/mp4" />
            </video>
          </div>
        </div>

        {/* Headline */}
        <div className="text-center mb-14">
          <h2 className="text-[clamp(2rem,4.5vw,3.5rem)] font-semibold tracking-tight text-white leading-[1.1]">
            Embed in{" "}
            <span className="bg-gradient-to-r from-[#3AAFD4] to-[#5DD8F7] bg-clip-text text-transparent">
              minutes.
            </span>
          </h2>
          <p className="mt-4 text-[16px] text-white/40 max-w-lg mx-auto leading-relaxed">
            One line of code in your site. No developer needed. Works everywhere your organisation already is.
          </p>
        </div>

        {/* Platform toggles */}
        <div className="flex flex-wrap justify-center gap-5 mb-10">
          {EMBED_PLATFORMS.map((p) => (
            <button
              key={p.id}
              onClick={() => handlePlatformChange(p.id)}
              className={`flex flex-col items-center gap-2 transition-all duration-150 ${activePlatformId === p.id ? "opacity-100" : "opacity-35 hover:opacity-60"
                }`}
            >
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-2xl border text-sm font-bold font-mono transition-all ${activePlatformId === p.id
                  ? "border-[#3AAFD4]/50 bg-[#3AAFD4]/10 text-[#3AAFD4]"
                  : "border-white/10 bg-white/[0.04] text-white/50"
                  }`}
              >
                {p.icon}
              </div>
              <span
                className={`text-[12px] font-medium ${activePlatformId === p.id ? "text-white" : "text-white/35"
                  }`}
              >
                {p.label}
              </span>
            </button>
          ))}
        </div>

        {/* Code panel */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#111] overflow-hidden shadow-[0_32px_80px_-20px_rgba(0,0,0,0.6)]">
          {/* Tab bar */}
          <div className="flex items-center gap-1 border-b border-white/[0.06] bg-[#0C0C0C] px-4 py-2.5 overflow-x-auto">
            {platform.tabs.map((tab, i) => (
              <button
                key={tab}
                onClick={() => setActiveTab(i)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px] font-medium whitespace-nowrap transition-colors ${activeTab === i
                  ? "bg-white/[0.08] text-white"
                  : "text-white/30 hover:text-white/55"
                  }`}
              >
                <span className="text-[10px] font-bold" style={{ color: "#3AAFD4" }}>
                  {platform.icon}
                </span>
                {tab}
              </button>
            ))}
          </div>

          {/* Code area */}
          <div className="p-6 overflow-x-auto">
            <pre className="font-mono text-[13px] leading-[1.75]">
              {codeLines.map((line, i) => (
                <div key={i} className="flex">
                  <span className="mr-6 w-5 shrink-0 text-right text-white/18 select-none">
                    {i + 1}
                  </span>
                  <EmbedCodeLine line={line} />
                </div>
              ))}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Minimal syntax colouring for embed snippet lines */
function EmbedCodeLine({ line }: { line: string }) {
  if (line.trimStart().startsWith("//") || line.trimStart().startsWith("<!--")) {
    return <span className="text-white/28">{line}</span>;
  }
  const parts: React.ReactNode[] = [];
  const regex =
    /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b(?:src|width|height|style|title|border|borderRadius|overflow|export|default|function|return|const|import|from|interface)\b)|([<>\/{}\[\];,().:\-=!])/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(line)) !== null) {
    if (m.index > last)
      parts.push(<span key={`t${last}`} className="text-white/75">{line.slice(last, m.index)}</span>);
    if (m[1]) parts.push(<span key={m.index} className="text-[#7EE8A2]">{m[1]}</span>);
    else if (m[2]) parts.push(<span key={m.index} className="text-[#C4A9FF]">{m[2]}</span>);
    else parts.push(<span key={m.index} className="text-white/35">{m[0]}</span>);
    last = m.index + m[0].length;
  }
  if (last < line.length)
    parts.push(<span key={`e${last}`} className="text-white/75">{line.slice(last)}</span>);
  return <>{parts}</>;
}

export default LandingPage;
