import { ImageResponse } from "next/og";

const size = { width: 1200, height: 630 };

export async function GET() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 84px",
        background: "linear-gradient(135deg, #171514 0%, #30241e 100%)",
        color: "#f5f0e8",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div
          style={{
            width: 72,
            height: 2,
            background: "#c5a36d",
          }}
        />
        <div
          style={{
            color: "#d8c29e",
            fontSize: 20,
            letterSpacing: 7,
          }}
        >
          VELVET SALON AND SPA
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div
          style={{
            color: "#f5f0e8",
            fontFamily: "Georgia, serif",
            fontSize: 82,
            letterSpacing: -2,
          }}
        >
          Beauty, considered.
        </div>
        <div
          style={{
            color: "#d8c29e",
            fontSize: 20,
            letterSpacing: 5,
          }}
        >
          SEAWOODS · NAVI MUMBAI
        </div>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          borderTop: "1px solid rgba(245,240,232,.28)",
          paddingTop: 22,
          color: "rgba(245,240,232,.66)",
          fontSize: 15,
          letterSpacing: 3,
        }}
      >
        <span>HAIR · BEAUTY · GROOMING</span>
        <span>ILLUSTRATIVE SALON CONCEPT</span>
      </div>
    </div>,
    size,
  );
}
