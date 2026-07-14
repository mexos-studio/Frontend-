"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled error:", error);
  }, [error]);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 24px",
        backgroundColor: "#FFF8F3",
        fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
      }}
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: "50%",
          backgroundColor: "rgba(239,68,68,0.1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 24,
          fontSize: 28,
        }}
      >
        !
      </div>
      <h1
        style={{
          fontSize: 24,
          fontWeight: 700,
          color: "#1F2937",
          margin: "0 0 8px",
        }}
      >
        Something went wrong
      </h1>
      <p
        style={{
          fontSize: 14,
          color: "#6B7280",
          margin: "0 0 28px",
          textAlign: "center",
          maxWidth: 400,
        }}
      >
        An unexpected error occurred. Please try again.
      </p>
      <button
        onClick={reset}
        style={{
          padding: "14px 28px",
          backgroundColor: "#E9987A",
          color: "#fff",
          fontSize: 14,
          fontWeight: 600,
          borderRadius: 14,
          border: "none",
          cursor: "pointer",
          boxShadow: "0 6px 20px rgba(233,152,122,0.3)",
        }}
      >
        Try Again
      </button>
    </div>
  );
}
