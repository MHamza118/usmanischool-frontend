import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { Printer } from "lucide-react";
import { QueueContext } from "../../context/QueueContext";
import api from "../../services/api";
import {
  PUBLISHERS,
  RATE_DEFAULT,
  RATE_MIN,
  RATE_MAX,
  getPublisherRowData,
} from "../../components/Wallet/WalletReconciliationContent";
import "./ExecutiveSummary.css";

const RATES_STORAGE_KEY = "ipauseads-wallet-rates";
const CPVC_STORAGE_KEY = "ipauseads-wallet-cpcv";
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const loadJson = (key) => {
  try {
    return JSON.parse(sessionStorage.getItem(key)) || {};
  } catch {
    return {};
  }
};

const dateKey = (d) =>
  `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

const endOfDay = (d) => {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
};

const isBrandDestinationQr = (qrId) => {
  const compact = String(qrId || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  return (
    compact === "wingstop002" ||
    compact === "oreo002" ||
    compact === "axe002"
  );
};

const markMinuteDuplicates = (dayRaw) => {
  const minuteGroupMap = new Map();
  dayRaw.forEach((s, idx) => {
    const user = s.hashedIp || s.ip || "unknown";
    const qr = s.qrId || s.qrCode || "Unknown";
    const groupKey = `${user}|${qr}`;
    if (!minuteGroupMap.has(groupKey)) minuteGroupMap.set(groupKey, []);
    minuteGroupMap.get(groupKey).push(idx);
  });
  const minuteDupIdx = new Set();
  minuteGroupMap.forEach((idxs) => {
    if (idxs.length <= 1) return;
    idxs.sort(
      (a, b) =>
        new Date(dayRaw[a].timestamp) - new Date(dayRaw[b].timestamp),
    );
    let anchorTime = new Date(dayRaw[idxs[0]].timestamp).getTime();
    for (let i = 1; i < idxs.length; i++) {
      const t = new Date(dayRaw[idxs[i]].timestamp).getTime();
      if (!Number.isFinite(t)) continue;
      if (t - anchorTime < 60000) {
        minuteDupIdx.add(idxs[i]);
      } else {
        anchorTime = t;
      }
    }
  });
  return minuteDupIdx;
};

const ExecutiveSummary = () => {
  const navigate = useNavigate();
  const { setActiveTab, selectedDate, setSelectedDate } =
    useContext(QueueContext);
  const activeDate = selectedDate ? new Date(selectedDate) : new Date();
  const [liveTime, setLiveTime] = useState("");
  const [scans, setScans] = useState([]);
  const [a2arMetrics, setA2arMetrics] = useState(null);
  const [editableRates] = useState(() => loadJson(RATES_STORAGE_KEY));
  const [editableCpcv] = useState(() => loadJson(CPVC_STORAGE_KEY));
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(activeDate.getMonth());
  const [viewYear, setViewYear] = useState(activeDate.getFullYear());
  const [calPos, setCalPos] = useState({ top: 0, left: 0 });
  const calendarRef = useRef(null);
  const dropdownRef = useRef(null);
  const filterKey = dateKey(activeDate);

  useEffect(() => {
    setActiveTab("executivesummary");
    return () => setActiveTab(null);
  }, [setActiveTab]);

  useEffect(() => {
    const tick = () => {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York",
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      }).formatToParts(new Date());
      const hour = parts.find((p) => p.type === "hour")?.value || "";
      const minute = parts.find((p) => p.type === "minute")?.value || "";
      const second = parts.find((p) => p.type === "second")?.value || "";
      setLiveTime(`${hour}:${minute}:${second} EST`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!calendarOpen) return undefined;
    const onDocClick = (e) => {
      const inBtn = calendarRef.current && calendarRef.current.contains(e.target);
      const inCal = dropdownRef.current && dropdownRef.current.contains(e.target);
      if (!inBtn && !inCal) setCalendarOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [calendarOpen]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const from = startOfDay(activeDate);
        from.setDate(from.getDate() - 2);
        const to = endOfDay(activeDate);
        const [scansRes, a2arRes] = await Promise.all([
          api.get("/analytics/scans", {
            params: {
              from: from.toISOString(),
              to: to.toISOString(),
              limit: 5000,
              sortBy: "timestamp",
              sortOrder: "desc",
            },
          }),
          api.get("/api/a2ar/summary"),
        ]);
        if (cancelled) return;
        setScans(scansRes.data?.scans || []);
        setA2arMetrics(a2arRes.data || null);
      } catch (err) {
        console.error("Failed to load executive summary:", err);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [filterKey]);

  const goVerifiedConversions = () => navigate("/verified-engagements");
  const goAttentionAssurance = () => navigate("/spotlight");
  const goWalletActivity = () => navigate("/wallet-activity");

  const headerDate = `${activeDate.getMonth() + 1}/${activeDate.getDate()}/${activeDate.getFullYear()}`;

  const calendarDays = (() => {
    const first = new Date(viewYear, viewMonth, 1);
    const startDay = first.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const days = [];
    for (let i = 0; i < startDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  })();

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(viewYear - 1);
    } else setViewMonth(viewMonth - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(viewYear + 1);
    } else setViewMonth(viewMonth + 1);
  };

  const pickDate = (day) => {
    const d = new Date(viewYear, viewMonth, day);
    setSelectedDate(d);
    setCalendarOpen(false);
  };

  const isSameDay = (day) =>
    day &&
    viewYear === activeDate.getFullYear() &&
    viewMonth === activeDate.getMonth() &&
    day === activeDate.getDate();

  const isToday = (day) => {
    const t = new Date();
    return (
      day &&
      viewYear === t.getFullYear() &&
      viewMonth === t.getMonth() &&
      day === t.getDate()
    );
  };

  const openCalendar = () => {
    setViewMonth(activeDate.getMonth());
    setViewYear(activeDate.getFullYear());
    if (calendarRef.current) {
      const r = calendarRef.current.getBoundingClientRect();
      setCalPos({
        top: r.bottom + 8,
        left: Math.max(8, r.right - 260),
      });
    }
    setCalendarOpen((open) => !open);
  };

  const dayStats = useMemo(() => {
    const key = dateKey(activeDate);
    const dayStart = startOfDay(activeDate).getTime();
    const pendingStart = startOfDay(activeDate);
    pendingStart.setDate(pendingStart.getDate() - 2);

    const dayRaw = scans.filter((s) => {
      if (!s.timestamp) return false;
      return dateKey(new Date(s.timestamp)) === key;
    });
    const pendingRaw = scans.filter((s) => {
      if (!s.timestamp) return false;
      const t = new Date(s.timestamp).getTime();
      return t >= pendingStart.getTime() && t < dayStart;
    });

    const dupIdx = markMinuteDuplicates(dayRaw);
    const pendingDupIdx = markMinuteDuplicates(pendingRaw);
    const uniquePublishers = new Set(
      dayRaw
        .map((s) => (s.publisher || "").split("/")[0].trim().toLowerCase())
        .filter(Boolean),
    );
    const uniqueQr = new Set(
      dayRaw
        .map((s) => s.qrId || s.qrCode || s.qr_id || "")
        .filter(Boolean),
    );
    let verified = 0;
    let invalid = 0;
    let destinationsRendered = 0;
    let destinationsConverted = 0;
    let tubiVerified = 0;
    let tubiFraud = 0;
    dayRaw.forEach((s, idx) => {
      const dup = dupIdx.has(idx) || !!s.duplicate || !!s.isDuplicate;
      if (dup) invalid += 1;
      else verified += 1;
      const qr = s.qrId || s.qrCode || s.qr_id || "";
      if (isBrandDestinationQr(qr)) {
        destinationsRendered += 1;
        if (s.meta?.brandDestination?.verified || s.brandDestination?.verified) {
          destinationsConverted += 1;
        }
      }
      const pub = (s.publisher || "Unknown").split("/")[0].trim().toLowerCase();
      if (pub !== "tubi") return;
      if (dup) tubiFraud += 1;
      else tubiVerified += 1;
    });
    let pending = 0;
    pendingRaw.forEach((s, idx) => {
      const dup = pendingDupIdx.has(idx) || !!s.duplicate;
      if (dup) return;
      if (!s.conversion) pending += 1;
    });
    return {
      publishers: uniquePublishers.size,
      totalTimestamps: dayRaw.length,
      invalid,
      qrIds: uniqueQr.size,
      destinationsRendered,
      destinationsConverted,
      verified,
      pending,
      tubiStats: { verified: tubiVerified, fraud: tubiFraud },
    };
  }, [scans, filterKey]);

  const walletCards = useMemo(() => {
    const publisherRows = PUBLISHERS.map((pubName) =>
      getPublisherRowData(
        pubName,
        dayStats.tubiStats,
        editableRates,
        editableCpcv,
      ),
    );
    const tubiRow = publisherRows.find((r) => r.isTubi);
    const totalVerified = publisherRows.reduce(
      (sum, r) => sum + (Number(r.verified) || 0),
      0,
    );
    const avgConversionRate = (() => {
      const vals = publisherRows.map((r) => Number(r.conversionRate) || RATE_DEFAULT);
      const avg = vals.reduce((a, b) => a + b, 0) / (vals.length || 1);
      return `${avg.toFixed(2)}%`;
    })();
    const avgCpvc = (() => {
      const vals = publisherRows.map((r) => Number(r.appliedCpcv) || 5);
      const avg = vals.reduce((a, b) => a + b, 0) / (vals.length || 1);
      return `$${Math.round(avg)}`;
    })();
    const headerCpcv = (() => {
      const raw = editableCpcv?.Tubi;
      if (raw === undefined || raw === null || String(raw).trim() === "") return 5;
      const n = Number(raw);
      return Number.isNaN(n) ? 5 : Math.max(RATE_MIN, Math.min(RATE_MAX, n));
    })();
    const todayActivity = `$${Math.round(dayStats.tubiStats.verified * headerCpcv).toLocaleString("en-US")}`;

    return [
      { label: "Total Publishers", value: String(dayStats.publishers) },
      {
        label: "Total Pause Opportunities",
        value: tubiRow?.pauseCell || "0",
      },
      {
        label: "Total Verified Conversions",
        value: totalVerified.toLocaleString(),
      },
      {
        label: "Total Fraud Detected",
        value: String(dayStats.tubiStats.fraud || 0),
      },
      { label: "Today's Activity", value: todayActivity },
      {
        label: "Pending Verifications",
        value: dayStats.pending.toLocaleString(),
      },
      { label: "Average Conversion Rate", value: avgConversionRate },
      { label: "Average CPVC", value: avgCpvc },
    ];
  }, [dayStats, editableRates, editableCpcv]);

  const attentionRows = [
    {
      metric: "A2AR",
      description: "Attention to Action Rate",
      range: "0.01-4.50  %",
      performance: "Exceptional",
      result: "5.34%",
      tipTitle: "Attention-to-Action Rate (A2AR)",
      tipBody:
        "Measures the percentage of a QR opportunities a viewer converts following exposure to the QR code.",
    },
    {
      metric: "ARV",
      description: "Attention Response Velocity",
      range: "1.5-20  sec",
      performance: "Fast",
      result: "6.2 sec",
      tipTitle: "Attention Response Velocity (ARV)",
      tipBody:
        "Measures the immediacy of viewer response speed at which attention becomes action",
    },
    {
      metric: "ACI",
      description: "Attention Composite Index",
      range: "1-5  avg",
      performance: "Excellent",
      result: "4.5",
      tipTitle: "Attention Composite Index (ACI)",
      tipBody:
        "Combines the results from both the A2AR and ARV that provides a composite assessment of the quality of the attention.",
    },
  ];

  const handlePrint = () => {
    const existing = document.getElementById("es-print-iframe");
    if (existing) existing.remove();

    const origin = window.location.origin;
    const vcCells = [
      ["Publishers", String(dayStats.publishers)],
      ["Total Timestamps Received", String(dayStats.totalTimestamps)],
      ["QR Scan ID's", String(dayStats.qrIds)],
      ["Destinations Rendered", String(dayStats.destinationsRendered)],
      ["Destinations Converted", String(dayStats.destinationsConverted)],
      ["Invalid Traffic Detected", String(dayStats.invalid)],
      ["Verified Timestamp Conversions", String(dayStats.verified)],
    ];
    const vcHtml = `<thead><tr>${vcCells
      .map(([label]) => `<th>${label}</th>`)
      .join("")}</tr></thead><tbody><tr>${vcCells
      .map(([, value]) => `<td>${value}</td>`)
      .join("")}</tr></tbody>`;
    const aaHtml = attentionRows
      .map(
        (row) =>
          `<tr><td>${row.metric}</td><td>${row.description}</td><td>${row.range}</td><td>${row.performance}</td><td>${row.result}</td></tr>`,
      )
      .join("");
    const walletHtml = `<thead><tr>${walletCards
      .map((card) => `<th>${card.label}</th>`)
      .join("")}</tr></thead><tbody><tr>${walletCards
      .map((card) => `<td>${card.value}</td>`)
      .join("")}</tr></tbody>`;

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Executive Summary ${headerDate}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: Aptos, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: #ffffff;
      color: #1f2937;
    }
    .page { width: 100%; }
    .topbar {
      background: #0c2a4d;
      color: #ffffff;
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      padding: 8px 16px;
      min-height: 64px;
    }
    .topbar img { height: 52px; width: auto; }
    .title-wrap { text-align: center; }
    .title { font-family: Inter, -apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", sans-serif; font-size: clamp(26px, 3.2vw, 32px); font-weight: 700; letter-spacing: 0.5px; line-height: 1.15; }
    .date { font-family: Inter, -apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", sans-serif; font-size: clamp(15px, 1.8vw, 17px); font-weight: 600; margin-top: 4px; letter-spacing: 0.4px; line-height: 1.2; }
    .live { text-align: right; }
    .live-label { font-family: Aptos, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; font-size: 11px; font-weight: 700; letter-spacing: 0.5px; display: block; }
    .live-time { font-size: 14px; font-weight: 700; }
    .gold { height: 6px; background: #f5b323; }
    .head {
      background: #cfd3d8;
      text-align: center;
      padding: 10px 16px;
    }
    .htitle { font-family: Inter, -apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", sans-serif; font-size: clamp(16px, 2.5vw, 20px); font-weight: 700; letter-spacing: 0.5px; color: #1b4e7e; line-height: 1.2; }
    .hsub { font-family: Aptos, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; font-size: 16px; font-weight: 400; color: #000; margin-top: 2px; }
    .panel { background: #ffffff; padding: 8px 0; }
    .grid4, .grid8 { display: grid; text-align: center; gap: 8px; background: #e8e8e8; padding: 12px 24px; }
    .grid4 { grid-template-columns: repeat(4, 1fr); }
    .grid8 { grid-template-columns: repeat(8, 1fr); }
    .lbl { font-size: 13px; font-weight: 700; letter-spacing: 0.6px; color: #000; margin-bottom: 8px; }
    .val { font-size: 20px; font-weight: 400; color: #000; }
    .wlbl { font-size: 12px; font-weight: 700; color: #000; line-height: 1.2; margin-bottom: 4px; }
    .wval { font-size: 14px; font-weight: 700; color: #000; }
    table { width: 100%; border-collapse: separate; border-spacing: 0 10px; }
    th, td { text-align: left; font-size: 14px; padding: 8px 16px; white-space: nowrap; background: #e8e8e8; }
    th { font-weight: 700; font-family: Aptos, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    td { font-weight: 400; }
    td:nth-child(4) { font-weight: 700; }
    th:last-child, td:last-child { text-align: right; }
    table.metric th, table.metric td { text-align: center; white-space: normal; }
    table.metric th:last-child, table.metric td:last-child { text-align: center; }
    table.metric td { font-weight: 400; }
    @media print {
      @page { size: A4 landscape; margin: 8mm; }
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    }
  </style>
</head>
<body>
  <div class="page">
    <div class="topbar">
      <div><img src="${origin}/logo.png" alt="iPause Ledger" /></div>
      <div class="title-wrap">
        <div class="title">Executive Summary</div>
        <div class="date">${headerDate}</div>
      </div>
      <div class="live">
        <span class="live-label">LIVE UPDATES</span>
        <span class="live-time">${liveTime}</span>
      </div>
    </div>
    <div class="gold"></div>
    <div class="head"><div class="htitle">VERIFIED CONVERSIONS</div></div>
    <div class="panel"><table class="metric">${vcHtml}</table></div>
    <div class="gold"></div>
    <div class="head">
      <div class="htitle">ATTENTION ASSURANCE</div>
      <div class="hsub">Aggregated From ${dayStats.verified} Verified Conversions</div>
    </div>
    <div class="panel">
      <table>
        <thead>
          <tr>
            <th>Metric</th>
            <th>Description of Metric</th>
            <th>QR Conversion Range</th>
            <th>Performance Analysis</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>${aaHtml}</tbody>
      </table>
    </div>
    <div class="gold"></div>
    <div class="head"><div class="htitle">WALLET RECONCILIATION</div></div>
    <div class="panel"><table class="metric">${walletHtml}</table></div>
    <div class="gold"></div>
  </div>
</body>
</html>`;

    const iframe = document.createElement("iframe");
    iframe.id = "es-print-iframe";
    iframe.setAttribute("aria-hidden", "true");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);
    const doc = iframe.contentDocument;
    doc.open();
    doc.write(html);
    doc.close();
    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => iframe.remove(), 1000);
    }, 400);
  };

  return (
    <div className="es-page">
      <header className="es-topbar">
        <video className="es-topbar-video" autoPlay loop muted playsInline>
          <source src="/background.mp4" type="video/mp4" />
        </video>
        <div className="es-topbar-overlay" />
        <div className="es-topbar-inner">
          <div className="es-brand">
            <img src="/logo.png" alt="iPause Ledger" className="es-logo" />
          </div>
          <div className="es-title-wrap">
            <div className="es-title">Executive Performance Summary</div>
            <div className="es-date">{headerDate}</div>
          </div>
          <div className="es-right">
            <button
              type="button"
              className="es-icon-btn"
              aria-label="Back"
              onClick={() => navigate("/dashboard")}
            >
              <img src="/back1.png" alt="" className="es-back-img" />
            </button>
            <div className="es-search-wrap" ref={calendarRef}>
              <button
                type="button"
                className="es-icon-btn"
                aria-label="Select date"
                onClick={openCalendar}
              >
                <img src="/essearch.png" alt="" className="es-search-img" />
              </button>
            </div>
            <div className="es-live">
              <span className="es-live-label">LIVE UPDATES</span>
              <span className="es-live-time">{liveTime}</span>
            </div>
            <button
              type="button"
              className="es-icon-btn"
              aria-label="Print"
              onClick={handlePrint}
            >
              <Printer size={28} className="es-print-icon" />
            </button>
          </div>
        </div>
      </header>
      {calendarOpen &&
        createPortal(
          <div
            ref={dropdownRef}
            className="es-calendar-dropdown"
            style={{ top: calPos.top, left: calPos.left }}
          >
            <div className="es-calendar-header">
              <button type="button" className="es-calendar-nav" onClick={prevMonth}>
                ‹
              </button>
              <span className="es-calendar-month">
                {MONTH_NAMES[viewMonth]} {viewYear}
              </span>
              <button type="button" className="es-calendar-nav" onClick={nextMonth}>
                ›
              </button>
            </div>
            <div className="es-calendar-weekdays">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                <div key={d} className="es-calendar-weekday">
                  {d}
                </div>
              ))}
            </div>
            <div className="es-calendar-grid">
              {calendarDays.map((day, i) => (
                <button
                  key={i}
                  type="button"
                  className={`es-calendar-day${isSameDay(day) ? " selected" : ""}${isToday(day) ? " today" : ""}`}
                  disabled={!day}
                  onClick={() => day && pickDate(day)}
                >
                  {day || ""}
                </button>
              ))}
            </div>
          </div>,
          document.body,
        )}
      <div className="es-gold-bar" />

      <div className="es-body">
        <section className="es-section">
          <div className="es-section-head">
            <button
              type="button"
              className="es-exit"
              onClick={goVerifiedConversions}
              aria-label="Verified QR Conversions"
            >
              <img src="/exit.png" alt="" />
            </button>
            <div className="es-section-titles">
              <div className="es-section-title">VERIFIED CONVERSIONS</div>
            </div>
          </div>
          <div className="es-panel es-panel-aa">
            <table className="es-aa-table es-metric-table">
              <colgroup>
                <col style={{ width: "12%" }} />
                <col style={{ width: "16%" }} />
                <col style={{ width: "12%" }} />
                <col style={{ width: "14%" }} />
                <col style={{ width: "14%" }} />
                <col style={{ width: "14%" }} />
                <col style={{ width: "18%" }} />
              </colgroup>
              <thead>
                <tr>
                  <th>Publishers</th>
                  <th>Total Timestamps Received</th>
                  <th>QR Scan ID&apos;s</th>
                  <th>Destinations Rendered</th>
                  <th>Destinations Converted</th>
                  <th>Invalid Traffic Detected</th>
                  <th>Verified Timestamp Conversions</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{dayStats.publishers}</td>
                  <td>{dayStats.totalTimestamps}</td>
                  <td>{dayStats.qrIds}</td>
                  <td>{dayStats.destinationsRendered}</td>
                  <td>{dayStats.destinationsConverted}</td>
                  <td>{dayStats.invalid}</td>
                  <td>{dayStats.verified}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="es-gold-bar" />
        </section>

        <section className="es-section">
          <div className="es-section-head">
            <button
              type="button"
              className="es-exit"
              onClick={goAttentionAssurance}
              aria-label="Attention Assurance"
            >
              <img src="/exit.png" alt="" />
            </button>
            <div className="es-section-titles">
              <div className="es-section-title es-tip">
                ATTENTION ASSURANCE
                <span className="es-tip-bubble">
                  <span className="es-tip-title">Attention Assurance</span>
                  <span className="es-tip-body">
                    Provides three metrics on attention performance in relation to QR code conversions
                  </span>
                </span>
              </div>
              <div className="es-section-sub">
                Aggregated From {dayStats.verified} Verified Conversions
              </div>
            </div>
          </div>
          <div className="es-panel es-panel-aa">
            <table className="es-aa-table es-aa-attention">
              <colgroup>
                <col style={{ width: "10%" }} />
                <col style={{ width: "22%" }} />
                <col style={{ width: "18%" }} />
                <col style={{ width: "25%" }} />
                <col style={{ width: "25%" }} />
              </colgroup>
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>Description of Metric</th>
                  <th>QR Conversion Range</th>
                  <th>Performance Analysis</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {attentionRows.map((row) => (
                  <tr key={row.metric}>
                    <td>{row.metric}</td>
                    <td>
                      <span className="es-tip">
                        {row.description}
                        <span className="es-tip-bubble">
                          <span className="es-tip-title">{row.tipTitle}</span>
                          <span className="es-tip-body">{row.tipBody}</span>
                        </span>
                      </span>
                    </td>
                    <td>{row.range}</td>
                    <td>{row.performance}</td>
                    <td>{row.result}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="es-gold-bar" />
        </section>

        <section className="es-section">
          <div className="es-section-head">
            <button
              type="button"
              className="es-exit"
              onClick={goWalletActivity}
              aria-label="Wallet Reconciliation"
            >
              <img src="/exit.png" alt="" />
            </button>
            <div className="es-section-titles">
              <div className="es-section-title">WALLET RECONCILIATION</div>
            </div>
          </div>
          <div className="es-panel es-panel-aa">
            <table className="es-aa-table es-metric-table es-wallet-table">
              <colgroup>
                <col style={{ width: "12.5%" }} />
                <col style={{ width: "12.5%" }} />
                <col style={{ width: "12.5%" }} />
                <col style={{ width: "12.5%" }} />
                <col style={{ width: "12.5%" }} />
                <col style={{ width: "12.5%" }} />
                <col style={{ width: "12.5%" }} />
                <col style={{ width: "12.5%" }} />
              </colgroup>
              <thead>
                <tr>
                  {walletCards.map((card) => (
                    <th key={card.label}>{card.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {walletCards.map((card) => (
                    <td key={card.label}>{card.value}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <div className="es-gold-bar" />
        </section>
      </div>
    </div>
  );
};

export default ExecutiveSummary;
