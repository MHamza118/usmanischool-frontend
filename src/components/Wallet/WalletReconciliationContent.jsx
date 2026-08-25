import React, { useEffect, useState } from "react";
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
  beginningBalance,
  todayActivity,
  endBalance,
  tubiStats,
  editableRates,
  editableCpcv,
  onRateChange,
  onRateBlur,
  onCpcvChange,
  onCpcvBlur,
  onViewDetails,
  onSecuredAccessClick,
}) => {
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isWideScreen = windowWidth >= 800;
  const headingScale = Math.max(0.5, Math.min(1, (windowWidth - 800) / 400));

  const cards = [
    {
      titleLine1: "BEGINNING",
      titleLine2: "BALANCE",
      value: beginningBalance,
      image: "/balance.png",
    },
    {
      titleLine1: "TODAY 'S",
      titleLine2: "ACTIVITY",
      value: todayActivity,
      image: "/todayactivity.png",
    },
    {
      titleLine1: "END",
      titleLine2: "BALANCE",
      value: endBalance,
      image: "/endbalance.png",
    },
  ];

  return (
    <>
      {/* Transparency Section */}
      <div className="transparency-section">
        <div
          style={{
            display: "flex",
            flexWrap: isWideScreen ? "nowrap" : "wrap",
            justifyContent: "space-evenly",
            alignItems: "center",
            gap: `${12 * headingScale}px`,
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: isWideScreen ? "nowrap" : "wrap",
              justifyContent: "space-evenly",
              gap: `${12 * headingScale}px`,
              backgroundColor: "#f0f4f8",
              padding: "20px",
              fontFamily: "Arial, sans-serif",
              alignItems: "center",
              flex: "1 1 0",
              minWidth: "0",
            }}
          >
            {cards.map((card, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  flex: "1 1 auto",
                  minWidth: "0",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    width: "100%",
                    paddingLeft: `${53 * headingScale}px`,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "100%",
                      minWidth: `${90 * headingScale}px`,
                      marginBottom: "6px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: `${11 * headingScale}px`,
                        fontWeight: "bold",
                        color: "#000000",
                        lineHeight: "1.2",
                      }}
                    >
                      {card.titleLine1}
                    </div>
                    <div
                      style={{
                        fontSize: `${11 * headingScale}px`,
                        fontWeight: "bold",
                        color: "#000000",
                        lineHeight: "1.2",
                      }}
                    >
                      {card.titleLine2}
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      minWidth: `${45 * headingScale}px`,
                      marginTop: "-4px",
                    }}
                  >
                    <img
                      src={card.image}
                      alt={card.titleLine2}
                      style={{
                        height: `${40 * headingScale}px`,
                        objectFit: "contain",
                        display: "block",
                      }}
                    />
                  </div>
                  <div
                    style={{
                      border: "2px solid #000000",
                      backgroundColor: "#ffffff",
                      padding: `${10 * headingScale}px ${14 * headingScale}px`,
                      fontSize: `${16 * headingScale}px`,
                      fontWeight: "bold",
                      color: "#000000",
                      textAlign: "center",
                      width: `${120 * headingScale}px`,
                      height: `${36 * headingScale}px`,
                      boxSizing: "border-box",
                      lineHeight: "1.2",
                      whiteSpace: "nowrap",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {card.value}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Secured Access — moved up to sit parallel to the heading */}
          <div
            style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "14px", flexShrink: 1, minWidth: 0, alignSelf: "center", marginTop: "5px" }}
          >
            <div className="secured-content">
              <div
                onClick={onSecuredAccessClick}
                style={{
                  display: "flex",
                  alignItems: "center",
                  backgroundColor: "#0a192f",
                  width: "fit-content",
                  maxWidth: "100%",
                  fontFamily: "sans-serif",
                  cursor: onSecuredAccessClick ? "pointer" : "default",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "#111",
                  }}
                >
                  <img
                    src={walletAccessVerified ? "/managefunds1.png" : "/managefunds.png"}
                    alt="Wallet with Red Padlock"
                    style={{
                      height: "60px",
                      width: "auto",
                      minWidth: 0,
                      objectFit: "contain",
                      display: "block",
                      flexShrink: 1,
                    }}
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: "#0c2238",
                    padding: "0 20px",
                  }}
                >
                  <div
                    style={{
                      color: walletAccessVerified ? "#63cc27" : "#ff0000",
                      fontSize: "12px",
                      fontWeight: "bold",
                      textAlign: "center",
                      paddingBottom: "4px",
                    }}
                  >
                    {walletAccessVerified
                      ? "Verification Successful"
                      : "ACCESS VERIFICATION"}
                  </div>
                  <div
                    style={{
                      color: walletAccessVerified ? "#63cc27" : "#ff0000",
                      fontSize: "10px",
                      fontWeight: "bold",
                      textAlign: "center",
                      paddingTop: "4px",
                    }}
                  >
                    ADD FUNDS
                  </div>
                </div>
              </div>
            </div>
              {walletAccessVerified && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    padding: "8px 14px",
                  }}
                >
                  <div
                    style={{
                      fontSize: `${11 * headingScale}px`,
                      fontWeight: "bold",
                      color: "#000000",
                      lineHeight: "1.2",
                      textAlign: "center",
                      marginBottom: "4px",
                    }}
                  >
                    PASS CODE
                  </div>
                  <input
                    type="text"
                    readOnly
                    placeholder="******"
                    style={{
                      width: "150px",
                      padding: "6px 10px",
                      border: "1px solid #000000",
                      borderRadius: "4px",
                      backgroundColor: "#ffffff",
                      fontFamily: "monospace",
                      fontSize: "16px",
                      letterSpacing: "6px",
                      color: "#000000",
                      textAlign: "center",
                    }}
                  />
                </div>
              )}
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
