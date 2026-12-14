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
        background: "linear-gradient(135deg, #11110f 0%, #211b17 100%)",
        color: "#f4efe7",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div
          style={{
            width: 72,
            height: 2,
            background: "#9c8061",
          }}
        />
        <div
          style={{
            color: "#c8a878",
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
            color: "#f4efe7",
            fontFamily: "Georgia, serif",
            fontSize: 82,
            letterSpacing: -2,
          }}
        >
          Beauty, considered.
        </div>
        <div
          style={{
            color: "#c8a878",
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
          borderTop: "1px solid rgba(244,239,231,.28)",
          paddingTop: 22,
          color: "rgba(244,239,231,.66)",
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
