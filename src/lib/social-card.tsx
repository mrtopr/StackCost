import { ImageResponse } from "next/og";

export const SOCIAL_CARD_ALT =
  "StackCost — Live AI, Cloud GPU, Domain & SaaS Cost Intelligence";
export const SOCIAL_CARD_SIZE = { width: 1200, height: 630 };

export function renderSocialCard() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#f7f3eb",
          color: "#181715",
          padding: "64px",
          border: "12px solid #e2d9c8",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              backgroundColor: "#14532d",
              color: "#fffdf8",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
              fontWeight: 800,
            }}
          >
            $
          </div>
          <div style={{ fontSize: "34px", fontWeight: 800, letterSpacing: "-0.02em" }}>
            StackCost
          </div>
          <div
            style={{
              marginLeft: "12px",
              padding: "6px 14px",
              borderRadius: "999px",
              backgroundColor: "#e6f2ea",
              color: "#14532d",
              fontSize: "18px",
              fontWeight: 700,
            }}
          >
            LIVE PRICING INDEX
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "60px",
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
            }}
          >
            AI Model, Cloud GPU, Domain &amp; SaaS Cost Intelligence
          </div>
          <div style={{ fontSize: "26px", color: "#4a463f", lineHeight: 1.4 }}>
            Compare per-1M-token API pricing, H100/A100 hourly GPU rates, 5-year domain
            renewals, and API vs. self-hosted ROI calculators.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #e2d9c8",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#14532d",
            fontWeight: 700,
          }}
        >
          <span>stackcost.io</span>
          <span>Auto-Synced · Transparent · Developer-First</span>
        </div>
      </div>
    ),
    { ...SOCIAL_CARD_SIZE }
  );
}
