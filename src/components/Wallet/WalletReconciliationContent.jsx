import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import SecuredAccessBlock from "./SecuredAccessBlock";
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
  "Fox One",
  "Roku Channel",
  "Samsung TV +",
  "LG Channel",
  "Netflix",
  "Disney +",
];

// Demo / placeholder ledger for Fox One (Tubi stays live from tubiStats).
export const FOX_HARDCODED = {
  pauseOpportunities: 20,
  verified: 1,
  conversionRate: RATE_DEFAULT,
  cpcv: 5,
  fraud: 0,
};

export const getPublisherRowData = (
  pubName,
  tubiStats,
  editableRates,
  editableCpcv,
  foxStats,
) => {
  const isTubi = pubName.trim().toLowerCase() === "tubi";
  const isRoku = pubName.toLowerCase().includes("roku");
  const isFox = pubName.toLowerCase().includes("fox");
  // verified is already unique (duplicates are counted separately as fraud)
  const verified = isTubi
    ? tubiStats?.verified || 0
    : isFox
      ? foxStats
        ? foxStats.verified || 0
        : FOX_HARDCODED.verified
      : 0;
  const fraud = isTubi
    ? tubiStats?.fraud || 0
    : isFox
      ? foxStats
        ? foxStats.fraud || 0
        : FOX_HARDCODED.fraud
      : 0;
  const appliedCpcv = (() => {
    if (isFox) return FOX_HARDCODED.cpcv;
    const raw = editableCpcv?.[pubName];
    if (raw === undefined || raw === null || String(raw).trim() === "") return 5;
    const n = Number(raw);
    return Number.isNaN(n) ? 5 : Math.max(RATE_MIN, Math.min(RATE_MAX, n));
  })();
  const conversionRate = (() => {
    if (isFox) return FOX_HARDCODED.conversionRate;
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
    : isFox
      ? String(FOX_HARDCODED.pauseOpportunities)
      : "";
  return {
    isTubi,
    isRoku,
    isFox,
    verified,
    fraud,
    appliedCpcv,
    conversionRate,
    pauseCell,
  };
};

const PublisherIcon = ({ name, wide }) => {
  const [broken, setBroken] = useState(false);

  const normalizedName = (name || "").trim();
  const normalizedPath = normalizedName
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[^a-z0-9]/gi, "");

  const iconMap = {
    Tubi: "/tubi.jpg",
    "Roku Channel": "/roku.png",
    "Fox One": "/fox.png",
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
      width={wide ? undefined : 28}
      height={wide ? undefined : 28}
      className={wide ? "publisher-icon-wide" : undefined}
      onError={() => setBroken(true)}
    />
  );
};

const WalletReconciliationContent = ({
  walletAccessVerified,
  transferLocked = false,
  todayActivity,
  tubiStats,
  foxStats,
  pendingVerification = 0,
  editableRates,
  editableCpcv,
  onRateChange,
  onRateBlur,
  onCpcvChange,
  onCpcvBlur,
  onViewDetails,
  onAccessCodeVerified,
  onManageFunds,
  inModal = false,
}) => {
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [headingTip, setHeadingTip] = useState(null);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const baseScale = Math.max(0.3, Math.min(1, windowWidth / 1280));
  const headingScale = inModal ? baseScale * 0.7 : baseScale;

  // Real transparency metrics derived from the publisher ledger
  const publisherRows = PUBLISHERS.map((pubName) =>
    getPublisherRowData(pubName, tubiStats, editableRates, editableCpcv, foxStats),
  );

  const totalPublishers = 2;

  // Active ledger rows: live Tubi + hardcoded Fox One (Roku/others stay TBD / out of totals)
  const activeRows = publisherRows.filter((r) => r.isTubi || r.isFox);

  const totalPauseOpportunities = (() => {
    const sum = activeRows.reduce((acc, r) => {
      const n = Number(String(r.pauseCell ?? "0").replace(/,/g, ""));
      return acc + (Number.isFinite(n) ? n : 0);
    }, 0);
    return sum.toLocaleString();
  })();

  const totalVerified = activeRows.reduce(
    (sum, r) => sum + (Number(r.verified) || 0),
    0,
  );

  const avgConversionRate = (() => {
    const vals = activeRows.map((r) => Number(r.conversionRate) || 0);
    const avg = vals.reduce((a, b) => a + b, 0) / (vals.length || 1);
    return `${avg.toFixed(2)}%`;
  })();

  const avgCpvc = (() => {
    const vals = activeRows.map((r) => Number(r.appliedCpcv) || 0);
    const avg = vals.reduce((a, b) => a + b, 0) / (vals.length || 1);
    return `$${avg.toFixed(2)}`;
  })();

  const totalFraud = activeRows.reduce(
    (sum, r) => sum + (Number(r.fraud) || 0),
    0,
  );

  const statCards = [
    { id: "publishers", line1: "TOTAL", line2: "PUBLISHERS", value: totalPublishers.toLocaleString() },
    {
      id: "pause",
      line1: "TOTAL",
      line2: "PAUSE OPPORTUNITIES",
      value: totalPauseOpportunities,
      tipTitle: "TOTAL PAUSE OPPORTUNITIES",
      tipBody: "The total number of eligible pauses made available by all publishers",
    },
    {
      id: "verified",
      line1: "TOTAL",
      line2: "VERIFIED CONVERSIONS",
      value: totalVerified.toLocaleString(),
      tipTitle: "TOTAL VERIFIED CONVERSIONS",
      tipBody: "The total number of conversions verified to date updated in real time",
    },
    { id: "fraud", line1: "TOTAL", line2: "FRAUD DETECTED", value: totalFraud.toLocaleString() },
    { id: "today", line1: "TODAY'S", line2: "ACTIVITY", value: todayActivity },
    { id: "pending", line1: "PENDING 48 HRS", line2: "CLEARANCE", value: pendingVerification.toLocaleString() },
    {
      id: "convrate",
      line1: "AVERAGE",
      line2: "CONVERSION RATE",
      value: avgConversionRate,
      tipTitle: "AVERAGE CONVERSION RATE",
      tipBody:
        "The percentage of pause opportunities that resulted in verified conversions across all publishers.",
    },
    {
      id: "cpvc",
      line1: "AVERAGE",
      line2: "CPVC",
      value: avgCpvc,
      tipTitle: "AVERAGE CPVC (COST PER VERIFIED CONVERSION)",
      tipBody:
        "The average amount brands pay per verified conversions shared among publishers, iPause, and agencies",
    },
  ];

  const showHeadingTip = (e, card) => {
    if (!card.tipTitle || !card.tipBody) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setHeadingTip({
      title: card.tipTitle,
      body: card.tipBody,
      top: rect.bottom + 8,
      left: rect.left + rect.width / 2,
    });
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
                    cursor: card.tipTitle ? "help" : "default",
                  }}
                  onMouseEnter={(e) => showHeadingTip(e, card)}
                  onMouseLeave={() => setHeadingTip(null)}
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

                {/* Value (with green border box for TODAY'S ACTIVITY) */}
                <div
                  style={{
                    fontSize: `${14 * headingScale}px`,
                    fontWeight: "bold",
                    color: "#000000",
                    textAlign: "center",
                    whiteSpace: "nowrap",
                    border:
                      card.id === "today" && walletAccessVerified
                        ? `2px solid #63cc27`
                        : "none",
                    borderRadius: "4px",
                    padding:
                      card.id === "today" && walletAccessVerified
                        ? `${4 * headingScale}px ${10 * headingScale}px`
                        : "0",
                    boxShadow:
                      card.id === "today" && walletAccessVerified
                        ? "0 0 8px rgba(99, 204, 39, 0.4)"
                        : "none",
                  }}
                >
                  {card.value || ""}
                </div>
              </div>
            ))}

          {/* Secured Access — inline in the same row */}
          <SecuredAccessBlock
            walletAccessVerified={walletAccessVerified}
            transferLocked={transferLocked}
            onAccessCodeVerified={onAccessCodeVerified}
            onManageFunds={onManageFunds}
            headingScale={headingScale}
          />
        </div>
      </div>

      {headingTip &&
        createPortal(
          <div
            className="wallet-heading-tooltip"
            role="tooltip"
            style={{ top: headingTip.top, left: headingTip.left }}
          >
            <div className="wallet-heading-tooltip-title">{headingTip.title}</div>
            <div className="wallet-heading-tooltip-body">{headingTip.body}</div>
          </div>,
          document.body
        )}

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
                const {
                  isTubi,
                  isRoku,
                  isFox,
                  verified,
                  fraud,
                  appliedCpcv,
                  pauseCell,
                } = getPublisherRowData(
                  pubName,
                  tubiStats,
                  editableRates,
                  editableCpcv,
                  foxStats,
                );
                const isTbdRow = isRoku;
                const isFilledRow = isTubi || isFox;
                const rateValue = isFox
                  ? FOX_HARDCODED.conversionRate.toFixed(2)
                  : editableRates?.[pubName] !== undefined &&
                      editableRates?.[pubName] !== null
                    ? editableRates[pubName]
                    : RATE_DEFAULT.toFixed(2);
                const cpcvValue = isFox
                  ? FOX_HARDCODED.cpcv.toFixed(2)
                  : editableCpcv?.[pubName] !== undefined &&
                      editableCpcv?.[pubName] !== null
                    ? editableCpcv[pubName]
                    : appliedCpcv.toFixed(2);
                return (
                  <tr key={idx}>
                    <td className="publisher-cell">
                      {(isFilledRow || isTbdRow) && (
                        <>
                          <PublisherIcon name={pubName} wide={isFox} />
                          {!isFox && pubName}
                        </>
                      )}
                    </td>
                    <td>
                      {isFilledRow ? pauseCell : isTbdRow ? "[TBD]" : ""}
                    </td>
                    <td>
                      {isFilledRow
                        ? verified.toLocaleString()
                        : isTbdRow
                          ? "[TBD]"
                          : ""}
                    </td>
                    <td>
                      {isTubi && onRateChange ? (
                        <span className="wallet-cpcv-wrap">
                          <input
                            className="wallet-rate-input"
                            type="text"
                            inputMode="decimal"
                            value={rateValue}
                            onChange={(e) =>
                              onRateChange(pubName, e.target.value)
                            }
                            onBlur={() => onRateBlur && onRateBlur(pubName)}
                          />
                          <span className="wallet-rate-suffix">%</span>
                        </span>
                      ) : isFilledRow ? (
                        <span>{rateValue}%</span>
                      ) : isTbdRow ? (
                        "[TBD]"
                      ) : (
                        ""
                      )}
                    </td>
                    <td>
                      {isTubi && onCpcvChange ? (
                        <span className="wallet-cpcv-wrap">
                          <span className="wallet-cpcv-prefix">$</span>
                          <input
                            className="wallet-rate-input"
                            type="text"
                            inputMode="decimal"
                            value={cpcvValue}
                            onChange={(e) =>
                              onCpcvChange(
                                pubName,
                                e.target.value.replace(/^\$/, ""),
                              )
                            }
                            onBlur={() => onCpcvBlur && onCpcvBlur(pubName)}
                          />
                        </span>
                      ) : isFilledRow ? (
                        <span className="wallet-cpcv-wrap">
                          <span className="wallet-cpcv-prefix">$</span>
                          <span>{cpcvValue}</span>
                        </span>
                      ) : isTbdRow ? (
                        "[TBD]"
                      ) : (
                        ""
                      )}
                    </td>
                    <td>
                      {isFilledRow
                        ? fraud.toLocaleString()
                        : isTbdRow
                          ? "[TBD]"
                          : ""}
                    </td>
                    <td className="revenue-distribution-cell">
                      {onViewDetails && (isFilledRow || isTbdRow) && (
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
