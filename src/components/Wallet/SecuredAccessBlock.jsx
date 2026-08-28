import React, { useState, useRef } from "react";

export default function SecuredAccessBlock({
  walletAccessVerified,
  onAccessCodeVerified,
  onManageFunds,
  headingScale = 1,
}) {
  const [accessDigits, setAccessDigits] = useState(["", "", "", "", ""]);
  const [accessError, setAccessError] = useState("");
  const accessInputRefs = useRef([]);

  const handleAccessDigitChange = (idx, val) => {
    const digit = val.replace(/\D/g, "").slice(-1);
    setAccessDigits((prev) => {
      const next = [...prev];
      next[idx] = digit;
      return next;
    });
    if (digit && idx < 4) accessInputRefs.current[idx + 1]?.focus();
    if (accessError) setAccessError("");
  };

  const handleAccessDigitKeyDown = (idx, e) => {
    if (e.key === "Backspace" && !accessDigits[idx] && idx > 0) {
      accessInputRefs.current[idx - 1]?.focus();
    }
  };

  const handleAccessSubmit = () => {
    const code = accessDigits.join("");
    if (code === "12345") {
      setAccessError("");
      if (onAccessCodeVerified) onAccessCodeVerified();
    } else {
      setAccessError("Incorrect access code");
    }
  };

  return (
    <div className="secured-content">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          backgroundColor: "#0a192f",
          width: "fit-content",
          maxWidth: "100%",
          fontFamily: "sans-serif",
          overflow: "hidden",
          borderRadius: "6px",
          padding: `${Math.max(4, 6 * headingScale)}px ${Math.max(6, 10 * headingScale)}px`,
          gap: `${10 * headingScale}px`,
        }}
      >
        <img
          src={walletAccessVerified ? "/managefunds1.png" : "/managefunds.png"}
          alt="Wallet with Red Padlock"
          onClick={() => {
            if (walletAccessVerified && onManageFunds) onManageFunds();
          }}
          style={{
            height: `${36 * headingScale}px`,
            width: "auto",
            minWidth: 0,
            objectFit: "contain",
            display: "block",
            flexShrink: 0,
            cursor: walletAccessVerified ? "pointer" : "default",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            gap: `${4 * headingScale}px`,
          }}
        >
          <div
            style={{
              color: walletAccessVerified ? "#63cc27" : "#ffffff",
              fontSize: `${Math.max(6, 9 * headingScale)}px`,
              fontWeight: "700",
              letterSpacing: "0.04em",
            }}
          >
            {walletAccessVerified ? "ACCESS VERIFIED" : "ACCESS CODE"}
          </div>
          <div style={{ display: "flex", gap: `${4 * headingScale}px` }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <input
                key={i}
                ref={(el) => {
                  accessInputRefs.current[i] = el;
                }}
                value={accessDigits[i] || ""}
                onChange={(e) => handleAccessDigitChange(i, e.target.value)}
                onKeyDown={(e) => handleAccessDigitKeyDown(i, e)}
                maxLength={1}
                inputMode="numeric"
                disabled={walletAccessVerified}
                style={{
                  width: `${22 * headingScale}px`,
                  height: `${26 * headingScale}px`,
                  textAlign: "center",
                  fontSize: `${Math.max(10, 14 * headingScale)}px`,
                  fontWeight: "bold",
                  border: `1px solid ${accessError ? "#ff0000" : "#3a4a5a"}`,
                  borderRadius: "4px",
                  backgroundColor: "#ffffff",
                  color: "#000000",
                  padding: 0,
                  outline: "none",
                }}
              />
            ))}
          </div>
          {walletAccessVerified ? (
            <div
              onClick={() => {
                if (onManageFunds) onManageFunds();
              }}
              style={{
                color: "#63cc27",
                fontSize: `${Math.max(5, 8 * headingScale)}px`,
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              ADD FUNDS
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAccessSubmit}
              style={{
                backgroundColor: "#0284c7",
                color: "#ffffff",
                border: "none",
                borderRadius: "4px",
                padding: `${3 * headingScale}px ${10 * headingScale}px`,
                fontSize: `${Math.max(6, 9 * headingScale)}px`,
                fontWeight: "700",
                cursor: "pointer",
                letterSpacing: "0.04em",
              }}
            >
              SUBMIT
            </button>
          )}
          {accessError && !walletAccessVerified && (
            <div
              style={{
                color: "#ff0000",
                fontSize: `${Math.max(5, 8 * headingScale)}px`,
                fontWeight: "600",
              }}
            >
              {accessError}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
