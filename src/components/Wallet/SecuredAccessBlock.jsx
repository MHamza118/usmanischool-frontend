import React, { useState, useRef } from "react";
import { createPortal } from "react-dom";

export default function SecuredAccessBlock({
  walletAccessVerified,
  transferLocked = false,
  onAccessCodeVerified,
  onManageFunds,
  headingScale = 1,
}) {
  const [accessDigits, setAccessDigits] = useState(["", "", "", "", ""]);
  const [accessError, setAccessError] = useState("");
  const [accessTip, setAccessTip] = useState(null);
  const accessInputRefs = useRef([]);

  const handleAccessDigitChange = (idx, val) => {
    if (transferLocked) return;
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
    if (transferLocked) return;
    if (e.key === "Backspace" && !accessDigits[idx] && idx > 0) {
      accessInputRefs.current[idx - 1]?.focus();
    }
  };

  const handleAccessSubmit = () => {
    if (transferLocked) return;
    const code = accessDigits.join("");
    if (code === "12345") {
      setAccessError("");
      if (onAccessCodeVerified) onAccessCodeVerified();
    } else {
      setAccessError("Incorrect access code");
    }
  };

  const showAccessTip = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setAccessTip({
      top: rect.bottom + 8,
      left: rect.left + rect.width / 2,
    });
  };

  const s = headingScale;
  const showVerified = walletAccessVerified && !transferLocked;
  const titleColor = transferLocked
    ? "#ffffff"
    : showVerified
      ? "#63cc27"
      : accessError
        ? "#ff0000"
        : "#ffffff";
  const titleText = transferLocked
    ? "ACCESS CODE"
    : showVerified
      ? "ACCESS VERIFIED"
      : accessError
        ? "ACCESS DENIED"
        : "ACCESS CODE";

  return (
    <div className="secured-content">
      <div
        className={`wallet-access-shell${transferLocked ? " is-locked" : ""}`}
        onClick={() => {
          if (showVerified && onManageFunds) onManageFunds();
        }}
        onMouseEnter={showAccessTip}
        onMouseLeave={() => setAccessTip(null)}
        style={{
          height: `${80 * s}px`,
          width: `${248 * s}px`,
          maxWidth: "100%",
          cursor: showVerified ? "pointer" : "default",
        }}
      >
        <div
          className="wallet-access-fields"
          onClick={(e) => e.stopPropagation()}
        >
          <div
            style={{
              color: titleColor,
              fontSize: `${Math.max(7, 10 * s)}px`,
              fontWeight: "700",
              letterSpacing: "0.04em",
            }}
          >
            {titleText}
          </div>
          <div
            className="wallet-access-boxes"
            style={{ display: "flex", gap: `${4 * s}px`, position: "relative" }}
          >
            {[0, 1, 2, 3, 4].map((i) => (
              <input
                key={i}
                ref={(el) => {
                  accessInputRefs.current[i] = el;
                }}
                value={transferLocked ? "" : accessDigits[i] || ""}
                onChange={(e) => handleAccessDigitChange(i, e.target.value)}
                onKeyDown={(e) => handleAccessDigitKeyDown(i, e)}
                maxLength={1}
                inputMode="numeric"
                disabled={showVerified || transferLocked}
                style={{
                  width: `${22 * s}px`,
                  height: `${18 * s}px`,
                  textAlign: "center",
                  fontSize: `${Math.max(10, 13 * s)}px`,
                  fontWeight: "bold",
                  border: `1px solid ${
                    accessError && !transferLocked ? "#ff0000" : "#dbeafe"
                  }`,
                  borderRadius: "3px",
                  backgroundColor: "#ffffff",
                  color: "#000000",
                  padding: 0,
                  outline: "none",
                }}
              />
            ))}
            {transferLocked && (
              <div className="wallet-transfer-locked-arrow" aria-hidden="true">
                <svg viewBox="0 0 120 16" width="100%" height="14" preserveAspectRatio="none">
                  <path
                    d="M8 8 H112"
                    stroke="#e10600"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M8 8 L16 3 M8 8 L16 13"
                    stroke="#e10600"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d="M112 8 L104 3 M112 8 L104 13"
                    stroke="#e10600"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </div>
            )}
          </div>
          {transferLocked ? (
            <div
              className="wallet-transfer-locked-label"
              style={{
                color: "#ffffff",
                fontSize: `${Math.max(5, 8 * s)}px`,
                fontWeight: "700",
                letterSpacing: "0.02em",
                lineHeight: 1.2,
              }}
            >
              Transfer Complete & Locked
            </div>
          ) : showVerified ? (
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
      {accessTip &&
        createPortal(
          <div
            className="wallet-heading-tooltip"
            role="tooltip"
            style={{ top: accessTip.top, left: accessTip.left }}
          >
            <div className="wallet-heading-tooltip-title">
              WALLET ACCESS VERIFICATION
            </div>
            <div className="wallet-heading-tooltip-body">
              Verifies a brand representative before a wallet transfer
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
