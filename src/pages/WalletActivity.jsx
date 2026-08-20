import React, { useEffect, useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, X, Printer, Lock, Smartphone, CheckCircle } from "lucide-react";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import api from "../services/api";
import "./WalletActivity.css";
import { QueueContext } from "../context/QueueContext";

// Pie Chart using SVG
const PieChart = () => {
  const data = [
    { label: "Publisher", value: 40, color: "#ffffff", textColor: "#1e293b" },
    {
      label: "iPause Platform",
      value: 35,
      color: "#c8d8e8",
      textColor: "#1e293b",
    },
    {
      label: "iVPP Creative",
      value: 15,
      color: "#a0b8cc",
      textColor: "#1e293b",
    },
    { label: "Ad Agency", value: 10, color: "#d8e4ec", textColor: "#1e293b" },
  ];

  const total = 100;
  const cx = 130,
    cy = 130,
    r = 110;
  let cumulative = 0;

  const slices = data.map((d) => {
    const startAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;
    cumulative += d.value;
    const endAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = d.value > 50 ? 1 : 0;
    const midAngle = startAngle + (endAngle - startAngle) / 2;
    const lx = cx + r * 0.62 * Math.cos(midAngle);
    const ly = cy + r * 0.62 * Math.sin(midAngle);
    return {
      ...d,
      path: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`,
      lx,
      ly,
      startAngle,
      endAngle,
    };
  });

  return (
    <svg width="280" height="270" viewBox="0 0 260 260">
      <defs>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#00000033" />
        </filter>
      </defs>
      {slices.map((s, i) => (
        <g key={i}>
          <path
            d={s.path}
            fill={s.color}
            stroke="#888"
            strokeWidth="1.5"
            filter="url(#shadow)"
          />
          <text
            x={s.lx}
            y={s.ly - 5}
            textAnchor="middle"
            fontSize="8"
            fontWeight="600"
            fill={s.textColor}
          >
            {s.label}
          </text>
          <text
            x={s.lx}
            y={s.ly + 8}
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={s.textColor}
          >
            {s.value}%
          </text>
        </g>
      ))}
    </svg>
  );
};

const leftFees = [
  { label: "DSP FEES", value: "No DSP Fees Applied" },
  { label: "SSP FEES", value: "No SSP Fees Applied" },
  { label: "AD EXCHANGE FEES", value: "No Ad Exchange Fees Applied" },
  { label: "AD SERVER FEES", value: "No Ad Server Fees Applied" },
  {
    label: "AUDIENCE TARGETING FEES",
    value: "No Audience Targeting Fees Applied",
  },
  { label: "DATA ONBOARDING FEES", value: "No Onboarding Fees Applied" },
  { label: "FRAUD DETECTION FEES", value: "No Fraud Detection Fees Applied" },
];

const rightFees = [
  { label: "MEASUREMENT FEES", value: "No Measurement Fees Applied" },
  { label: "ATTRIBUTION FEES", value: "No Attribution Fees Applied" },
  { label: "VIEWABILITY FEES", value: "No Viewability Fees Applied" },
  { label: "PROGRAMMATIC FEES", value: "No Programmatic Fees Applied" },
  { label: "AI OPTIMIZATION FEES", value: "No AI Optimization Fees Applied" },
  {
    label: "VENDOR VERIFICATION FEES",
    value: "No Vendor Verification Fees Applied",
  },
  { label: "CREATIVE AD TECH FEES", value: "No Creative Ad Fees Applied" },
];

const PUBLISHERS = [
  "Tubi",
  "Roku Channel",
  "Samsung TV +",
  "LG Channel",
  "Netflix",
  "Disney +",
];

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

export default function WalletActivity() {
  const {
    setActiveTab,
    setWalletReportData,
    setBreadcrumbOverride,
    selectedDate,
  } = useContext(QueueContext);
  const navigate = useNavigate();
  const WALLET_ACCESS_STORAGE_KEY = "ipauseads-wallet-access-verified";
  const ADFUNDS_STORAGE_KEY = "ipauseads-addfunds-selection";
  const RATES_STORAGE_KEY = "ipauseads-wallet-rates";
  const RATES_MAX_STORAGE_KEY = "ipauseads-wallet-ratesmax";
  const CPVC_STORAGE_KEY = "ipauseads-wallet-cpcv";
  const loadJson = (key) => {
    try {
      return JSON.parse(sessionStorage.getItem(key)) || {};
    } catch {
      return {};
    }
  };
  const loadAdFundsSelection = () => {
    try {
      return JSON.parse(sessionStorage.getItem(ADFUNDS_STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  };
  const [wallet, setWallet] = useState({
    balance: 0,
    brand: "",
    dailyCap: 0,
    costPerConversion: 0,
  });
  const [transactions, setTransactions] = useState([]);
  const [tubiStats, setTubiStats] = useState({ verified: 0, fraud: 0, prevDayVerified: 0 });
  const [loading, setLoading] = useState(true);
  const [showRevenueModal, setShowRevenueModal] = useState(false);
  const [selectedPublisher, setSelectedPublisher] = useState(null);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpPhone, setOtpPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpStep, setOtpStep] = useState("phone"); // 'phone' | 'code' | 'verified'
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [walletAccessVerified, setWalletAccessVerified] = useState(() => {
    try {
      return sessionStorage.getItem(WALLET_ACCESS_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [editableRates, setEditableRates] = useState(() => loadJson(RATES_STORAGE_KEY));
  const [editableRatesMax, setEditableRatesMax] = useState(() => loadJson(RATES_MAX_STORAGE_KEY));
  const [editableCpcv, setEditableCpcv] = useState(() => loadJson(CPVC_STORAGE_KEY));

  // Strings are clamped live to [0.05,10] so out-of-range values can never be
  // displayed or persisted (empty/zero-prefix strings are allowed while typing).
  const RATE_MIN = 0.05;
  const RATE_MAX = 10;
  const clampRateString = (raw) => {
    const s = String(raw ?? "").replace(/[^\d.]/g, "").trim();
    if (s === "") return "";
    const n = Number(s);
    if (Number.isNaN(n)) return s;
    if (n > RATE_MAX) return String(RATE_MAX);
    const stillTypingLow =
      s.endsWith(".") || /^0+\.?0*$/.test(s) || /^\.0*$/.test(s);
    if (n < RATE_MIN && !stillTypingLow) return String(RATE_MIN);
    return s;
  };

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(RATES_STORAGE_KEY, JSON.stringify(editableRates));
      sessionStorage.setItem(RATES_MAX_STORAGE_KEY, JSON.stringify(editableRatesMax));
      sessionStorage.setItem(CPVC_STORAGE_KEY, JSON.stringify(editableCpcv));
    } catch {
      // ignore storage errors
    }
  }, [editableRates, editableRatesMax, editableCpcv]);

  const isWideScreen = windowWidth >= 800;
  const headingScale = Math.max(
    0.5,
    Math.min(1, (windowWidth - 800) / 400),
  );

  useEffect(() => {
    setActiveTab("wallet");
    setBreadcrumbOverride(null);
    return () => setActiveTab(null);
  }, [setActiveTab, setBreadcrumbOverride]);

  useEffect(() => {
    setWalletReportData({
      wallet,
      transactions,
    });
  }, [wallet, transactions, setWalletReportData]);

  useEffect(() => {
    fetchWalletData();
  }, []);

  useEffect(() => {
    fetchTubiStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  const fetchWalletData = async () => {
    try {
      setLoading(true);
      const [walletRes, transactionsRes] = await Promise.all([
        api.get("/api/wallet"),
        api.get("/api/wallet/transactions"),
      ]);

      setWallet(
        walletRes.data.wallet || {
          balance: 0,
          brand: "",
          dailyCap: 0,
          costPerConversion: 0,
        },
      );
      setTransactions(transactionsRes.data.transactions || []);
    } catch (error) {
      console.error("Error fetching wallet data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Real Tubi stats mirroring the Executive Summary source of truth
  // (/analytics/scans + the same within-the-minute duplicate rule).
  const fetchTubiStats = async () => {
    try {
      const res = await api.get(
        "/analytics/scans?limit=1000&sortBy=timestamp&sortOrder=desc",
      );
      const rawScans = res.data?.scans || [];
      const today = new Date();
      const filterDate = selectedDate || today;

      // Duplicate marking: same hashedIp scanning the same qrId within 60s.
      const countVerifiedForDate = (date) => {
        const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
        const dayRaw = rawScans.filter((s) => {
          if (!s.timestamp) return false;
          const d = new Date(s.timestamp);
          return (
            `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}` === key
          );
        });

        const minuteGroupMap = new Map();
        dayRaw.forEach((s, idx) => {
          const user = s.hashedIp || s.ip || "unknown";
          const qr = s.qrId || "Unknown";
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

        let verified = 0;
        let fraud = 0;
        dayRaw.forEach((s, idx) => {
          const pub = (s.publisher || "Unknown").split("/")[0].trim().toLowerCase();
          if (pub !== "tubi") return;
          const dup = minuteDupIdx.has(idx) || !!s.duplicate;
          if (dup) {
            fraud += 1;
            return;
          }
          verified += 1;
        });
        return { verified, fraud };
      };

      const todayStats = countVerifiedForDate(filterDate);
      const prevDate = new Date(filterDate);
      prevDate.setDate(prevDate.getDate() - 2);
      const prevDayStats = countVerifiedForDate(prevDate);
      setTubiStats({
        verified: todayStats.verified,
        fraud: todayStats.fraud,
        prevDayVerified: prevDayStats.verified,
      });
    } catch (error) {
      console.error("Error fetching Tubi stats:", error);
    }
  };

  const handleRevenuePrint = () => {
    // Generate pie chart SVG paths matching the React PieChart component exactly
    const pieData = [
      { label: "Publisher", value: 40, color: "#ffffff" },
      { label: "iPause Platform", value: 35, color: "#c8d8e8" },
      { label: "iVPP Creative", value: 15, color: "#a0b8cc" },
      { label: "Ad Agency", value: 10, color: "#d8e4ec" },
    ];
    const cx = 130,
      cy = 130,
      r = 110;
    let cumulative = 0;
    const slices = pieData.map((d) => {
      const startAngle = (cumulative / 100) * 2 * Math.PI - Math.PI / 2;
      cumulative += d.value;
      const endAngle = (cumulative / 100) * 2 * Math.PI - Math.PI / 2;
      const x1 = cx + r * Math.cos(startAngle);
      const y1 = cy + r * Math.sin(startAngle);
      const x2 = cx + r * Math.cos(endAngle);
      const y2 = cy + r * Math.sin(endAngle);
      const largeArc = d.value > 50 ? 1 : 0;
      const midAngle = startAngle + (endAngle - startAngle) / 2;
      const lx = cx + r * 0.62 * Math.cos(midAngle);
      const ly = cy + r * 0.62 * Math.sin(midAngle);
      return {
        ...d,
        path: `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`,
        lx: lx.toFixed(2),
        ly: ly.toFixed(2),
      };
    });

    const pieSVG = `
      <svg width="280" height="270" viewBox="0 0 260 260" xmlns="http://www.w3.org/2000/svg">
        ${slices
        .map(
          (s) => `
          <path d="${s.path}" fill="${s.color}" stroke="#888" stroke-width="1.5" />
          <text x="${s.lx}" y="${(parseFloat(s.ly) - 5).toFixed(2)}" text-anchor="middle" font-size="8" font-weight="600" fill="#1e293b" font-family="Aptos, sans-serif">${s.label}</text>
          <text x="${s.lx}" y="${(parseFloat(s.ly) + 8).toFixed(2)}" text-anchor="middle" font-size="11" font-weight="800" fill="#1e293b" font-family="Aptos, sans-serif">${s.value}%</text>
        `,
        )
        .join("")}
      </svg>
    `;

    const printHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Revenue Distribution Details</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { background: white; font-family: 'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 20px; }
            @media print {
              @page { margin: 10mm; size: A4 landscape; }
              body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
            .header { margin-bottom: 12px; }
            .header h1 { font-size: 22px; font-weight: 700; color: #0f172a; margin: 10px 0; }
            .header-line { height: 3px; background-color: #112c4e; width: 100%; }
            .header-yellow-line { height: 3px; background-color: #fbbf24; width: 100%; }
            .header p { font-size: 11px; color: #64748b; }
            .content { display: flex; gap: 30px; margin-top: 16px; }
            .fees-section { flex: 1.1; }
            .fees-title { font-size: 16px; font-weight: 700; color: #112c4e; margin-bottom: 14px; text-align: center; font-family: 'Aptos', sans-serif; }
            .fees-grid { display: flex; gap: 24px; }
            .fees-col { flex: 1; display: flex; flex-direction: column; gap: 14px; }
            .fee-label { font-size: 10px; font-weight: 800; color: #0f172a; text-transform: uppercase; margin-bottom: 3px; }
            .fee-value { font-size: 11px; color: #374151; }
            .chart-section { flex: 0.85; text-align: center; }
            .chart-title { font-size: 16px; font-weight: 700; color: #0f172a; margin-bottom: 4px; font-family: 'Aptos', sans-serif; }
            .chart-subtitle { font-size: 16px; font-weight: 700; color: #0f172a; margin-bottom: 12px; font-family: 'Aptos', sans-serif; }
            .footer { margin-top: 24px; padding-top: 12px; border-top: 3px solid #fbbf24; font-size: 10px; color: #94a3b8; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="header-line"></div>
            <h1>Revenue Distribution Details</h1>
            <div class="header-line"></div>
            <div style="height:8px;"></div>
            <div class="header-yellow-line"></div>
            <p style="margin-top:8px;">Generated on ${new Date().toLocaleString()}</p>
          </div>

          <div class="content">
            <div class="fees-section">
              <div class="fees-title">FEES NOT APPLIED</div>
              <div class="fees-grid">
                <div class="fees-col">
                  ${leftFees
        .map(
          (fee) => `
                    <div>
                      <div class="fee-label">${fee.label}</div>
                      <div class="fee-value">${fee.value}</div>
                    </div>
                  `,
        )
        .join("")}
                </div>
                <div class="fees-col">
                  ${rightFees
        .map(
          (fee) => `
                    <div>
                      <div class="fee-label">${fee.label}</div>
                      <div class="fee-value">${fee.value}</div>
                    </div>
                  `,
        )
        .join("")}
                </div>
              </div>
              <div style="margin-top: 18px; text-align: center;">
                <div class="fee-label">PRINCIPAL MEDIA APPLIED</div>
                <div class="fee-value">No Principal Media Applied</div>
              </div>
            </div>

            <div class="chart-section">
              <div class="chart-title">CPVC Transparent Distribution</div>
              <div class="chart-subtitle">$5.00 – $8.00</div>
              ${pieSVG}
            </div>
          </div>

          <div class="footer">
            <p>iPause Ads — Revenue Distribution Details</p>
            <p>Generated ${new Date().toLocaleString()}</p>
          </div>
        </body>
      </html>
    `;

    const existingIframe = document.getElementById("print-iframe");
    if (existingIframe) existingIframe.remove();

    const iframe = document.createElement("iframe");
    iframe.id = "print-iframe";
    iframe.style.position = "fixed";
    iframe.style.top = "-9999px";
    iframe.style.left = "-9999px";
    iframe.style.width = "1px";
    iframe.style.height = "1px";
    iframe.style.border = "none";
    iframe.style.opacity = "0";
    document.body.appendChild(iframe);

    iframe.contentDocument.open();
    iframe.contentDocument.write(printHTML);
    iframe.contentDocument.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => {
        iframe.remove();
      }, 1000);
    }, 500);
  };

  const handleSendOtp = async () => {
    setOtpError("");
    if (!otpPhone.trim()) {
      setOtpError("Please enter a phone number.");
      return;
    }
    setOtpLoading(true);
    try {
      const res = await api.post("/api/otp/send", {
        phoneNumber: otpPhone.trim(),
      });
      if (res.data.success) {
        setOtpStep("code");
      } else {
        setOtpError(res.data.message || "Failed to send OTP.");
      }
    } catch (err) {
      setOtpError(
        err.response?.data?.message || "Failed to send OTP. Please try again.",
      );
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setOtpError("");
    if (!otpCode.trim()) {
      setOtpError("Please enter the verification code.");
      return;
    }
    setOtpLoading(true);
    try {
      const res = await api.post("/api/otp/verify", {
        phoneNumber: otpPhone.trim(),
        code: otpCode.trim(),
      });
      if (res.data.success) {
        setOtpStep("verified");
        setWalletAccessVerified(true);
        try {
          sessionStorage.setItem(WALLET_ACCESS_STORAGE_KEY, "true");
        } catch {
          // ignore storage errors
        }
      } else {
        setOtpError(res.data.message || "Invalid code.");
      }
    } catch (err) {
      setOtpError(
        err.response?.data?.message || "Verification failed. Please try again.",
      );
    } finally {
      setOtpLoading(false);
    }
  };

  useEffect(() => {
    if (otpStep === "verified") {
      const timer = setTimeout(() => setShowOtpModal(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [otpStep]);

  const addFundsSelection = loadAdFundsSelection();
  const beginningBalance =
    walletAccessVerified && addFundsSelection.amountValue
      ? addFundsSelection.amountValue
      : "";
  // Header Today's Activity now follows the editable tubi AVG. CPVC.
  const headerCpcv = (() => {
    const tubiName = PUBLISHERS.find((p) => p.trim().toLowerCase() === "tubi");
    if (!tubiName) return 5;
    const raw = editableCpcv[tubiName];
    if (raw === undefined || raw === null || String(raw).trim() === "") return 5;
    const n = Number(raw);
    return Number.isNaN(n) ? 5 : Math.max(RATE_MIN, Math.min(RATE_MAX, n));
  })();
  const todayActivity =
    walletAccessVerified && tubiStats.verified > 0
      ? `$${Math.round(tubiStats.verified * headerCpcv).toLocaleString("en-US")}`
      : "";
  // CLEARED FOR PAYMENT uses the 48h-old day, so it must NOT depend on
  // today's editable Conversion Rate — it uses the fixed base rate.
  const CLEARED_BASE_RATE = 5;
  const clearedForPayment =
    walletAccessVerified && tubiStats.prevDayVerified > 0
      ? `$${Math.round(tubiStats.prevDayVerified * CLEARED_BASE_RATE).toLocaleString("en-US")}`
      : "";
  const parseMoney = (s) => {
    if (!s) return 0;
    const n = parseFloat(String(s).replace(/[^0-9.]/g, ""));
    return Number.isFinite(n) ? n : 0;
  };
  const endBalance =
    walletAccessVerified && beginningBalance
      ? `$${Math.round(parseMoney(beginningBalance) - parseMoney(clearedForPayment)).toLocaleString("en-US")}`
      : "";

  if (loading) {
    return <div className="loading">Loading wallet activity...</div>;
  }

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
          {[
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
          ].map((card, index) => (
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
          <div style={{ display: "flex", flexShrink: 0, alignSelf: "center", marginTop: "5px" }}>
            <div className="secured-content">
              <div
                onClick={() => {
                  if (walletAccessVerified) {
                    navigate("/add-funds");
                  } else {
                    setOtpStep("phone");
                    setOtpPhone("");
                    setOtpCode("");
                    setOtpError("");
                    setShowOtpModal(true);
                  }
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  backgroundColor: "#0a192f",
                  width: "fit-content",
                  fontFamily: "sans-serif",
                  cursor: "pointer",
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
                      objectFit: "contain",
                      display: "block",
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
                  const isTubi =
                    pubName.trim().toLowerCase() === "tubi";
                  const isRoku = pubName.toLowerCase().includes("roku");
                  const verified = isTubi ? tubiStats.verified : 0;
                  const appliedCpcv = (() => {
                    const raw = editableCpcv[pubName];
                    if (raw === undefined || raw === null || String(raw).trim() === "") return 5;
                    const n = Number(raw);
                    return Number.isNaN(n) ? 5 : Math.max(RATE_MIN, Math.min(RATE_MAX, n));
                  })();
                  const minRate = (() => {
                    const raw = editableRates[pubName];
                    if (raw === undefined || raw === null || String(raw).trim() === "") return RATE_MIN;
                    const n = Number(raw);
                    return Number.isNaN(n) ? RATE_MIN : Math.max(RATE_MIN, Math.min(RATE_MAX, n));
                  })();
                  const maxRate = (() => {
                    const raw = editableRatesMax[pubName];
                    if (raw === undefined || raw === null || String(raw).trim() === "") return RATE_MAX;
                    const n = Number(raw);
                    return Number.isNaN(n) ? RATE_MAX : Math.max(RATE_MIN, Math.min(RATE_MAX, n));
                  })();
                  const pauseCell = isTubi
                    ? `${Math.round(verified / (minRate / 100)).toLocaleString()} - ${Math.round(
                        verified / (maxRate / 100)
                      ).toLocaleString()}`
                    : "";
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
                      <>
                        <span className="wallet-range-field">
                          <input
                            className="wallet-rate-input"
                            type="text"
                            inputMode="decimal"
                            value={editableRates[pubName] !== undefined ? editableRates[pubName] : "0.05"}
                            onChange={(e) => setEditableRates((prev) => ({ ...prev, [pubName]: clampRateString(e.target.value) }))}
                            onBlur={() => {
                              const raw = editableRates[pubName];
                              let n = parseFloat(raw);
                              if (!Number.isFinite(n) || raw === undefined || raw === null || String(raw).trim() === "") {
                                setEditableRates((prev) => {
                                  const next = { ...prev };
                                  delete next[pubName];
                                  return next;
                                });
                                return;
                              }
                              n = Math.max(RATE_MIN, Math.min(RATE_MAX, Math.min(n, maxRate)));
                              setEditableRates((prev) => ({ ...prev, [pubName]: n.toFixed(2) }));
                            }}
                          />
                          <span className="wallet-range-dash">-</span>
                          <input
                            className="wallet-rate-input"
                            type="text"
                            inputMode="decimal"
                            value={editableRatesMax[pubName] !== undefined ? editableRatesMax[pubName] : "10.00"}
                            onChange={(e) => setEditableRatesMax((prev) => ({ ...prev, [pubName]: clampRateString(e.target.value) }))}
                            onBlur={() => {
                              const raw = editableRatesMax[pubName];
                              let n = parseFloat(raw);
                              if (!Number.isFinite(n) || raw === undefined || raw === null || String(raw).trim() === "") {
                                setEditableRatesMax((prev) => {
                                  const next = { ...prev };
                                  delete next[pubName];
                                  return next;
                                });
                                return;
                              }
                              n = Math.max(RATE_MIN, Math.max(minRate, Math.min(RATE_MAX, n)));
                              setEditableRatesMax((prev) => ({ ...prev, [pubName]: n.toFixed(2) }));
                            }}
                          />
                        </span>
                        <span className="wallet-rate-suffix">%</span>
                      </>
                    ) : isRoku ? "[TBD]" : ""}
                  </td>
                  <td>
                    {isTubi ? (
                      <span className="wallet-cpcv-wrap">
                        <span className="wallet-cpcv-prefix">$</span>
                        <input
                          className="wallet-rate-input"
                          type="text"
                          inputMode="decimal"
                          value={editableCpcv[pubName] !== undefined ? editableCpcv[pubName] : appliedCpcv.toFixed(2)}
                          onChange={(e) => setEditableCpcv((prev) => ({ ...prev, [pubName]: clampRateString(e.target.value.replace(/^\$/, "")) }))}
                          onBlur={() => {
                            const raw = editableCpcv[pubName];
                            if (raw === undefined || raw === null || String(raw).trim() === "") return;
                            let n = parseFloat(raw);
                            if (!Number.isFinite(n)) return;
                            n = Math.max(RATE_MIN, Math.min(RATE_MAX, n));
                            setEditableCpcv((prev) => ({ ...prev, [pubName]: n.toFixed(2) }));
                          }}
                        />
                      </span>
                    ) : isRoku ? "[TBD]" : ""}
                  </td>
                  <td>{isTubi ? tubiStats.fraud.toLocaleString() : isRoku ? "[TBD]" : ""}</td>
                  <td className="revenue-distribution-cell">
                    <button
                      className="btn-view-details"
                      onClick={() => {
                        setSelectedPublisher(pubName);
                        setShowRevenueModal(true);
                      }}
                    >
                      <Eye size={9} strokeWidth={2} />
                      View Details
                    </button>
                  </td>
                </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      {/* OTP / Wallet Verification Modal */}
      {showOtpModal && (
        <div
          className="otp-modal-overlay"
          onClick={() => setShowOtpModal(false)}
        >
          <div className="otp-modal" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="otp-modal-header">
              <h2 className="otp-modal-title">Wallet Verification</h2>
              <button
                className="otp-close-btn"
                onClick={() => setShowOtpModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="otp-modal-divider"></div>

            {/* Body */}
            <div className="otp-modal-body">
              {otpStep === "phone" && (
                <>
                  <div className="otp-modal-icon">
                    <Lock size={40} color="#112c4e" strokeWidth={1.5} />
                  </div>
                  <p className="otp-modal-desc">
                    Enter your phone number to receive a one-time verification
                    code via SMS.
                  </p>
                  <label className="otp-label">Phone Number</label>
                  <PhoneInput
                    international
                    countryCallingCodeEditable={false}
                    defaultCountry="US"
                    value={otpPhone}
                    onChange={setOtpPhone}
                    disabled={otpLoading}
                    className="otp-input"
                  />
                  <p className="otp-hint">
                    Select your country and enter your phone number
                  </p>
                  {otpError && <div className="otp-error">{otpError}</div>}
                  <button
                    className="otp-submit-btn"
                    onClick={handleSendOtp}
                    disabled={otpLoading}
                  >
                    {otpLoading ? "Sending..." : "Send Verification Code"}
                  </button>
                </>
              )}

              {otpStep === "code" && (
                <>
                  <div className="otp-modal-icon">
                    <Smartphone size={40} color="#112c4e" strokeWidth={1.5} />
                  </div>
                  <p className="otp-modal-desc">
                    A 6-digit code was sent to <strong>{otpPhone}</strong>.
                    Enter it below.
                  </p>
                  <label className="otp-label">Verification Code</label>
                  <input
                    className="otp-input otp-input-code"
                    type="text"
                    placeholder="123456"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) =>
                      setOtpCode(e.target.value.replace(/\D/g, ""))
                    }
                    onKeyDown={(e) => e.key === "Enter" && handleVerifyOtp()}
                    disabled={otpLoading}
                    autoFocus
                  />
                  {otpError && <div className="otp-error">{otpError}</div>}
                  <button
                    className="otp-submit-btn"
                    onClick={handleVerifyOtp}
                    disabled={otpLoading}
                  >
                    {otpLoading ? "Verifying..." : "Verify Code"}
                  </button>
                  <button
                    className="otp-resend-btn"
                    onClick={() => {
                      setOtpStep("phone");
                      setOtpCode("");
                      setOtpError("");
                    }}
                  >
                    ← Change number / Resend
                  </button>
                </>
              )}

              {otpStep === "verified" && (
                <>
                  <div className="otp-modal-icon otp-success-icon">
                    <CheckCircle size={52} color="#15803d" strokeWidth={1.5} />
                  </div>
                  <p className="otp-modal-desc otp-success-text">
                    Wallet access verified successfully!
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Revenue Distribution Modal */}
      {showRevenueModal && (
        <div
          className="rd-modal-overlay"
          onClick={() => setShowRevenueModal(false)}
        >
          <div className="rd-modal" onClick={(e) => e.stopPropagation()}>
            {/* Left panel */}
            <div className="rd-modal-left">
              {/* Header */}
              <div className="rd-modal-header">
                <div
                  className="rd-modal-header-line"
                  style={{ marginTop: "12px" }}
                ></div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "12px 0",
                  }}
                >
                  <h2 className="rd-modal-title">
                    Revenue Distribution Details
                  </h2>
                  <button
                    className="rd-close-btn"
                    onClick={() => setShowRevenueModal(false)}
                  >
                    X
                  </button>
                </div>
                <div className="rd-modal-header-line"></div>
              </div>
              <div className="rd-header-divider"></div>

              {/* Body */}
              <div className="rd-modal-body">
                {/* Fees section */}
                <div className="rd-fees-section">
                  <h3 className="rd-fees-title">FEES NOT APPLIED</h3>
                  <div className="rd-fees-grid">
                    <div className="rd-fees-col">
                      {leftFees.map((fee) => (
                        <div key={fee.label} className="rd-fee-item">
                          <div className="rd-fee-label">{fee.label}</div>
                          <div className="rd-fee-value">{fee.value}</div>
                        </div>
                      ))}
                    </div>
                    <div className="rd-fees-col">
                      {rightFees.map((fee) => (
                        <div key={fee.label} className="rd-fee-item">
                          <div className="rd-fee-label">{fee.label}</div>
                          <div className="rd-fee-value">{fee.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* Principal Media - centered at bottom */}
                  <div className="rd-principal-media">
                    <div className="rd-fee-label">PRINCIPAL MEDIA APPLIED</div>
                    <div className="rd-fee-value">
                      No Principal Media Applied
                    </div>
                  </div>
                </div>

                {/* Chart section */}
                <div className="rd-chart-section">
                  <h3 className="rd-chart-title">
                    CPVC Transparent Distribution
                  </h3>
                  <div className="rd-chart-subtitle">$5.00 – $8.00</div>
                  <div className="rd-chart-wrapper">
                    <PieChart />
                  </div>
                </div>
              </div>
            </div>

            {/* Right panel - Report Builder */}
            <div
              style={{
                width: "280px",
                backgroundColor: "#112c4e",
                color: "#ffffff",
                display: "flex",
                flexDirection: "column",
                alignItems: "stretch",
                position: "relative",
                overflow: "hidden",
                flexShrink: 0,
              }}
            >
              {/* Background video */}
              <video
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  zIndex: 0,
                }}
                autoPlay
                loop
                muted
                playsInline
              >
                <source src="/background.mp4" type="video/mp4" />
              </video>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundColor: "rgba(17,44,78,0.15)",
                  zIndex: 1,
                  pointerEvents: "none",
                }}
              ></div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  position: "relative",
                  zIndex: 2,
                }}
              >
                {/* Logo */}
                <div
                  style={{
                    backgroundColor: "transparent",
                    padding: "12px 20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "12px",
                    position: "relative",
                    zIndex: 3,
                  }}
                >
                  <img
                    src="/logo.png"
                    alt="iPause Ads"
                    style={{ height: "80px", width: "auto" }}
                  />
                </div>

                {/* Report Builder Title */}
                <div
                  style={{
                    backgroundColor: "transparent",
                    padding: "12px 20px",
                    textAlign: "center",
                    borderBottom: "3px solid #fbbf24",
                    position: "relative",
                    zIndex: 3,
                  }}
                >
                  <div
                    style={{
                      fontSize: "16px",
                      fontWeight: "700",
                      color: "#ffffff",
                    }}
                  >
                    Report Builder
                  </div>
                </div>

                {/* Body */}
                <div
                  style={{
                    padding: "24px 20px 16px 20px",
                    backgroundColor: "transparent",
                    display: "flex",
                    flexDirection: "column",
                    position: "relative",
                    zIndex: 3,
                  }}
                >
                  {/* Counter */}
                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: "16px",
                    }}
                  >
                    <input
                      type="number"
                      value={1}
                      readOnly
                      style={{
                        width: "60px",
                        padding: "12px",
                        textAlign: "center",
                        border: "2px solid #ffffff",
                        borderRadius: "4px",
                        backgroundColor: "rgba(17,44,78,0.6)",
                        fontSize: "16px",
                        fontWeight: "600",
                        color: "#ffffff",
                      }}
                    />
                    <div
                      style={{
                        fontSize: "14px",
                        fontWeight: "600",
                        color: "#ffffff",
                      }}
                    >
                      of
                    </div>
                    <input
                      type="number"
                      value={1}
                      readOnly
                      style={{
                        width: "60px",
                        padding: "12px",
                        textAlign: "center",
                        border: "2px solid #ffffff",
                        borderRadius: "4px",
                        backgroundColor: "rgba(17,44,78,0.6)",
                        fontSize: "16px",
                        fontWeight: "600",
                        color: "#ffffff",
                      }}
                    />
                  </div>

                  {/* ADD TO REPORT */}
                  <button
                    className="btn-add-to-queue-modal"
                    style={{
                      marginBottom: "16px",
                      background: "transparent",
                      color: "#ffffff",
                      border: "2px solid #ffffff",
                      width: "100%",
                    }}
                  >
                    ADD TO REPORT
                  </button>

                  {/* Remove */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      marginBottom: "16px",
                      marginTop: "8px",
                    }}
                  >
                    <button
                      style={{
                        padding: "12px",
                        backgroundColor: "transparent",
                        color: "white",
                        border: "none",
                        cursor: "pointer",
                        fontSize: "13px",
                        fontWeight: "600",
                      }}
                    >
                      Remove
                    </button>
                  </div>

                  {/* Next / Back */}
                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      marginBottom: "16px",
                      justifyContent: "center",
                    }}
                  >
                    <button
                      style={{
                        padding: "12px",
                        backgroundColor: "transparent",
                        color: "white",
                        border: "none",
                        cursor: "pointer",
                        fontSize: "13px",
                        fontWeight: "600",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      Next{" "}
                      <span
                        style={{
                          backgroundColor: "#2d5a8c",
                          padding: "2px 8px",
                          borderRadius: "4px",
                          fontWeight: "900",
                          fontSize: "16px",
                        }}
                      >
                        →
                      </span>
                    </button>
                    <button
                      style={{
                        padding: "12px",
                        backgroundColor: "transparent",
                        color: "white",
                        border: "none",
                        cursor: "pointer",
                        fontSize: "13px",
                        fontWeight: "600",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <span
                        style={{
                          backgroundColor: "#2d5a8c",
                          padding: "2px 8px",
                          borderRadius: "4px",
                          fontWeight: "900",
                          fontSize: "16px",
                        }}
                      >
                        ←
                      </span>{" "}
                      Back
                    </button>
                  </div>

                  {/* Print */}
                  <button
                    onClick={handleRevenuePrint}
                    style={{
                      padding: "12px",
                      backgroundColor: "transparent",
                      color: "#ffffff",
                      border: "none",
                      cursor: "pointer",
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Printer size={28} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
