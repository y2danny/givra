import { useState } from "react";

const CERULEAN = "#3AAFD4";
const WINE = "#7B1E3E";
const INK = "#0E1117";

/* ── steps data ─────────────────────────────────────────── */
const steps = [
  {
    tag: "Step 1",
    title: "Create your campaign",
    body: "Name, goal, recipient wallet, and your brand colour. Done in five fields. No developer needed.",
  },
  {
    tag: "Step 2",
    title: "Get your embed code",
    body: "Copy one line of HTML. Paste it into WordPress, Webflow, Squarespace, or any website builder.",
  },
  {
    tag: "Step 3",
    title: "Donations arrive privately",
    body: "Donors give through your branded form. Their identity and amount are never exposed on the public ledger.",
  },
];

/* ── tiny primitives ──────────────────────────────────────── */
function AccentBar() {
  return (
    <div
      className="h-[2.5px]"
      style={{
        background: `linear-gradient(90deg, ${CERULEAN} 60%, ${WINE} 100%)`,
      }}
    />
  );
}

function Chrome({ url }: { url: string }) {
  return (
    <div className="flex h-9 items-center gap-3 border-b border-black/[0.06] bg-[#F6F6F4] px-3.5">
      <div className="flex gap-[5px]">
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <div
            key={c}
            className="h-[9px] w-[9px] rounded-full"
            style={{ background: c }}
          />
        ))}
      </div>
      <div className="mx-auto flex h-5 max-w-[280px] flex-1 items-center justify-center rounded bg-[#EDEDEB] font-mono text-[11px] text-[#7A7F8C]">
        {url}
      </div>
    </div>
  );
}

function MiniGivraMark({ size = 10 }: { size?: number }) {
  return (
    <div className="flex flex-col gap-[1.5px]" style={{ width: size }}>
      <div
        className="rounded-[1px]"
        style={{ height: 2, background: INK, width: size }}
      />
      <div
        className="rounded-[1px]"
        style={{ height: 2, background: CERULEAN, width: size }}
      />
      <div
        className="rounded-[1px]"
        style={{ height: 1.5, background: WINE, width: size }}
      />
    </div>
  );
}

function WidgetFooter() {
  return (
    <div className="flex items-center justify-center gap-[5px] border-t border-black/[0.04] py-2 px-3">
      <MiniGivraMark />
      <span className="text-[10px] text-[#7A7F8C]">
        Secured by{" "}
        <strong className="font-medium text-[#0E1117]">Givra</strong>
      </span>
    </div>
  );
}

function PrivBadge() {
  return (
    <div className="flex items-center gap-1 rounded-[10px] bg-[#E8F7FD] px-[7px] py-[2px] text-[9px] font-medium text-[#1D8AAD]">
      <div className="h-[5px] w-[5px] rounded-full bg-[#3AAFD4] animate-[privPulse_1.8s_ease-in-out_infinite]" />
      Private
    </div>
  );
}

/* ── panels ────────────────────────────────────────────── */
function Panel1() {
  const field = (label: string, value: string) => (
    <div className="mb-2.5 flex items-center gap-2.5">
      <span className="w-[90px] shrink-0 text-[11px] text-[#7A7F8C]">
        {label}
      </span>
      <div className="flex h-7 flex-1 items-center rounded-[5px] border border-black/[0.06] bg-white px-2.5 text-[12px] text-[#0E1117]">
        {value}
      </div>
    </div>
  );

  return (
    <>
      <AccentBar />
      <Chrome url="app.givra.so/campaigns/new" />
      <div className="flex-1 p-5">
        {field("Campaign name", "Build 100 wells by 2026")}
        {field("Goal amount", "$50,000")}
        {field("End date", "Dec 31, 2026")}

        <div className="mb-2.5 flex items-center gap-2.5">
          <span className="w-[90px] shrink-0 text-[11px] text-[#7A7F8C]">
            Brand colour
          </span>
          <div className="flex h-7 flex-1 items-center gap-2 rounded-[5px] border border-black/[0.06] bg-white px-2.5">
            <div className="h-4 w-4 rounded-full bg-[#3AAFD4]" />
            <span className="text-[12px] text-[#0E1117]">#3AAFD4</span>
          </div>
        </div>

        <div className="mt-4 flex h-9 w-full cursor-pointer items-center justify-center rounded-lg bg-[#3AAFD4] text-[13px] font-medium text-[#0E1117] animate-[ctaPulse_2.4s_ease-in-out_infinite]">
          Create campaign →
        </div>
      </div>
      <WidgetFooter />
    </>
  );
}

function Panel2() {
  return (
    <>
      <AccentBar />
      <Chrome url="app.givra.so/campaigns/cmp_abc" />
      <div className="flex-1 p-5">
        {/* Code snippet */}
        <div className="relative mb-3.5 rounded-[7px] border border-black/[0.06] bg-[#F6F6F4] p-3 font-mono text-[11px] leading-[1.7] text-[#7A7F8C]">
          <span>&lt;iframe</span>
          <br />
          &nbsp;&nbsp;
          <span className="text-[#3AAFD4]">src</span>=
          <span className="text-[#7B1E3E]">
            "https://pay.givra.so/c/
            <span className="text-[#3AAFD4]">cmp_abc123</span>"
          </span>
          <br />
          &nbsp;&nbsp;<span className="text-[#3AAFD4]">primary</span>=
          <span className="text-[#7B1E3E]">"3AAFD4"</span>
          <br />
          &nbsp;&nbsp;<span className="text-[#3AAFD4]">logo</span>=
          <span className="text-[#7B1E3E]">"your-logo.png"</span>
          <br />
          <span>/&gt;</span>
          <div className="absolute right-2 top-2 rounded bg-[#3AAFD4] px-2 py-[2px] text-[10px] font-medium text-[#0E1117] animate-[copyFlash_3s_ease-in-out_infinite]">
            Copied
          </div>
        </div>

        {/* Mini browser preview */}
        <div className="overflow-hidden rounded-lg border border-black/[0.06]">
          <div className="flex h-7 items-center gap-2 border-b border-black/[0.06] bg-[#F6F6F4] px-3">
            <div className="flex gap-1">
              {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
                <div
                  key={c}
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: c }}
                />
              ))}
            </div>
            <span className="font-mono text-[10px] text-[#7A7F8C]">
              communitywaterfund.org/donate
            </span>
          </div>
          <div className="flex h-[100px]">
            <div className="flex flex-1 flex-col gap-1.5 p-3">
              <div className="mb-1 text-[11px] font-medium text-[#0E1117]">
                Community Water Fund
              </div>
              <div className="h-[7px] w-[80%] rounded-sm bg-[#E4E4E2]" />
              <div className="h-[5px] w-[55%] rounded-sm bg-[#EDEDEB]" />
              <div className="h-[5px] w-[40%] rounded-sm bg-[#EDEDEB]" />
            </div>
            <div className="flex w-[100px] flex-col border-l border-black/[0.06] bg-white">
              <div
                className="h-[2px]"
                style={{
                  background: `linear-gradient(90deg, ${CERULEAN}, ${WINE})`,
                }}
              />
              <div className="flex-1 p-2">
                <div className="mb-1.5 h-[3px] overflow-hidden rounded-sm bg-[#EDEDEB]">
                  <div className="h-full w-[47%] rounded-sm bg-[#3AAFD4]" />
                </div>
                <div className="mb-1.5 text-center text-[14px] font-medium text-[#0E1117]">
                  $50
                </div>
                <div className="flex h-5 items-center justify-center rounded bg-[#3AAFD4] text-[9px] font-medium text-[#0E1117]">
                  Donate $50
                </div>
              </div>
              <div className="flex items-center justify-center gap-[3px] border-t border-black/[0.04] py-1 px-2">
                <MiniGivraMark size={8} />
                <span className="text-[8px] text-[#7A7F8C]">Givra</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function Panel3() {
  const contribs = [
    {
      initials: "JA",
      bg: "#E8F7FD",
      fg: "#1D8AAD",
      name: "Jane A.",
      time: "2 min ago",
      amount: "$100",
    },
    {
      initials: "—",
      bg: "#F2D0DB",
      fg: WINE,
      name: "Anonymous",
      time: "11 min ago",
      amount: "$250",
    },
    {
      initials: "SR",
      bg: "#E8F7FD",
      fg: "#1D8AAD",
      name: "Samuel R.",
      time: "34 min ago",
      amount: "$50",
    },
  ];

  return (
    <>
      <AccentBar />
      <Chrome url="app.givra.so/campaigns/cmp_abc/donations" />
      <div className="flex-1 p-5">
        {contribs.map((c, i) => (
          <div
            key={i}
            className="flex items-center justify-between py-[9px] animate-[rowSlide_0.4s_ease_both]"
            style={{
              borderBottom:
                i < contribs.length - 1
                  ? "0.5px solid #E4E4E2"
                  : "none",
              animationDelay: `${i * 0.12}s`,
            }}
          >
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-medium"
                style={{ background: c.bg, color: c.fg }}
              >
                {c.initials}
              </div>
              <div>
                <div className="text-[12px] font-medium text-[#0E1117]">
                  {c.name}
                </div>
                <div className="text-[10px] text-[#7A7F8C]">{c.time}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-medium text-[#0E1117]">
                {c.amount}
              </span>
              <PrivBadge />
            </div>
          </div>
        ))}

        <div className="mt-3.5 flex items-center justify-between border-t border-[#D8D5CE] pt-3">
          <span className="text-[12px] font-medium text-[#7A7F8C]">
            Total raised today
          </span>
          <span className="text-[18px] font-medium tracking-tight text-[#0E1117]">
            $23,450
          </span>
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-[7px] bg-[#F6F6F4] px-3 py-2">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M8 1.5L2.5 4v4c0 3 2.5 5.5 5.5 6 3-.5 5.5-3 5.5-6V4L8 1.5z"
              stroke={CERULEAN}
              strokeWidth="1.2"
              fill="none"
            />
            <path
              d="M5.5 8l2 2 3-3"
              stroke={CERULEAN}
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-[11px] text-[#7A7F8C]">
            Donor identities are{" "}
            <strong className="font-medium text-[#1D8AAD]">
              never visible on the public ledger
            </strong>
          </span>
        </div>
      </div>
    </>
  );
}

/* ── main ──────────────────────────────────────────────── */
const PANELS = [Panel1, Panel2, Panel3];

export default function HowItWorks() {
  const [active, setActive] = useState(0);
  const ActivePanel = PANELS[active];

  return (
    <>
      <style>{`
        @keyframes ctaPulse {
          0%,100% { box-shadow: 0 0 0 0 rgba(58,175,212,0); }
          50%      { box-shadow: 0 0 0 5px rgba(58,175,212,0.18); }
        }
        @keyframes copyFlash {
          0%,80%,100% { opacity:1; }
          90%         { opacity:0.4; }
        }
        @keyframes rowSlide {
          from { opacity:0; transform:translateX(-8px); }
          to   { opacity:1; transform:translateX(0); }
        }
        @keyframes privPulse {
          0%,100% { opacity:1; transform:scale(1); }
          50%     { opacity:0.5; transform:scale(0.7); }
        }
      `}</style>

      <section className="bg-[#FAFAFA] py-20 md:py-28">
        <div className="mx-auto max-w-[1100px] px-6 lg:px-10">
          {/* Section header */}
          <div className="mb-14 max-w-xl">
            <h2 className="text-[clamp(1.8rem,3.5vw,2.5rem)] font-semibold tracking-tight text-[#0E1117] leading-[1.15]">
              From signup to live embed in&nbsp;under 10&nbsp;minutes
            </h2>
            <p className="mt-4 text-[16px] text-[#0E1117]/45 leading-relaxed">
              No developer, no onboarding call. Three steps, ten minutes, you're live.
            </p>
          </div>

          <div className="grid items-start gap-12 md:grid-cols-2 md:gap-16">
            {/* Left — steps */}
            <div className="pt-2">
              {steps.map((s, i) => (
                <div
                  key={i}
                  onClick={() => setActive(i)}
                  className="mb-8 flex cursor-pointer gap-4 transition-opacity duration-200"
                  style={{ opacity: active === i ? 1 : 0.38 }}
                >
                  <div className="flex shrink-0 flex-col items-center">
                    <div
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-medium transition-all duration-200"
                      style={{
                        border: `1.5px solid ${active === i ? CERULEAN : "#E4E4E2"}`,
                        background: active === i ? CERULEAN : "#fff",
                        color: active === i ? INK : "#7A7F8C",
                      }}
                    >
                      {i + 1}
                    </div>
                    {i < steps.length - 1 && (
                      <div className="mt-1.5 min-h-[32px] w-px flex-1 bg-[#E4E4E2]" />
                    )}
                  </div>

                  <div className="pt-[5px]">
                    <div className="mb-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#3AAFD4]">
                      {s.tag}
                    </div>
                    <div className="mb-2 text-[17px] font-medium tracking-tight text-[#0E1117]">
                      {s.title}
                    </div>
                    <div className="text-[14px] leading-relaxed text-[#7A7F8C]">
                      {s.body}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Right — sticky panel */}
            <div className="sticky top-24">
              <div className="flex min-h-[360px] flex-col overflow-hidden rounded-[14px] border border-black/[0.06] bg-[#F6F6F4] shadow-[0_8px_32px_rgba(14,17,23,0.07)]">
                <ActivePanel />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
