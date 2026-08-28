import React, { useEffect, useState, useRef } from "react";
import { Eye } from "lucide-react";
import "../../pages/WalletActivity.css";

export const RATE_MIN = 0.05;
export const RATE_MAX = 10;
export const RATE_DEFAULT = 5;

// Strings are clamped live to [RATE_MIN, RATE_MAX] so out-of-range values can
// never be displayed or persisted (empty/zero-prefix strings are allowed while typing).
export const clampRateString = (raw) => {
  const s = String(raw ?? "")
    .replace(/[^\d.]/g, "")
    .trim();
  if (s === "") return "";
  const n = Number(s);
  if (Number.isNaN(n)) return s;
  if (n > RATE_MAX) return String(RATE_MAX);
  const stillTypingLow =
    s.endsWith(".") || /^0+\.?0*$/.test(s) || /^\.0*$/.test(s);
  if (n < RATE_MIN && !stillTypingLow) return String(RATE_MIN);
  return s;
};

export const PUBLISHERS = [
  "Tubi",
  "Roku Channel",
  "Samsung TV +",
  "LG Channel",
  "Netflix",
  "Disney +",
];

export const getPublisherRowData = (
  pubName,
  tubiStats,
  editableRates,
  editableCpcv,
) => {
  const isTubi = pubName.trim().toLowerCase() === "tubi";
  const isRoku = pubName.toLowerCase().includes("roku");
  const verified = isTubi ? tubiStats?.verified || 0 : 0;
  const appliedCpcv = (() => {
    const raw = editableCpcv?.[pubName];
    if (raw === undefined || raw === null || String(raw).trim() === "") return 5;
    const n = Number(raw);
    return Number.isNaN(n) ? 5 : Math.max(RATE_MIN, Math.min(RATE_MAX, n));
  })();
  const conversionRate = (() => {
    const raw = editableRates?.[pubName];
    if (raw === undefined || raw === null || String(raw).trim() === "")
      return RATE_DEFAULT;
    const n = Number(raw);
    return Number.isNaN(n)
      ? RATE_DEFAULT
      : Math.max(RATE_MIN, Math.min(RATE_MAX, n));
  })();
  const pauseCell = isTubi
    ? Math.round(verified / (conversionRate / 100)).toLocaleString()
    : "";
  return { isTubi, isRoku, verified, appliedCpcv, conversionRate, pauseCell };
};

const PublisherIcon = ({ name }) => {
  const [broken, setBroken] = useState(false);

  const normalizedName = (name || "").trim();
  const normalizedPath = normalizedName
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[^a-z0-9]/gi, "");

  const iconMap = {
    Tubi: "/tubi.jpg",
    "Roku Channel": "/roku.png",
    "Samsung TV +": "/samsung.png",
    "LG Channel": "/lg.png",
    Netflix: "/netflix-logo-icon.svg",
    "Disney +": "/disney.png",
    Hulu: "/hulu.png",
    YouTube: "/youtube.png",
    "YouTube TV": "/youtube.png",
    "Prime Video": "/primeVideo.png",
    Peacock: "/peacock-logo.svg",
    Betflix: "/netflix-logo-icon.svg",
  };

  const src =
    iconMap[normalizedName] ||
    iconMap[normalizedName.toLowerCase()] ||
    `/${normalizedPath}.png`;
  const fallbackChar = normalizedName ? normalizedName[0].toUpperCase() : "?";

  if (!src || broken) {
    return <div className="publisher-icon-placeholder">{fallbackChar}</div>;
  }

  return (
    <img
      src={src}
      alt={normalizedName || "Publisher"}
      width="28"
      height="28"
      onError={() => setBroken(true)}
    />
  );
};

const WalletReconciliationContent = ({
  walletAccessVerified,
  todayActivity,
  tubiStats,
  editableRates,
  editableCpcv,
  onRateChange,
  onRateBlur,
  onCpcvChange,
  onCpcvBlur,
  onViewDetails,
  onAccessCodeVerified,
  onManageFunds,
}) => {
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const headingScale = Math.max(0.3, Math.min(1, windowWidth / 1280));

  // Real transparency metrics derived from the publisher ledger
  const publisherRows = PUBLISHERS.map((pubName) =>
    getPublisherRowData(pubName, tubiStats, editableRates, editableCpcv),
  );

  const totalPublishers = 1;

  const totalPauseOpportunities =
    publisherRows.find((r) => r.isTubi)?.pauseCell ?? "";

  const totalVerified = publisherRows.reduce(
    (sum, r) => sum + (Number(r.verified) || 0),
    0,
  );

  const avgConversionRate = (() => {
    const vals = publisherRows.map((r) => Number(r.conversionRate) || 0);
    const avg = vals.reduce((a, b) => a + b, 0) / (vals.length || 1);
    return `${avg.toFixed(2)}%`;
  })();

  const avgCpvc = (() => {
    const vals = publisherRows.map((r) => Number(r.appliedCpcv) || 0);
    const avg = vals.reduce((a, b) => a + b, 0) / (vals.length || 1);
    return `$${avg.toFixed(2)}`;
  })();

  const totalFraud = (tubiStats && tubiStats.fraud) || 0;

  const statCards = [
    { id: "publishers", line1: "TOTAL", line2: "PUBLISHERS", value: totalPublishers.toLocaleString() },
    { id: "pause", line1: "TOTAL", line2: "PAUSE OPPORTUNITIES", value: totalPauseOpportunities },
    { id: "verified", line1: "TOTAL", line2: "VERIFIED QR CONVERSIONS", value: totalVerified.toLocaleString() },
    { id: "convrate", line1: "AVERAGE", line2: "CONVERSION RATE", value: avgConversionRate },
    { id: "cpvc", line1: "AVERAGE", line2: "CPVC", value: avgCpvc },
    { id: "fraud", line1: "TOTAL", line2: "FRAUD DETECTED", value: totalFraud.toLocaleString() },
    { id: "today", line1: "TODAY'S", line2: "ACTIVITY", value: todayActivity },
    { id: "balance", line1: "WALLET", line2: "BALANCE", value: "ADD FUNDS" },
  ];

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
    <>
      {/* Transparency Section */}
      <div className="transparency-section">
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            flexWrap: "nowrap",
            alignItems: "center",
            justifyContent: "space-evenly",
            gap: `${8 * headingScale}px`,
            width: "100%",
            backgroundColor: "#f0f4f8",
            padding: `${16 * headingScale}px`,
            fontFamily: "Arial, sans-serif",
            boxSizing: "border-box",
          }}
        >
          {statCards.map((card) => (
              <div
                key={card.id}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  flex: "0 1 auto",
                  minWidth: 0,
                  overflow: "hidden",
                }}
              >
                {/* Two-line heading: line 1 above, line 2 below */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    marginBottom: `${4 * headingScale}px`,
                  }}
                >
                  <div
                    style={{
                      fontSize: `${12 * headingScale}px`,
                      fontWeight: "bold",
                      color: "#000000",
                      lineHeight: "1.2",
                      textAlign: "center",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {card.line1}
                  </div>
                  <div
                    style={{
                      fontSize: `${12 * headingScale}px`,
                      fontWeight: "bold",
                      color: "#000000",
                      lineHeight: "1.2",
                      textAlign: "center",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {card.line2}
                  </div>
                </div>

                {/* Value (no box) */}
                <div
                  style={{
                    fontSize: `${14 * headingScale}px`,
                    fontWeight: "bold",
                    color: "#000000",
                    textAlign: "center",
                    whiteSpace: "nowrap",
                  }}
                >
                  {card.value || ""}
                </div>
              </div>
            ))}

          {/* Secured Access — inline in the same row */}
          <div
            style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: `${6 * headingScale}px`, flexShrink: 0, minWidth: 0 }}
          >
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
          </div>
        </div>
      </div>

      {/* Yellow Divider */}
      <div className="yellow-divider"></div>

      {/* Main Container */}
      <div className="wallet-activity-page">
        {/* Publisher Table */}
        <div className="publisher-table-section">
          <table className="publisher-table">
            <thead>
              <tr>
                <th>Publisher</th>
                <th>Pause Opportunities</th>
                <th>Verified QR Conversions</th>
                <th>Conversion Rate</th>
                <th>AVG. CPVC</th>
                <th>FRAUD DETECTED</th>
                <th>Revenue Distribution</th>
              </tr>
            </thead>
            <tbody>
              {PUBLISHERS.map((pubName, idx) => {
                const { isTubi, isRoku, verified, appliedCpcv, conversionRate, pauseCell } =
                  getPublisherRowData(pubName, tubiStats, editableRates, editableCpcv);
                const rateValue =
                  editableRates?.[pubName] !== undefined &&
                  editableRates?.[pubName] !== null
                    ? editableRates[pubName]
                    : RATE_DEFAULT.toFixed(2);
                const cpcvValue =
                  editableCpcv?.[pubName] !== undefined &&
                  editableCpcv?.[pubName] !== null
                    ? editableCpcv[pubName]
                    : appliedCpcv.toFixed(2);
                return (
                  <tr key={idx}>
                    <td className="publisher-cell">
                      {(isTubi || isRoku) && (
                        <>
                          <PublisherIcon name={pubName} />
                          {pubName}
                        </>
                      )}
                    </td>
                    <td>{isTubi ? pauseCell : isRoku ? "[TBD]" : ""}</td>
                    <td>{isTubi ? verified.toLocaleString() : isRoku ? "[TBD]" : ""}</td>
                    <td>
                      {isTubi ? (
                        onRateChange ? (
                          <span className="wallet-cpcv-wrap">
                            <input
                              className="wallet-rate-input"
                              type="text"
                              inputMode="decimal"
                              value={rateValue}
                              onChange={(e) => onRateChange(pubName, e.target.value)}
                              onBlur={() => onRateBlur && onRateBlur(pubName)}
                            />
                            <span className="wallet-rate-suffix">%</span>
                          </span>
                        ) : (
                          <span>{rateValue}%</span>
                        )
                      ) : isRoku ? (
                        "[TBD]"
                      ) : (
                        ""
                      )}
                    </td>
                    <td>
                      {isTubi ? (
                        onCpcvChange ? (
                          <span className="wallet-cpcv-wrap">
                            <span className="wallet-cpcv-prefix">$</span>
                            <input
                              className="wallet-rate-input"
                              type="text"
                              inputMode="decimal"
                              value={cpcvValue}
                              onChange={(e) =>
                                onCpcvChange(pubName, e.target.value.replace(/^\$/, ""))
                              }
                              onBlur={() => onCpcvBlur && onCpcvBlur(pubName)}
                            />
                          </span>
                        ) : (
                          <span className="wallet-cpcv-wrap">
                            <span className="wallet-cpcv-prefix">$</span>
                            <span>{cpcvValue}</span>
                          </span>
                        )
                      ) : isRoku ? (
                        "[TBD]"
                      ) : (
                        ""
                      )}
                    </td>
                    <td>
                      {isTubi ? (
                        (tubiStats?.fraud || 0).toLocaleString()
                      ) : isRoku ? (
                        "[TBD]"
                      ) : (
                        ""
                      )}
                    </td>
                    <td className="revenue-distribution-cell">
                      {onViewDetails && (isTubi || isRoku) && (
                        <button
                          className="btn-view-details"
                          onClick={() => onViewDetails(pubName)}
                        >
                          <Eye size={9} strokeWidth={2} />
                          View Details
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default WalletReconciliationContent;
