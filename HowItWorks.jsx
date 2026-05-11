import { useState } from "react";

const CERULEAN = "#3AAFD4";
const WINE     = "#7B1E3E";
const INK      = "#0E1117";

// ── tiny primitives ──────────────────────────────────────
function AccentBar() {
  return (
    <div style={{
      height: 2.5,
      background: `linear-gradient(90deg, ${CERULEAN} 60%, ${WINE} 100%)`
    }} />
  );
}

function Chrome({ url }) {
  return (
    <div style={{
      height: 36, display: "flex", alignItems: "center",
      padding: "0 14px", gap: 12,
      borderBottom: "0.5px solid #E4E4E2",
      background: "#F6F6F4",
    }}>
      <div style={{ display: "flex", gap: 5 }}>
        {["#FF5F57","#FEBC2E","#28C840"].map(c => (
          <div key={c} style={{ width: 9, height: 9, borderRadius: "50%", background: c }} />
        ))}
      </div>
      <div style={{
        flex: 1, maxWidth: 280, margin: "0 auto", height: 20,
        background: "#EDEDEB", borderRadius: 4,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "monospace", fontSize: 11, color: "#7A7F8C",
      }}>
        {url}
      </div>
    </div>
  );
}

function GivraMark({ size = 10 }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 1.5, width: size }}>
      <div style={{ height: 2, background: INK,      borderRadius: 1, width: size }} />
      <div style={{ height: 2, background: CERULEAN, borderRadius: 1, width: size }} />
      <div style={{ height: 1.5, background: WINE,   borderRadius: 1, width: size }} />
    </div>
  );
}

function WidgetFooter() {
  return (
    <div style={{
      padding: "8px 12px", borderTop: "0.5px solid #F0F0EE",
      display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
    }}>
      <GivraMark />
      <span style={{ fontSize: 10, color: "#7A7F8C" }}>
        Secured by <strong style={{ color: INK, fontWeight: 500 }}>Givra</strong>
      </span>
    </div>
  );
}

function PrivBadge() {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 4,
      fontSize: 9, fontWeight: 500,
      padding: "2px 7px", borderRadius: 10,
      background: "#E8F7FD", color: "#1D8AAD",
    }}>
      <div style={{
        width: 5, height: 5, borderRadius: "50%", background: CERULEAN,
        animation: "privPulse 1.8s ease-in-out infinite",
      }} />
      Private
    </div>
  );
}

// ── panels ───────────────────────────────────────────────
function Panel1() {
  const field = (label, value) => (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
      <span style={{ fontSize: 11, color: "#7A7F8C", width: 90, flexShrink: 0 }}>{label}</span>
      <div style={{
        flex: 1, height: 28, border: "0.5px solid #E4E4E2", borderRadius: 5,
        background: "#fff", padding: "0 10px",
        display: "flex", alignItems: "center", fontSize: 12, color: INK,
      }}>
        {value}
      </div>
    </div>
  );

  return (
    <>
      <AccentBar />
      <Chrome url="app.givra.so/campaigns/new" />
      <div style={{ padding: 20, flex: 1 }}>
        {field("Campaign name", "Build 100 wells by 2026")}
        {field("Goal amount",   "$50,000")}
        {field("End date",      "Dec 31, 2026")}

        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <span style={{ fontSize: 11, color: "#7A7F8C", width: 90, flexShrink: 0 }}>Brand colour</span>
          <div style={{
            flex: 1, height: 28, border: "0.5px solid #E4E4E2", borderRadius: 5,
            background: "#fff", padding: "0 10px",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            <div style={{ width: 16, height: 16, borderRadius: "50%", background: CERULEAN }} />
            <span style={{ fontSize: 12, color: INK }}>#3AAFD4</span>
          </div>
        </div>

        <div style={{
          width: "100%", height: 36, marginTop: 16,
          background: CERULEAN, borderRadius: 8,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 13, fontWeight: 500, color: INK,
          cursor: "pointer",
          animation: "ctaPulse 2.4s ease-in-out infinite",
        }}>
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
      <div style={{ padding: 20, flex: 1 }}>

        <div style={{
          background: "#F6F6F4", borderRadius: 7, padding: "12px 14px",
          fontFamily: "monospace", fontSize: 11, color: "#7A7F8C",
          marginBottom: 14, border: "0.5px solid #E4E4E2",
          lineHeight: 1.7, position: "relative",
        }}>
          <span style={{ color: "#7A7F8C" }}>&lt;iframe</span><br />
          &nbsp;&nbsp;<span style={{ color: CERULEAN }}>src</span>=<span style={{ color: WINE }}>"https://pay.givra.so/c/<span style={{ color: CERULEAN }}>cmp_abc123</span>"</span><br />
          &nbsp;&nbsp;<span style={{ color: CERULEAN }}>primary</span>=<span style={{ color: WINE }}>"3AAFD4"</span><br />
          &nbsp;&nbsp;<span style={{ color: CERULEAN }}>logo</span>=<span style={{ color: WINE }}>"your-logo.png"</span><br />
          <span style={{ color: "#7A7F8C" }}>/&gt;</span>
          <div style={{
            position: "absolute", top: 8, right: 8,
            background: CERULEAN, color: INK,
            fontSize: 10, fontWeight: 500,
            padding: "2px 8px", borderRadius: 4,
            animation: "copyFlash 3s ease-in-out infinite",
          }}>
            Copied
          </div>
        </div>

        {/* mini browser preview */}
        <div style={{ border: "0.5px solid #E4E4E2", borderRadius: 8, overflow: "hidden" }}>
          <div style={{
            height: 28, background: "#F6F6F4",
            borderBottom: "0.5px solid #E4E4E2",
            display: "flex", alignItems: "center",
            padding: "0 12px", gap: 8,
          }}>
            <div style={{ display: "flex", gap: 4 }}>
              {["#FF5F57","#FEBC2E","#28C840"].map(c => (
                <div key={c} style={{ width: 6, height: 6, borderRadius: "50%", background: c }} />
              ))}
            </div>
            <span style={{ fontFamily: "monospace", fontSize: 10, color: "#7A7F8C" }}>
              communitywaterfund.org/donate
            </span>
          </div>
          <div style={{ display: "flex", height: 100 }}>
            <div style={{ flex: 1, padding: 12, display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ fontSize: 11, fontWeight: 500, color: INK, marginBottom: 4 }}>
                Community Water Fund
              </div>
              <div style={{ height: 7, background: "#E4E4E2", borderRadius: 2, width: "80%" }} />
              <div style={{ height: 5, background: "#EDEDEB", borderRadius: 2, width: "55%" }} />
              <div style={{ height: 5, background: "#EDEDEB", borderRadius: 2, width: "40%" }} />
            </div>
            <div style={{
              width: 100, borderLeft: "0.5px solid #E4E4E2",
              background: "#fff", display: "flex", flexDirection: "column",
            }}>
              <div style={{ height: 2, background: `linear-gradient(90deg, ${CERULEAN}, ${WINE})` }} />
              <div style={{ padding: 8, flex: 1 }}>
                <div style={{ height: 3, background: "#EDEDEB", borderRadius: 2, marginBottom: 6, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: "47%", background: CERULEAN, borderRadius: 2 }} />
                </div>
                <div style={{ fontSize: 14, fontWeight: 500, color: INK, textAlign: "center", marginBottom: 6 }}>
                  $50
                </div>
                <div style={{
                  background: CERULEAN, borderRadius: 4, height: 20,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 9, fontWeight: 500, color: INK,
                }}>
                  Donate $50
                </div>
              </div>
              <div style={{
                padding: "4px 8px", borderTop: "0.5px solid #F0F0EE",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 3,
              }}>
                <GivraMark size={8} />
                <span style={{ fontSize: 8, color: "#7A7F8C" }}>Givra</span>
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
    { initials: "JA", bg: "#E8F7FD", fg: "#1D8AAD", name: "Jane A.",   time: "2 min ago",  amount: "$100" },
    { initials: "—",  bg: "#F2D0DB", fg: WINE,      name: "Anonymous", time: "11 min ago", amount: "$250" },
    { initials: "SR", bg: "#E8F7FD", fg: "#1D8AAD", name: "Samuel R.", time: "34 min ago", amount: "$50"  },
  ];

  return (
    <>
      <AccentBar />
      <Chrome url="app.givra.so/campaigns/cmp_abc/donations" />
      <div style={{ padding: 20, flex: 1 }}>

        {contribs.map((c, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "9px 0",
            borderBottom: i < contribs.length - 1 ? "0.5px solid #E4E4E2" : "none",
            animation: `rowSlide 0.4s ease ${i * 0.12}s both`,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 28, height: 28, borderRadius: "50%",
                background: c.bg, color: c.fg,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 10, fontWeight: 500,
              }}>
                {c.initials}
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 500, color: INK }}>{c.name}</div>
                <div style={{ fontSize: 10, color: "#7A7F8C" }}>{c.time}</div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: INK }}>{c.amount}</span>
              <PrivBadge />
            </div>
          </div>
        ))}

        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          marginTop: 14, paddingTop: 12, borderTop: "0.5px solid #D8D5CE",
        }}>
          <span style={{ fontSize: 12, fontWeight: 500, color: "#7A7F8C" }}>Total raised today</span>
          <span style={{ fontSize: 18, fontWeight: 500, color: INK, letterSpacing: -0.3 }}>$23,450</span>
        </div>

        <div style={{
          display: "flex", alignItems: "center", gap: 8, marginTop: 12,
          padding: "8px 12px", background: "#F6F6F4", borderRadius: 7,
        }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 1.5L2.5 4v4c0 3 2.5 5.5 5.5 6 3-.5 5.5-3 5.5-6V4L8 1.5z"
                  stroke={CERULEAN} strokeWidth="1.2" fill="none"/>
            <path d="M5.5 8l2 2 3-3" stroke={CERULEAN} strokeWidth="1.2"
                  strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span style={{ fontSize: 11, color: "#7A7F8C" }}>
            Donor identities are{" "}
            <strong style={{ color: "#1D8AAD", fontWeight: 500 }}>
              never visible on the public ledger
            </strong>
          </span>
        </div>
      </div>
    </>
  );
}

// ── main component ────────────────────────────────────────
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

      <section style={{ maxWidth: 1100, margin: "0 auto", padding: "80px 24px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, alignItems: "start" }}>

          {/* Left — steps */}
          <div style={{ paddingTop: 8 }}>
            {steps.map((s, i) => (
              <div
                key={i}
                onClick={() => setActive(i)}
                style={{ display: "flex", gap: 16, marginBottom: 40, cursor: "pointer",
                         opacity: active === i ? 1 : 0.38, transition: "opacity 220ms ease" }}
              >
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: "50%",
                    border: `1.5px solid ${active === i ? CERULEAN : "#E4E4E2"}`,
                    background: active === i ? CERULEAN : "#fff",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 13, fontWeight: 500,
                    color: active === i ? INK : "#7A7F8C",
                    transition: "all 220ms ease",
                  }}>
                    {i + 1}
                  </div>
                  {i < steps.length - 1 && (
                    <div style={{ width: 1, flex: 1, minHeight: 32, background: "#E4E4E2", marginTop: 6 }} />
                  )}
                </div>

                <div style={{ paddingTop: 5 }}>
                  <div style={{
                    fontSize: 11, fontWeight: 500, letterSpacing: "0.08em",
                    textTransform: "uppercase", color: CERULEAN, marginBottom: 6,
                  }}>
                    {s.tag}
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 500, color: INK,
                                marginBottom: 8, letterSpacing: -0.2 }}>
                    {s.title}
                  </div>
                  <div style={{ fontSize: 14, color: "#7A7F8C", lineHeight: 1.65 }}>
                    {s.body}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right — sticky panel */}
          <div style={{ position: "sticky", top: 24 }}>
            <div style={{
              borderRadius: 14, overflow: "hidden",
              border: "0.5px solid #E4E4E2",
              background: "#F6F6F4",
              minHeight: 360,
              display: "flex", flexDirection: "column",
              boxShadow: "0 8px 32px rgba(14,17,23,0.07)",
            }}>
              <ActivePanel />
            </div>
          </div>

        </div>
      </section>
    </>
  );
}
