"use client";

// Last-resort error screen if the root layout itself fails. It replaces the whole
// document, so it uses inline styles instead of the app stylesheet.
export default function GlobalError({ reset }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#fdf7ee",
          color: "#2c1b12",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
          padding: "24px",
        }}
      >
        <main>
          <h1 style={{ fontSize: "28px", marginBottom: "8px" }}>Chai &amp; Grill is having a moment</h1>
          <p style={{ color: "#6f4a31" }}>Something went wrong while loading the site. Please try again.</p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              marginTop: "20px",
              padding: "12px 24px",
              borderRadius: "999px",
              border: "none",
              background: "#c84b0f",
              color: "#fff",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
