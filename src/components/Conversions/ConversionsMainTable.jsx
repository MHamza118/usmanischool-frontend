import React, { useContext, useEffect, useState, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { QueueContext } from "../../context/QueueContext";
import qrCodeIdVideo from "../../assets/qrcodeid.mp4";
import stbks001SVideo from "../../assets/stbsk-001(S).mp4";
import stbks001Video from "../../assets/stbks-001.mp4";
import wingstopVideo from "../../assets/wingstop.mp4";
import pringlesVideo from "../../assets/pringles.mp4";
import tieinVideo from "../../assets/tiein.mp4";
import axeVideo from "../../assets/axe.mp4";
import campbellVideo from "../../assets/campbell.mp4";
import tacobellVideo from "../../assets/tacobell.mp4";
import sourpatchVideo from "../../assets/sourpatch001.mp4";
import bigelowVideo from "../../assets/bigelow001.mp4";
import dairyqueenVideo from "../../assets/dairyqueen001.mp4";
import oreoVideo from "../../assets/oreo001.mp4";
import pauziVideo from "../../assets/pauzi.mp4";
import "./ConversionsMainTable.css";
import { getDeviceCategory } from "../../utils/pauseDevice";
import { clampFixedTooltip } from "../../utils/tooltipPosition";

const resolveVideoSrc = (qrCode) => {
  const id = (qrCode || "").toString().toLowerCase().replace(/\s+/g, " ").trim();
  if (id.includes("wingstop")) return wingstopVideo;
  if (id.includes("pringles") || id.includes("pingles")) return pringlesVideo;
  if (id.includes("axe")) return axeVideo;
  if (id.includes("campbells") || id.includes("cambells")) return campbellVideo;
  if (id.includes("taco")) return tacobellVideo;
  if (id.includes("tie-in") || id.includes("tiein")) return tieinVideo;
  if (id.includes("sourpatch")) return sourpatchVideo;
  if (id.includes("bigelow")) return bigelowVideo;
  if (id.includes("dairyqueen")) return dairyqueenVideo;
  if (id.includes("oreo")) return oreoVideo;
  // Pauzi Sports Promo 001 → src/assets/pauzi.mp4
  if (id.includes("pauzi") || id.includes("sports promo")) return pauziVideo;
  if (id.includes("stbks") && id.includes("(s)")) return stbks001SVideo;
  if (id.includes("stbks")) return stbks001Video;
  return qrCodeIdVideo;
};

const normalizeDevice = (d) => {
  if (!d) return "";
  const p = d.split("/").map((x) => x.trim());
  let os = p[0], br = p[1];
  if (os && os.toLowerCase() === "mobile") { os = p[1]; br = p[2]; }
  br = br ? br.replace(/^Mobile\s+/, "") : "";
  return `${os || ""}/${br || ""}`;
};

const ITEMS_PER_PAGE = 10;

const COLUMN_TIPS = {
  TIMESTAMP: {
    title: "TIMESTAMP",
    body: "The exact date and time a QR scan occurred , recorded for verification",
  },
  "QR SCAN ID": {
    title: "QR SCAN ID",
    body: "View the iVPP Micro-Com video that was Timestamped",
  },
  "PAUSE DEVICE": {
    title: "PAUSE DEVICE",
    body: "The device where the pause ad was shown CTV, Mobile or Laptop",
  },
  PERFORMANCE: {
    title: "PERFORMANCE",
    body: "View publishers verified performance details",
  },
  SETTLEMENT: {
    title: "SETTLEMENT",
    body: "Shows the verified timestamp, CPVC amount, payment status, and transfer date",
  },
};

const TABLE_HEADERS = [
  "DATE",
  "TIME",
  "TIMESTAMP",
  "PUBLISHER",
  "PROGRAM",
  "QR SCAN ID",
  "PAUSE DEVICE",
  "PERFORMANCE",
  "SETTLEMENT",
];

const ConversionsMainTable = ({ scansData, loading = false, inModal, onPageCountChange, onQrCodeClick, onViewVerified, onViewSettlement }) => {
  const {
    selectedDate,
    conversionsPage,
    setConversionsPage,
    setConversionsTotalPages,
    setConversionsTotalCount,
    setShowQRCodeVideoModal,
    setSelectedQRCodeId,
    setModalVideoSrc,
  } = useContext(QueueContext);
  const [activeTip, setActiveTip] = useState(null);
  const tipRef = useRef(null);

  useLayoutEffect(() => {
    if (!activeTip || activeTip._clamped || !tipRef.current) return;
    const next = clampFixedTooltip(tipRef.current, activeTip, {
      placement: "below",
    });
    setActiveTip((prev) =>
      prev
        ? {
            ...prev,
            left: next.left,
            top: next.top,
            placement: next.placement,
            _clamped: true,
          }
        : prev
    );
  }, [activeTip]);

  const s = inModal ? 0.82 : 1;
  const headerStyleTable = {
    fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontSize: `${12 * s}px`,
    fontWeight: "700",
    color: "#1E293B",
    textAlign: "center",
    padding: `${6 * s}px ${8 * s}px`,
    textTransform: "uppercase",
    letterSpacing: "0.02em",
    borderBottom: "2px solid var(--border-color)",
    background: "#e8e8e8",
  };
  const tdStyleTable = {
    fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontSize: `${13 * s}px`,
    fontWeight: "normal",
    color: "#1e293b",
    padding: `${6 * s}px ${8 * s}px`,
    textAlign: "center",
    background: "#e8e8e8",
  };

  const allScansTable = scansData || [];
  const todayTable = new Date();
  const filterDateTable = selectedDate || todayTable;
  const filterKeyTable = `${filterDateTable.getFullYear()}-${filterDateTable.getMonth()}-${filterDateTable.getDate()}`;
  const filteredScansTable = allScansTable.filter((scan) => {
    if (!scan.timestamp) return false;
    const d = new Date(scan.timestamp);
    const sk = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    return sk === filterKeyTable;
  });

  const renderSeenTable = new Set();
  const uniqueScansTable = filteredScansTable.filter((scan) => {
    const ts = typeof scan.timestamp === "string" ? scan.timestamp : new Date(scan.timestamp).toISOString();
    const k = `${ts.slice(0, 19)}|${scan.qrCode}|${scan.publisher}|${scan.program}|${normalizeDevice(scan.device)}`;
    if (renderSeenTable.has(k)) return false;
    renderSeenTable.add(k);
    return true;
  });

  const hasDataTable = uniqueScansTable.length > 0;
  const totalPages = Math.max(1, Math.ceil(uniqueScansTable.length / ITEMS_PER_PAGE));
  const safePage = Math.max(1, Math.min(conversionsPage || 1, totalPages));
  const paginatedScansTable = uniqueScansTable.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE,
  );
  // Banner "Last N of M": N = rows shown through this page (10, 20, … up to total)
  const shownThroughCount = Math.min(
    safePage * ITEMS_PER_PAGE,
    uniqueScansTable.length,
  );

  useEffect(() => {
    if (onPageCountChange) {
      onPageCountChange(shownThroughCount);
    }
  }, [shownThroughCount, onPageCountChange]);

  useEffect(() => {
    if (setConversionsTotalPages) {
      setConversionsTotalPages(totalPages);
    }
    if (setConversionsTotalCount) {
      setConversionsTotalCount(uniqueScansTable.length);
    }
    if (setConversionsPage && conversionsPage !== safePage) {
      setConversionsPage(safePage);
    }
  }, [
    totalPages,
    safePage,
    conversionsPage,
    uniqueScansTable.length,
    setConversionsTotalPages,
    setConversionsTotalCount,
    setConversionsPage,
  ]);

  const handleQrCodeClick = (scan) => {
    const val = scan.qrCode || scan.qrId;
    if (onQrCodeClick) {
      onQrCodeClick(val, scan);
      return;
    }
    const src = resolveVideoSrc(val);
    if (setModalVideoSrc) setModalVideoSrc(src);
    if (setSelectedQRCodeId) setSelectedQRCodeId(val);
    if (setShowQRCodeVideoModal) setShowQRCodeVideoModal(true);
  };

  const showHeaderTip = (e, label) => {
    const tip = COLUMN_TIPS[label];
    if (!tip) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setActiveTip({
      title: tip.title,
      body: tip.body,
      top: rect.bottom + 8,
      left: rect.left + rect.width / 2,
      triggerTop: rect.top,
      triggerBottom: rect.bottom,
      placement: "below",
      _clamped: false,
    });
  };

  return (
    <div style={{ height: inModal ? "auto" : "100%", display: "flex", flexDirection: "column" }}>
      <div style={{ flex: "1", overflowY: "auto", padding: inModal ? "0" : "0 20px", paddingBottom: inModal ? "0" : "80px" }}>
        <div className="dashboard-table-container" style={{ fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", overflowX: "auto", marginTop: inModal ? "0" : "12px" }}>
          {loading ? (
            <div style={{ textAlign: "center", padding: "40px", color: "#64748b", fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
              Loading verified conversions…
            </div>
          ) : !hasDataTable ? (
            <div style={{ textAlign: "center", padding: "40px", color: "#64748b", fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
              No verified engagements found for this period.
            </div>
          ) : (
            <table className="dashboard-table main-conversions-table" style={{ borderCollapse: "separate", borderSpacing: inModal ? "0 3px" : "0 6px", fontSize: `${14 * s}px`, tableLayout: "fixed", width: "100%" }}>
              <colgroup>
                <col style={{ width: "9%" }} />
                <col style={{ width: "8%" }} />
                <col style={{ width: "16%" }} />
                <col style={{ width: "10%" }} />
                <col style={{ width: "12%" }} />
                <col style={{ width: "14%" }} />
                <col style={{ width: "15%" }} />
                <col style={{ width: "8%" }} />
                <col style={{ width: "8%" }} />
              </colgroup>
              <thead>
                <tr>
                  {TABLE_HEADERS.map((label) => {
                    const hasTip = Boolean(COLUMN_TIPS[label]);
                    return (
                      <th
                        key={label}
                        style={{
                          ...headerStyleTable,
                          cursor: hasTip ? "help" : "default",
                        }}
                        onMouseEnter={hasTip ? (e) => showHeaderTip(e, label) : undefined}
                        onMouseLeave={hasTip ? () => setActiveTip(null) : undefined}
                      >
                        {label}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {paginatedScansTable.map((scan) => (
                  <tr key={`${scan.timestamp}_${scan.qrCode}_${scan.publisher}`}>
                    <td style={tdStyleTable}>{scan.date || "N/A"}</td>
                    <td style={tdStyleTable}>{scan.time || "N/A"}</td>
                    <td style={{ ...tdStyleTable, whiteSpace: "nowrap" }}>{scan.timestamp ? new Date(scan.timestamp).toLocaleString() : "N/A"}</td>
                    <td style={tdStyleTable}>{(scan.publisher || "").split("/")[0].trim() || "N/A"}</td>
                    <td style={tdStyleTable}>{scan.program || "N/A"}</td>
                    <td
                      style={{ ...tdStyleTable, color: (scan.qrCode || scan.qrId || "").toString().toLowerCase().trim() === "stbks-001(s)" ? "#1b5e20" : "#2563eb", textDecoration: "underline", cursor: "pointer", fontWeight: "700" }}
                      onClick={(e) => { e.stopPropagation(); handleQrCodeClick(scan); }}
                    >{scan.qrCode || "N/A"}</td>
                    <td style={tdStyleTable}>{getDeviceCategory(scan)}</td>
                    <td style={{ ...tdStyleTable, padding: `${10 * s}px ${4 * s}px`, verticalAlign: "middle" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%" }}>
                        <button
                          style={{ padding: `${4 * s}px ${12 * s}px`, fontSize: `${11 * s}px`, fontWeight: "700", whiteSpace: "nowrap", background: scan.isDuplicate ? "#b91c1c" : "#112c4e", color: "#fff", border: "none", borderRadius: "0px", cursor: "default" }}
                          onClick={(e) => { e.stopPropagation(); if (onViewVerified) onViewVerified(scan); }}
                        >
                          VIEW
                        </button>
                      </div>
                    </td>
                    <td style={{ ...tdStyleTable, padding: `${10 * s}px ${4 * s}px`, verticalAlign: "middle" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%" }}>
                        <button
                          style={{ padding: `${4 * s}px ${12 * s}px`, fontSize: `${11 * s}px`, fontWeight: "700", whiteSpace: "nowrap", background: scan.isDuplicate ? "#b91c1c" : "#112c4e", color: "#fff", border: "none", borderRadius: "0px", cursor: "default" }}
                          onClick={(e) => { e.stopPropagation(); if (onViewSettlement) onViewSettlement(scan); }}
                        >
                          VIEW
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
      {activeTip &&
        createPortal(
          <div
            ref={tipRef}
            className={`conversions-col-tooltip${activeTip.placement === "above" ? " conversions-col-tooltip-above" : ""}`}
            role="tooltip"
            style={{ top: activeTip.top, left: activeTip.left }}
          >
            <div className="conversions-col-tooltip-title">{activeTip.title}</div>
            <div className="conversions-col-tooltip-body">{activeTip.body}</div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default ConversionsMainTable;
