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

  const s = headingScale;

  return (
    <div className="secured-content">
      <div
        className="wallet-access-shell"
        onClick={() => {
          if (walletAccessVerified && onManageFunds) onManageFunds();
        }}
        style={{
          height: `${80 * s}px`,
          width: `${248 * s}px`,
          maxWidth: "100%",
          cursor: walletAccessVerified ? "pointer" : "default",
        }}
      >
        <div
          className="wallet-access-fields"
          onClick={(e) => e.stopPropagation()}
        >
          <div
            style={{
              color: walletAccessVerified
                ? "#63cc27"
                : accessError
                  ? "#ff0000"
                  : "#ffffff",
              fontSize: `${Math.max(7, 10 * s)}px`,
              fontWeight: "700",
              letterSpacing: "0.04em",
            }}
          >
            {walletAccessVerified
              ? "ACCESS VERIFIED"
              : accessError
                ? "ACCESS DENIED"
                : "ACCESS CODE"}
          </div>
          <div style={{ display: "flex", gap: `${4 * s}px` }}>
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
                  width: `${22 * s}px`,
                  height: `${18 * s}px`,
                  textAlign: "center",
                  fontSize: `${Math.max(10, 13 * s)}px`,
                  fontWeight: "bold",
                  border: `1px solid ${accessError ? "#ff0000" : "#dbeafe"}`,
                  borderRadius: "3px",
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
                fontSize: `${Math.max(5, 8 * s)}px`,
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
                padding: `${3 * s}px ${12 * s}px`,
                fontSize: `${Math.max(8, 9 * s)}px`,
                lineHeight: 1.2,
                fontWeight: "700",
                cursor: "pointer",
                letterSpacing: "0.04em",
              }}
            >
              SUBMIT
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
