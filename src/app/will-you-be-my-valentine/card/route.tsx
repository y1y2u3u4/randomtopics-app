import { ImageResponse } from "next/og";
export function GET(request: Request) {
  const privateCard = new URL(request.url).searchParams.has("sealed");
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(125deg,#690f33,#ed4160)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: 1040,
            height: 490,
            borderRadius: 40,
            background: "#fff6ee",
            color: "#911739",
            fontSize: 60,
          }}
        >
          <svg width="218" height="160" viewBox="0 0 218 160">
            <rect x="4" y="4" width="210" height="132" rx="12" fill="#ffb2bc" />
            <path
              d="M6 12 L109 86 L212 12"
              fill="#ffd8cf"
              stroke="#c13154"
              strokeWidth="5"
            />
            <path
              d="M109 111 C30 56 97 35 109 65 C121 35 188 56 109 111"
              fill="#bb1345"
            />
          </svg>
          <div>
            {privateCard
              ? "Someone has a question for you"
              : "Will you be my Valentine?"}
          </div>
          {!privateCard && (
            <div style={{ fontSize: 38, marginTop: 28 }}>
              Make a link · Send a little love
            </div>
          )}
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
