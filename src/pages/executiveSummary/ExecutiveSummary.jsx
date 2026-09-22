import React, { useContext, useEffect, useMemo, useState } from "react";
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

const loadJson = (key) => {
  try {
    return JSON.parse(sessionStorage.getItem(key)) || {};
  } catch {
    return {};
  }
};

const dateKey = (d) =>
  `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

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
  const { setActiveTab, selectedDate, todayScansCount } =
    useContext(QueueContext);
  const [liveTime, setLiveTime] = useState("");
  const [scans, setScans] = useState([]);
  const [a2arMetrics, setA2arMetrics] = useState(null);
  const [pendingVerification, setPendingVerification] = useState(0);
  const [editableRates] = useState(() => loadJson(RATES_STORAGE_KEY));
  const [editableCpcv] = useState(() => loadJson(CPVC_STORAGE_KEY));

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
    let cancelled = false;
    const load = async () => {
      try {
        const [scansRes, a2arRes] = await Promise.all([
          api.get("/analytics/scans?limit=1000&sortBy=timestamp&sortOrder=desc"),
          api.get("/api/a2ar/summary"),
        ]);
        if (cancelled) return;
        const rawScans = scansRes.data?.scans || [];
        setScans(rawScans);
        setA2arMetrics(a2arRes.data || null);

        const now = new Date();
        const startOfToday = new Date(now);
        startOfToday.setHours(0, 0, 0, 0);
        const startOfTwoDaysAgo = new Date(now);
        startOfTwoDaysAgo.setDate(startOfTwoDaysAgo.getDate() - 2);
        startOfTwoDaysAgo.setHours(0, 0, 0, 0);
        const pending = rawScans.filter((s) => {
          if (!s.timestamp) return false;
          const t = new Date(s.timestamp);
          if (t < startOfTwoDaysAgo || t >= startOfToday) return false;
          if (s.duplicate) return false;
          return !s.conversion;
        }).length;
        setPendingVerification(pending);
      } catch (err) {
        console.error("Failed to load executive summary:", err);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const goDashboard = () => navigate("/dashboard");

  const headerDate = (() => {
    const d = selectedDate ? new Date(selectedDate) : new Date();
    return `${d.getMonth() + 1}/${d.getDate()} ${d.getFullYear()}`;
  })();

  const dayStats = useMemo(() => {
    const filterDate = selectedDate ? new Date(selectedDate) : new Date();
    const key = dateKey(filterDate);
    const dayRaw = scans.filter((s) => {
      if (!s.timestamp) return false;
      return dateKey(new Date(s.timestamp)) === key;
    });
    const dupIdx = markMinuteDuplicates(dayRaw);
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
    let tubiVerified = 0;
    let tubiFraud = 0;
    dayRaw.forEach((s, idx) => {
      const dup = dupIdx.has(idx) || !!s.duplicate || !!s.isDuplicate;
      if (dup) invalid += 1;
      else verified += 1;
      const pub = (s.publisher || "Unknown").split("/")[0].trim().toLowerCase();
      if (pub !== "tubi") return;
      if (dup) tubiFraud += 1;
      else tubiVerified += 1;
    });
    return {
      publishers: uniquePublishers.size,
      invalid,
      qrIds: uniqueQr.size,
      verified,
      tubiStats: { verified: tubiVerified, fraud: tubiFraud },
    };
  }, [scans, selectedDate]);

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
    const todayActivity =
      dayStats.tubiStats.verified > 0
        ? `$${Math.round(dayStats.tubiStats.verified * headerCpcv).toLocaleString("en-US")}`
        : "$0";

    return [
      { label: "Total\nPublishers", value: "1" },
      {
        label: "Total\nPause Opportunities",
        value: tubiRow?.pauseCell || "0",
      },
      {
        label: "Total\nVerified Conversions",
        value: totalVerified.toLocaleString(),
      },
      {
        label: "Total\nFraud Detected",
        value: String(dayStats.tubiStats.fraud || 0),
      },
      { label: "Today's\nActivity", value: todayActivity },
      {
        label: "Pending\nVerifications",
        value: pendingVerification.toLocaleString(),
      },
      { label: "Average\nConversion Rate", value: avgConversionRate },
      { label: "Average\nCPVC", value: avgCpvc },
    ];
  }, [dayStats, editableRates, editableCpcv, pendingVerification]);

  const formatPct = (n) => {
    if (n === undefined || n === null || Number.isNaN(Number(n))) return "5.3 %";
    return `${Number(n).toFixed(1)} %`;
  };
  const formatSec = (n) => {
    if (n === undefined || n === null || Number.isNaN(Number(n))) return "6.2 sec";
    return `${Number(n).toFixed(1)} sec`;
  };
  const formatAvg = (n) => {
    if (n === undefined || n === null || Number.isNaN(Number(n))) return "4.50 avg";
    return `${Number(n).toFixed(2)} avg`;
  };

  const attentionRows = [
    {
      metric: "A2AR",
      description: "Attention to Action Rate",
      range: "0.01-4.50  %",
      performance: "Exceptional",
      result: formatPct(a2arMetrics?.a2ar?.percentage),
    },
    {
      metric: "ARV",
      description: "Attention Response Velocity",
      range: "1.5-20  sec",
      performance: "Fast",
      result: formatSec(a2arMetrics?.asv?.averageSeconds),
    },
    {
      metric: "ACI",
      description: "Attention Composite Index",
      range: "1-5  avg",
      performance: "Excellent",
      result: formatAvg(a2arMetrics?.aci?.score),
    },
  ];

  const aggregated = todayScansCount || dayStats.verified;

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
            <div className="es-title">Executive Summary</div>
            <div className="es-date">{headerDate}</div>
          </div>
          <div className="es-right">
            <button type="button" className="es-icon-btn" aria-label="Search">
              <img src="/essearch.png" alt="" className="es-search-img" />
            </button>
            <div className="es-live">
              <span className="es-live-label">LIVE UPDATES</span>
              <span className="es-live-time">{liveTime}</span>
            </div>
            <button
              type="button"
              className="es-icon-btn"
              aria-label="Print"
              onClick={() => window.print()}
            >
              <Printer size={28} className="es-print-icon" />
            </button>
          </div>
        </div>
      </header>
      <div className="es-gold-bar" />

      <div className="es-body">
        <section className="es-section">
          <div className="es-section-head">
            <button
              type="button"
              className="es-exit"
              onClick={goDashboard}
              aria-label="Back to dashboard"
            >
              <img src="/exit.png" alt="" />
            </button>
            <div className="es-section-titles">
              <div className="es-section-title">VERIFIED CONVERSIONS</div>
            </div>
          </div>
          <div className="es-panel">
            <div className="es-stats-grid">
              <div>
                <div className="es-stat-label">PUBLISHERS</div>
                <div className="es-stat-value">{dayStats.publishers || 1}</div>
              </div>
              <div>
                <div className="es-stat-label">INVALID TRAFFIC DETECTED</div>
                <div className="es-stat-value">{dayStats.invalid}</div>
              </div>
              <div>
                <div className="es-stat-label">QR CODE ID</div>
                <div className="es-stat-value">{dayStats.qrIds}</div>
              </div>
              <div>
                <div className="es-stat-label">VERIFIED TIMESTAMP CONVERSIONS</div>
                <div className="es-stat-value">{dayStats.verified}</div>
              </div>
            </div>
          </div>
          <div className="es-gold-bar" />
        </section>

        <section className="es-section">
          <div className="es-section-head">
            <button
              type="button"
              className="es-exit"
              onClick={goDashboard}
              aria-label="Back to dashboard"
            >
              <img src="/exit.png" alt="" />
            </button>
            <div className="es-section-titles">
              <div className="es-section-title">ATTENTION ASSURANCE</div>
              <div className="es-section-sub">
                Aggregated From {aggregated} Verified Conversions
              </div>
            </div>
          </div>
          <div className="es-panel">
            <table className="es-aa-table">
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
                    <td>{row.description}</td>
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
              onClick={goDashboard}
              aria-label="Back to dashboard"
            >
              <img src="/exit.png" alt="" />
            </button>
            <div className="es-section-titles">
              <div className="es-section-title">WALLET RECONCILIATION</div>
            </div>
          </div>
          <div className="es-panel">
            <div className="es-wallet-grid">
              {walletCards.map((card) => (
                <div key={card.label}>
                  <div className="es-wallet-label">
                    {card.label.split("\n").map((line) => (
                      <div key={line}>{line}</div>
                    ))}
                  </div>
                  <div className="es-wallet-value">{card.value}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="es-gold-bar" />
        </section>
      </div>
    </div>
  );
};

export default ExecutiveSummary;
