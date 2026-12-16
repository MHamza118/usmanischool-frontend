// src/pages/Dashboard.jsx
/* eslint-disable no-unused-vars, react-hooks/exhaustive-deps */
import React, { useEffect, useLayoutEffect, useState, useRef, useContext } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { QueueContext } from "../context/QueueContext";
import api from "../services/api";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import { getDeviceCategory } from "../utils/pauseDevice";
import { resolveQrVideoSrc } from "../utils/qrVideoSrc";
import {
  resolveAxeGenrePhoneSrc,
  axeGenrePhoneLabel,
} from "../utils/axeGenrePhoneSrc";
import ConversionsMainTable from "../components/Conversions/ConversionsMainTable";
import GuideAndInsights from "./GuideAndInsights/GuideAndInsights";
import "./SpotlightDashboard.css";
import {
  Archive,
  BarChart3,
  CheckCircle,
  Monitor,
  Pause,
  Printer,
  Settings,
  Tv2,
  Wallet,
  Zap,
} from "lucide-react";

//..
const InfoIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ verticalAlign: "middle" }}
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);

const normalizeStatusLabel = (label) =>
  (label || "N/A")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Settlement Details Status: Settled once 48h have passed since scan timestamp. */
const getSettlementStatus = (scan) => {
  if (scan?.isDuplicate) return "Repeat Scan Detected";
  const ts = scan?.timestamp ? new Date(scan.timestamp).getTime() : NaN;
  if (!Number.isFinite(ts)) return "Pending 48 hrs\nClearance";
  const MS_48H = 48 * 60 * 60 * 1000;
  return Date.now() - ts >= MS_48H ? "Settled" : "Pending 48 hrs\nClearance";
};

const formatTimestamp = (timestamp) => {
  if (!timestamp) return "N/A";
  try {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds} EST`;
  } catch (e) {
    return timestamp;
  }
};

// Build a readable location from stored geo data, dropping "Unknown" placeholders.
// iCloud Private Relay / VPN users can present a country-only IP (no city), so
// fall back city -> region -> country instead of surfacing "Unknown, US".
const buildLocation = (geo) => {
  if (!geo) return "Unknown Location";
  const city = geo.city && geo.city !== "Unknown" ? geo.city : "";
  const region = geo.region && geo.region !== "Unknown" ? geo.region : "";
  const country = geo.country && geo.country !== "Unknown" ? geo.country : "";
  if (!city && !region && !country) return "Unknown Location";
  if (city) return [city, country].filter(Boolean).join(", ");
  if (region) return [region, country].filter(Boolean).join(", ");
  return country;
};

/** Short Program filter label from backend QR / scan program strings. */
const toProgramFilterLabel = (raw) => {
  const s = String(raw || "").trim();
  if (!s || s === "(TBD)" || /^n\/a$/i.test(s)) return null;
  const lower = s.toLowerCase();
  if (lower.includes("z suite")) return "The Z Suite";
  if (lower.includes("big mood")) return "Big Mood";
  if (lower.includes("college basketball")) return "College Basketball";
  if (lower.includes("college football")) return "College Football";
  return (
    s
      .replace(/\s*\(S\)\s*\d+.*$/i, "")
      .replace(/\s*-\s*Promo$/i, "")
      .trim() || s
  );
};

const mergeProgramFilterOptions = (...lists) => {
  const preferred = [
    "The Z Suite",
    "Big Mood",
    "College Football",
    "College Basketball",
  ];
  const set = new Set();
  lists.flat().forEach((p) => {
    const label = toProgramFilterLabel(p);
    if (label) set.add(label);
  });
  const rest = [...set]
    .filter((p) => !preferred.includes(p))
    .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
  return [...preferred.filter((p) => set.has(p)), ...rest];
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
    Hulu: "/hulu.png",
    YouTube: "/youtube.png",
    "YouTube TV": "/youtube.png",
    "Prime Video": "/primeVideo.png",
    Netflix: "/netflix-logo-icon.svg",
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

function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    setQueueCount,
    setActiveTab: setContextActiveTab,
    activeTab,
    setPauseReportData,
    setSpotlightReportData,
    setConversionsReportData,
    setOnBackCallback,
    setBreadcrumbOverride,
    showInlineMessages,
    setShowInlineMessages,
    conversionsPage,
    setConversionsPage,
    conversionsTotalPages,
    setConversionsTotalPages,
    conversionsPageCount,
    setConversionsPageCount,
    totalScansCount,
    setTotalScansCount,
    todayScansCount,
    setTodayScansCount,
    setConversionsTotalCount,
    currentView,
    setCurrentView,
  } = useContext(QueueContext);
  const QUEUE_STORAGE_KEY = "ipauseads-queued-items";
  const VIEWED_BUTTONS_STORAGE_KEY = "ipauseads-viewed-buttons";

  // Helper function to parse device string and extract device type, OS, and browser
  const parseDeviceInfo = (deviceString) => {
    if (!deviceString) return { deviceType: "N/A", os: "N/A", browser: "N/A" };

    const parts = deviceString.split("/").map((p) => p.trim());

    let os = "N/A";
    let browser = "N/A";
    let deviceType = "N/A";

    if (parts[0].toLowerCase() === "mobile") {
      os = parts[1] || "N/A";
      browser = (parts[2] || "N/A").replace(/^Mobile\s+/, "");
      deviceType = "Mobile";
    } else {
      os = parts[0] || "N/A";
      browser = (parts[1] || "N/A").replace(/^Mobile\s+/, "");

      if (os.toLowerCase().includes("android")) {
        deviceType = "Mobile";
      } else if (os.toLowerCase().includes("ios")) {
        deviceType = "Mobile";
      } else if (
        os.toLowerCase().includes("windows") ||
        os.toLowerCase().includes("mac") ||
        os.toLowerCase().includes("linux")
      ) {
        deviceType = "Desktop";
      } else if (deviceType === "N/A") {
        deviceType = "Mobile";
      }
    }

    // Build a specific deviceType label for the Device field:
    //   Android scanned → "Android"
    //   iOS scanned → "iOS Safari" (or "iOS Chrome" etc.)
    //   Desktop → "Desktop / BrowserName"
    const browserClean = browser;
    let specificDevice = deviceType;
    const osLower = os.toLowerCase();
    if (osLower.includes("android")) {
      specificDevice = "Android";
    } else if (osLower.includes("ios")) {
      specificDevice = "iOS " + browserClean;
    } else if (deviceType === "Desktop") {
      specificDevice = "Desktop " + browserClean;
    } else if (deviceType === "Mobile") {
      specificDevice = os !== "N/A" ? os : "Mobile";
    }

    return {
      deviceType: specificDevice,
      os: os,
      browser: browserClean,
    };
  };

  const getPauseSource = (scan) => {
    if (!scan) return "N/A";
    const deviceString = typeof scan === "string" ? scan : scan.device;
    if (!deviceString) return "N/A";
    const info = parseDeviceInfo(deviceString);
    const os = String(info.os || "").toLowerCase();
    const type = String(info.deviceType || "").toLowerCase();
    if (os.includes("android")) return "Android";
    if (os.includes("ios")) return "iOS";
    if (
      os.includes("windows") ||
      os.includes("mac") ||
      os.includes("linux") ||
      type.includes("desktop")
    ) {
      return "Desktop";
    }
    return info.os !== "N/A" ? info.os : "N/A";
  };
  const getBrowserLabel = (scan) => {
    const deviceString = typeof scan === "string" ? scan : scan?.device;
    const raw = (
      parseDeviceInfo(deviceString).browser ||
      scan?.browser ||
      ""
    )
      .toString()
      .replace(/^Mobile\s+/i, "")
      .trim();
    const b = raw.toLowerCase();
    if (!b || b === "n/a") return "N/A";
    if (b.includes("safari") && !b.includes("chrome") && !b.includes("crios")) {
      return "Safari";
    }
    if (
      b.includes("chrome") ||
      b.includes("crios") ||
      b.includes("chromium") ||
      b.includes("edg")
    ) {
      return "Chrome";
    }
    return raw;
  };
  const [summary, setSummary] = useState({
    total: 0,
    registered: 0,
    conversions: 0,
    uniqueIps: 0,
    conversionRate: 0,
    devices: [],
    visitsByDate: [],
  });
  const [spotlightData, setSpotlightData] = useState([]);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [programScans, setProgramScans] = useState([]);
  const [showViewLogModal, setShowViewLogModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedIpMetrics, setSelectedIpMetrics] = useState(null);
  const [metricsLoading, setMetricsLoading] = useState(false);
  const [showPauseOpportunitiesModal, setShowPauseOpportunitiesModal] =
    useState(false);
  const [showPauseDetails, setShowPauseDetails] = useState(false);
  useEffect(() => {
    const path = location.pathname;
    if (path.includes("/dashboard")) {
      setContextActiveTab(null);
      setCurrentView('MAIN_TABLE');
    } else if (path.includes("/queue")) {
      setContextActiveTab("queue");
    } else if (path.includes("/guide")) {
      setContextActiveTab("guide");
    } else if (path.includes("/spotlight")) {
      setContextActiveTab("spotlight");
      setCurrentView('MAIN_TABLE');
    } else if (path.includes("/wallet-activity")) {
      setContextActiveTab("wallet");
      setCurrentView('MAIN_TABLE');
    } else if (path.includes("/billing")) {
      setContextActiveTab("settings");
    } else if (path.includes("/pause-opportunities")) {
      setContextActiveTab("pause");
      setCurrentView('MAIN_TABLE');
    } else if (path.includes("/verified-engagements")) {
      setContextActiveTab("conversions");
      if (new URLSearchParams(location.search).get("summary") === "1") {
        setCurrentView('SETTLEMENT_DETAIL');
      } else {
        setCurrentView('MAIN_TABLE');
      }
    }
  }, [location]);

  // Open pause opportunities modal when navigating to /pause-opportunities
  // (handled in location-based useEffect above)

  // State for real pause opportunities data from API
  const [pauseOpportunitiesData, setPauseOpportunitiesData] = useState({
    totalOpportunities: "0",
    averageDuration: "0 sec",
    totalConversions: "0",
    clickThroughRate: "0%",
    dateFrom: "",
    dateTo: "",
    publishers: [],
  });

  // DEPRECATED: Demo data for pause opportunities (COMMENTED OUT - using real DB data instead)
  /*
  const pauseDemoData = {
    past30: {
      totalOpportunities: "14,256",
      averageDuration: "45 sec",
      totalConversions: "8,934",
      clickThroughRate: "62.5%",
      dateFrom: "02/20/2026",
      dateTo: "02/26/2026",
      publishers: [
        {
          name: "Tubi",
          icon: "tubi-icon",
          opportunities: "14,256",
          duration: "45 sec",
          conversions: "8,934",
          percentage: "62.5%",
        },
        {
          name: "Hulu",
          icon: "hulu-icon",
          opportunities: "32,145",
          duration: "52 sec",
          conversions: "19,234",
          percentage: "59.8%",
        },
        {
          name: "YouTube",
          icon: "youtube-icon",
          opportunities: "28,934",
          duration: "38 sec",
          conversions: "15,678",
          percentage: "54.2%",
        },
        {
          name: "Prime Video",
          icon: "primevideo-icon",
          opportunities: "19,867",
          duration: "41 sec",
          conversions: "11,234",
          percentage: "56.3%",
        },
      ],
    },
    past30: {
      totalOpportunities: "58,432",
      averageDuration: "48 sec",
      totalConversions: "36,782",
      clickThroughRate: "62.9%",
      dateFrom: "01/28/2026",
      dateTo: "02/26/2026",
      publishers: [
        {
          name: "Tubi",
          icon: "tubi-icon",
          opportunities: "58,432",
          duration: "48 sec",
          conversions: "36,782",
          percentage: "63.0%",
        },
        {
          name: "Hulu",
          icon: "hulu-icon",
          opportunities: "125,678",
          duration: "55 sec",
          conversions: "79,456",
          percentage: "63.2%",
        },
        {
          name: "YouTube",
          icon: "youtube-icon",
          opportunities: "112,345",
          duration: "42 sec",
          conversions: "68,234",
          percentage: "60.7%",
        },
        {
          name: "Prime Video",
          icon: "primevideo-icon",
          opportunities: "78,912",
          duration: "44 sec",
          conversions: "47,890",
          percentage: "60.7%",
        },
      ],
    },
  };
  */

  // Sync pause data to context so the report modal can access it
  useEffect(() => {
    setPauseReportData({ ...pauseOpportunitiesData });
  }, [pauseOpportunitiesData]);

  // State for real QR conversions data from API
  const [qrScansData, setQrScansData] = useState([]);
  // True until the first /analytics/scans response finishes (polls do not re-toggle)
  const [qrScansLoading, setQrScansLoading] = useState(true);

  // DEPRECATED: Demo QR scan data for verified conversions (COMMENTED OUT - using real DB data instead)
  /*
  const qrScanDemoData = {
    past30: [
      {
        date: "Feb 26, 2026",
        time: "20:50:13",
        qrCode: "Tubi -STARBUCKS-001",
        timestamp: "Feb 26, 2026 at 20:50:13",
        city: "New York, NY, US",
        campaign: "Tubi Q1-2026",
        device: "Mobile / Android 10 / Mobile Chrome 143.0.0.0 / K",
        publisher: "Tubi",
        status: "Converted",
        browser: "Mobile Chrome 143.0.0.0",
      },
      {
        date: "Feb 26, 2026",
        time: "18:32:45",
        qrCode: "Hulu -NIKE-005",
        timestamp: "Feb 26, 2026 at 18:32:45",
        city: "Los Angeles, CA, US",
        campaign: "Hulu Spring-2026",
        device: "Mobile / iOS 17 / Safari 17.2 / iPhone 15",
        publisher: "Hulu",
        status: "Converted",
        browser: "Safari 17.2",
      },
      {
        date: "Feb 25, 2026",
        time: "22:15:30",
        qrCode: "YouTube -TESLA-012",
        timestamp: "Feb 25, 2026 at 22:15:30",
        city: "Chicago, IL, US",
        campaign: "YouTube Tech-2026",
        device: "Mobile / Android 13 / Chrome 142.0.0.0 / Samsung S23",
        publisher: "YouTube",
        status: "Converted",
        browser: "Chrome 142.0.0.0",
      },
      {
        date: "Feb 25, 2026",
        time: "16:45:22",
        qrCode: "Prime Video-PEPSI-008",
        timestamp: "Feb 25, 2026 at 16:45:22",
        city: "Miami, FL, US",
        campaign: "Prime Video Summer-2026",
        device: "Mobile / iOS 16 / Safari 16.5 / iPhone 14",
        publisher: "Prime Video",
        status: "Converted",
        browser: "Safari 16.5",
      },
      {
        date: "Feb 24, 2026",
        time: "14:20:18",
        qrCode: "Tubi -MCDONALDS-003",
        timestamp: "Feb 24, 2026 at 14:20:18",
        city: "Houston, TX, US",
        campaign: "Tubi Q1-2026",
        device: "Mobile / Android 12 / Chrome 141.0.0.0 / Pixel 7",
        publisher: "Tubi",
        status: "Converted",
        browser: "Chrome 141.0.0.0",
      },
    ],
    past30: [
      {
        date: "Feb 26, 2026",
        time: "20:50:13",
        qrCode: "Tubi -STARBUCKS-001",
        timestamp: "Feb 26, 2026 at 20:50:13",
        city: "New York, NY, US",
        campaign: "Tubi Q1-2026",
        device: "Mobile / Android 10 / Mobile Chrome 143.0.0.0 / K",
        publisher: "Tubi",
        status: "Converted",
        browser: "Mobile Chrome 143.0.0.0",
      },
      {
        date: "Feb 26, 2026",
        time: "18:32:45",
        qrCode: "Hulu -NIKE-005",
        timestamp: "Feb 26, 2026 at 18:32:45",
        city: "Los Angeles, CA, US",
        campaign: "Hulu Spring-2026",
        device: "Mobile / iOS 17 / Safari 17.2 / iPhone 15",
        publisher: "Hulu",
        status: "Converted",
        browser: "Safari 17.2",
      },
      {
        date: "Feb 25, 2026",
        time: "22:15:30",
        qrCode: "YouTube -TESLA-012",
        timestamp: "Feb 25, 2026 at 22:15:30",
        city: "Chicago, IL, US",
        campaign: "YouTube Tech-2026",
        device: "Mobile / Android 13 / Chrome 142.0.0.0 / Samsung S23",
        publisher: "YouTube",
        status: "Converted",
        browser: "Chrome 142.0.0.0",
      },
      {
        date: "Feb 24, 2026",
        time: "14:20:18",
        qrCode: "Tubi -MCDONALDS-003",
        timestamp: "Feb 24, 2026 at 14:20:18",
        city: "Houston, TX, US",
        campaign: "Tubi Q1-2026",
        device: "Mobile / Android 12 / Chrome 141.0.0.0 / Pixel 7",
        publisher: "Tubi",
        status: "Converted",
        browser: "Chrome 141.0.0.0",
      },
      {
        date: "Feb 22, 2026",
        time: "19:40:55",
        qrCode: "Prime Video-PEPSI-008",
        timestamp: "Feb 22, 2026 at 19:40:55",
        city: "Miami, FL, US",
        campaign: "Prime Video Summer-2026",
        device: "Mobile / iOS 16 / Safari 16.5 / iPhone 14",
        publisher: "Prime Video",
        status: "Converted",
        browser: "Safari 16.5",
      },
      {
        date: "Feb 20, 2026",
        time: "13:25:40",
        qrCode: "Hulu -AMAZON-020",
        timestamp: "Feb 20, 2026 at 13:25:40",
        city: "Seattle, WA, US",
        campaign: "Hulu Spring-2026",
        device: "Mobile / Android 13 / Chrome 143.0.0.0 / OnePlus 11",
        publisher: "Hulu",
        status: "Converted",
        browser: "Chrome 143.0.0.0",
      },
      {
        date: "Feb 18, 2026",
        time: "11:10:25",
        qrCode: "YouTube -FORD-015",
        timestamp: "Feb 18, 2026 at 11:10:25",
        city: "Detroit, MI, US",
        campaign: "YouTube Auto-2026",
        device: "Mobile / iOS 17 / Safari 17.3 / iPhone 15 Pro",
        publisher: "YouTube",
        status: "Converted",
        browser: "Safari 17.3",
      },
      {
        date: "Feb 15, 2026",
        time: "16:55:30",
        qrCode: "Tubi -WALMART-007",
        timestamp: "Feb 15, 2026 at 16:55:30",
        city: "Dallas, TX, US",
        campaign: "Tubi Retail-2026",
        device: "Mobile / Android 11 / Chrome 142.0.0.0 / Moto G",
        publisher: "Tubi",
        status: "Converted",
        browser: "Chrome 142.0.0.0",
      },
      {
        date: "Feb 12, 2026",
        time: "20:30:15",
        qrCode: "Prime Video-DISNEY-022",
        timestamp: "Feb 12, 2026 at 20:30:15",
        city: "Orlando, FL, US",
        campaign: "Prime Video Entertainment-2026",
        device: "Mobile / iOS 16 / Safari 16.6 / iPhone 13",
        publisher: "Prime Video",
        status: "Converted",
        browser: "Safari 16.6",
      },
      {
        date: "Feb 10, 2026",
        time: "09:45:50",
        qrCode: "Hulu -APPLE-018",
        timestamp: "Feb 10, 2026 at 09:45:50",
        city: "San Francisco, CA, US",
        campaign: "Hulu Tech-2026",
        device: "Mobile / iOS 17 / Safari 17.2 / iPhone 15",
        publisher: "Hulu",
        status: "Converted",
        browser: "Safari 17.2",
      },
      {
        date: "Feb 08, 2026",
        time: "15:20:35",
        qrCode: "YouTube -SONY-025",
        timestamp: "Feb 08, 2026 at 15:20:35",
        city: "Las Vegas, NV, US",
        campaign: "YouTube Electronics-2026",
        device: "Mobile / Android 13 / Chrome 143.0.0.0 / Galaxy S24",
        publisher: "YouTube",
        status: "Converted",
        browser: "Chrome 143.0.0.0",
      },
      {
        date: "Feb 05, 2026",
        time: "12:10:20",
        qrCode: "Tubi -TARGET-011",
        timestamp: "Feb 05, 2026 at 12:10:20",
        city: "Minneapolis, MN, US",
        campaign: "Tubi Retail-2026",
        device: "Mobile / iOS 16 / Safari 16.5 / iPhone 14",
        publisher: "Tubi",
        status: "Converted",
        browser: "Safari 16.5",
      },
      {
        date: "Feb 02, 2026",
        time: "18:55:45",
        qrCode: "Prime Video-NETFLIX-030",
        timestamp: "Feb 02, 2026 at 18:55:45",
        city: "Boston, MA, US",
        campaign: "Prime Video Streaming-2026",
        device: "Mobile / Android 12 / Chrome 142.0.0.0 / Pixel 8",
        publisher: "Prime Video",
        status: "Converted",
        browser: "Chrome 142.0.0.0",
      },
      {
        date: "Jan 30, 2026",
        time: "21:40:10",
        qrCode: "Hulu -UBER-014",
        timestamp: "Jan 30, 2026 at 21:40:10",
        city: "Atlanta, GA, US",
        campaign: "Hulu Services-2026",
        device: "Mobile / iOS 17 / Safari 17.2 / iPhone 15",
        publisher: "Hulu",
        status: "Converted",
        browser: "Safari 17.2",
      },
      {
        date: "Jan 28, 2026",
        time: "10:25:55",
        qrCode: "YouTube -ADIDAS-009",
        timestamp: "Jan 28, 2026 at 10:25:55",
        city: "Portland, OR, US",
        campaign: "YouTube Sports-2026",
        device: "Mobile / Android 13 / Chrome 143.0.0.0 / OnePlus 12",
        publisher: "YouTube",
        status: "Converted",
        browser: "Chrome 143.0.0.0",
      },
    ],
  };
  */

  const [showVerifiedConversionsModal, setShowVerifiedConversionsModal] =
    useState(false);
  const [showConversionsDetails, setShowConversionsDetails] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);

  // State for real QR conversions summary data from API
  const [qrConversionsSummary, setQrConversionsSummary] = useState({
    totalConversions: "0",
    uniqueEngagements: "0",
    duplicates: "0",
    invalidTraffic: "0",
  });
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(15);
  const [goToPage, setGoToPage] = useState("1");
  const [todayPendingCount, setTodayPendingCount] = useState(0);
  const [todayUniqueQrCount, setTodayUniqueQrCount] = useState(0);
  const [invalidTrafficTotal, setInvalidTrafficTotal] = useState(0);

  // DEPRECATED: Demo data for QR conversions summary (COMMENTED OUT - using real DB data instead)
  /*
  const qrConversionsSummaryData = {
    past30: {
      totalConversions: "8,934",
      uniqueEngagements: "8,127",
      duplicates: "47",
      invalidTraffic: "12",
    },
    past30: {
      totalConversions: "36,782",
      uniqueEngagements: "33,456",
      duplicates: "189",
      invalidTraffic: "48",
    },
  };
  */



  // Demo data for quality controls
  // State for real quality control data from API
  const [qualityControlData, setQualityControlData] = useState({
    uniqueIds: { total: 0, dateRange: "", ids: [] },
    duplicates: { total: 0, dateRange: "", groups: [] },
    invalidTraffic: { total: 0, dateRange: "", categories: {}, logs: [] },
  });

  const [archiveStats, setArchiveStats] = useState({
    total: 0,
    dateRange: "",
    storageLocation: "Archive DB",
  });

  // DEPRECATED: Demo data for quality controls (COMMENTED OUT - using real DB data instead)
  /*
  const qualityControlData = {
    uniqueIds: {
      past30: {
        total: 500,
        dateRange: "Feb 20-26, 2026 (Past 7 Days)",
        ids: [
          "CONV-2026-001847",
          "CONV-2026-001846",
          "CONV-2026-001845",
          "CONV-2026-001844",
          "CONV-2026-001843",
          "CONV-2026-001842",
          "CONV-2026-001841",
          "CONV-2026-001840",
          "CONV-2026-001839",
          "CONV-2026-001838",
        ],
      },
      past30: {
        total: 2100,
        dateRange: "Jan 28 - Feb 26, 2026 (Past 30 Days)",
        ids: [
          "CONV-2026-002100",
          "CONV-2026-002099",
          "CONV-2026-002098",
          "CONV-2026-002097",
          "CONV-2026-002096",
          "CONV-2026-002095",
          "CONV-2026-002094",
          "CONV-2026-002093",
          "CONV-2026-002092",
          "CONV-2026-002091",
        ],
      },
    },
    duplicates: {
      past30: {
        total: 12,
        dateRange: "Feb 20-26, 2026 (Past 7 Days)",
        groups: [
          {
            ip: "192.168.1.45",
            code: "Tubi-STARBUCKS-001",
            time: "Feb 26, 14:32:15",
            count: 3,
            window: "2.1 sec",
          },
          {
            ip: "192.168.1.78",
            code: "Hulu-NIKE-005",
            time: "Feb 25, 13:47:33",
            count: 2,
            window: "1.8 sec",
          },
          {
            ip: "192.168.2.12",
            code: "YouTube-TESLA-012",
            time: "Feb 24, 12:58:47",
            count: 4,
            window: "2.9 sec",
          },
          {
            ip: "192.168.1.102",
            code: "Prime Video-PEPSI-008",
            time: "Feb 23, 15:19:28",
            count: 2,
            window: "1.5 sec",
          },
          {
            ip: "192.168.3.56",
            code: "Tubi-MCDONALDS-003",
            time: "Feb 22, 14:56:03",
            count: 3,
            window: "2.3 sec",
          },
        ],
      },
      past30: {
        total: 47,
        dateRange: "Jan 28 - Feb 26, 2026 (Past 30 Days)",
        groups: [
          {
            ip: "192.168.1.145",
            code: "Tubi-STARBUCKS-001",
            time: "Feb 26, 14:32:15",
            count: 5,
            window: "3.2 sec",
          },
          {
            ip: "192.168.1.178",
            code: "Hulu-NIKE-005",
            time: "Feb 24, 13:47:33",
            count: 3,
            window: "2.1 sec",
          },
          {
            ip: "192.168.2.212",
            code: "YouTube-TESLA-012",
            time: "Feb 20, 12:58:47",
            count: 6,
            window: "3.5 sec",
          },
          {
            ip: "192.168.1.202",
            code: "Prime Video-PEPSI-008",
            time: "Feb 15, 15:19:28",
            count: 4,
            window: "2.8 sec",
          },
          {
            ip: "192.168.3.156",
            code: "Tubi-WALMART-007",
            time: "Feb 10, 14:56:03",
            count: 5,
            window: "3.1 sec",
          },
          {
            ip: "192.168.4.89",
            code: "Hulu-APPLE-018",
            time: "Feb 5, 11:23:45",
            count: 3,
            window: "2.4 sec",
          },
          {
            ip: "192.168.5.67",
            code: "YouTube-SONY-025",
            time: "Jan 30, 16:42:12",
            count: 4,
            window: "2.9 sec",
          },
        ],
      },
    },
    invalidTraffic: {
      past30: {
        total: 8,
        dateRange: "Feb 20-26, 2026 (Past 7 Days)",
        categories: {
          rapidScans: 2,
          botPattern: 1,
          suspiciousAgent: 1,
          unusualGeo: 1,
          proxyVpn: 0,
        },
        logs: [
          {
            ip: "203.0.113.45",
            time: "Feb 26, 14:32:15",
            type: "Rapid Sequential Scans",
            risk: "High",
            reason: "50+ scans in 10 seconds",
          },
          {
            ip: "198.51.100.78",
            time: "Feb 25, 13:47:33",
            type: "Bot Pattern Detected",
            risk: "High",
            reason: "Automated scanning pattern detected",
          },
          {
            ip: "192.0.2.12",
            time: "Feb 24, 12:58:47",
            type: "Unusual Geolocation",
            risk: "Medium",
            reason: "5+ countries in 5 minutes",
          },
          {
            ip: "203.0.113.102",
            time: "Feb 23, 15:19:28",
            type: "Rapid Sequential Scans",
            risk: "High",
            reason: "100+ scans in 30 seconds",
          },
          {
            ip: "198.51.100.56",
            time: "Feb 22, 14:56:03",
            type: "Suspicious User Agent",
            risk: "Medium",
            reason: "Known bot user agent detected",
          },
        ],
      },
      past30: {
        total: 31,
        dateRange: "Jan 28 - Feb 26, 2026 (Past 30 Days)",
        categories: {
          rapidScans: 8,
          botPattern: 4,
          suspiciousAgent: 3,
          unusualGeo: 2,
          proxyVpn: 1,
        },
        logs: [
          {
            ip: "203.0.113.245",
            time: "Feb 26, 14:32:15",
            type: "Rapid Sequential Scans",
            risk: "High",
            reason: "80+ scans in 15 seconds",
          },
          {
            ip: "198.51.100.178",
            time: "Feb 24, 13:47:33",
            type: "Bot Pattern Detected",
            risk: "High",
            reason: "Automated scanning pattern detected",
          },
          {
            ip: "192.0.2.112",
            time: "Feb 20, 12:58:47",
            type: "Unusual Geolocation",
            risk: "Medium",
            reason: "8+ countries in 10 minutes",
          },
          {
            ip: "203.0.113.202",
            time: "Feb 15, 15:19:28",
            type: "Rapid Sequential Scans",
            risk: "High",
            reason: "120+ scans in 40 seconds",
          },
          {
            ip: "198.51.100.156",
            time: "Feb 10, 14:56:03",
            type: "Suspicious User Agent",
            risk: "Medium",
            reason: "Known bot user agent detected",
          },
          {
            ip: "192.0.2.89",
            time: "Feb 5, 11:23:45",
            type: "Proxy/VPN Usage",
            risk: "Medium",
            reason: "Traffic from known VPN service",
          },
          {
            ip: "203.0.113.67",
            time: "Jan 30, 16:42:12",
            type: "Bot Pattern Detected",
            risk: "High",
            reason: "Consistent 1-second intervals detected",
          },
        ],
      },
    },
  };
  */

  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showWalletDetails, setShowWalletDetails] = useState(false);
  const [expandedPublisher, setExpandedPublisher] = useState(null);
  const [showAttentionSpotlightModal, setShowAttentionSpotlightModal] =
    useState(false);
  const [showAttentionDetails, setShowAttentionDetails] = useState(false);
  const [attentionMetrics, setAttentionMetrics] = useState(null);
  const [attentionLoading, setAttentionLoading] = useState(false);

  // Sync spotlight data to context so the report modal can access it
  useEffect(() => {
    setSpotlightReportData(attentionMetrics);
  }, [attentionMetrics]);
  const [spotlightView, setSpotlightView] = useState("summary"); // 'summary', 'a2ar', 'arv', 'aci'
  const [showTimestampModal, setShowTimestampModal] = useState(false);
  const [showConversionIdsModal, setShowConversionIdsModal] = useState(false);
  const [showDuplicatesModal, setShowDuplicatesModal] = useState(false);
  const [showInvalidTrafficModal, setShowInvalidTrafficModal] = useState(false);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [selectedLogRow, setSelectedLogRow] = useState(null);
  const [showAxeGenrePhoneModal, setShowAxeGenrePhoneModal] = useState(false);
  const [axeGenrePhoneSrc, setAxeGenrePhoneSrc] = useState(null);
  const [axeGenrePhoneTitle, setAxeGenrePhoneTitle] = useState("");

  // Use context for queuedItems and video modal
  const {
    queuedItems,
    setQueuedItems,
    setShowQueueModal: openQueueModal,
    showQueueModal: layoutQueueModalOpen,
    showQRCodeVideoModal,
    setShowQRCodeVideoModal,
    selectedQRCodeId,
    setSelectedQRCodeId,
    modalVideoSrc,
    setModalVideoSrc,
    selectedDate,
    setSelectedDate,
  } = useContext(QueueContext);

  // Initialize queuedItems from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(QUEUE_STORAGE_KEY);
      const items = stored ? JSON.parse(stored) : [];
      setQueuedItems(items);
    } catch (error) {
      console.error("Error reading queued items from localStorage:", error);
    }
  }, []);

  const [showQueueModal, setShowQueueModal] = useState(false);
  const [execSummaryModalTarget, setExecSummaryModalTarget] = useState(null);
  useLayoutEffect(() => {
    const shouldPortal =
      layoutQueueModalOpen &&
      activeTab === "conversions" &&
      currentView === "SETTLEMENT_DETAIL";
    if (!shouldPortal) {
      if (execSummaryModalTarget) setExecSummaryModalTarget(null);
      return;
    }
    const el = document.getElementById("layout-queue-modal-exec-summary");
    if (el !== execSummaryModalTarget) {
      setExecSummaryModalTarget(el || null);
    }
  }, [layoutQueueModalOpen, activeTab, currentView, execSummaryModalTarget]);
  const [showVerifiedModal, setShowVerifiedModal] = useState(false);
  const [currentQueueIndex, setCurrentQueueIndex] = useState(0);
  const [activeQualityControl, setActiveQualityControl] = useState(null); // Track active quality control inline view
  const [scansData, setScansData] = useState([]);
  const [scansLoading, setScansLoading] = useState(false);
  const [scansError, setScansError] = useState(null);
  const [selectedConversations, setSelectedConversations] = useState({});
  const [downloadedScanExports, setDownloadedScanExports] = useState({});
  const [viewedButtons, setViewedButtons] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(VIEWED_BUTTONS_STORAGE_KEY)) || {};
    } catch (error) {
      return {};
    }
  });
  const exportClickTimeoutRef = useRef({});
  const conversionsPageCountRef = useRef(0);
  const [isConversationSelectionMode, setIsConversationSelectionMode] =
    useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(
    new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  );

  const getA2ARRange = (value) => {
    if (value == null || Number.isNaN(value)) return "N/A";
    if (value >= 2.6) return "2.6%+ (Exceptional)";
    if (value >= 1.6) return "1.6% - 2.5% (Strong)";
    if (value >= 0.8) return "0.8% - 1.5% (Average)";
    if (value >= 0.5) return "0.5% - 0.7% (Fair)";
    if (value >= 0.2) return "0.2% - 0.4% (Low)";
    return "0.0% - 0.19% (Between/Tier gap)";
  };

  const getARVRange = (value) => {
    if (value == null || Number.isNaN(value)) return "N/A";
    if (value < 5) return "< 5 sec (Exceptional)";
    if (value <= 10) return "5 - 10 sec (Strong)";
    if (value <= 20) return "10 - 20 sec (Average)";
    if (value <= 40) return "20 - 40 sec (Fair)";
    return "> 40 sec (Low)";
  };

  const getACIRange = (value) => {
    if (value == null || Number.isNaN(value)) return "N/A";
    if (value >= 9) return "9 - 10 (Exceptional)";
    if (value >= 8) return "8 - 9 (Strong)";
    if (value >= 6) return "6 - 7 (Average)";
    if (value >= 4) return "4 - 5 (Fair)";
    if (value >= 2) return "2 - 3 (Low)";
    return "< 2 (Below Range)";
  };

  const logDetailsRef = useRef(null);

  const persistQueueItems = (items) => {
    try {
      localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Error saving queued items to localStorage:", error);
    }
  };

  const addToQueue = (item, successMessage = "Moved to report") => {
    if (!item) return false;

    const key = getScanKey(item);
    if (queuedItems.some((existing) => getScanKey(existing) === key)) {
      toast.info("Already in queue", { containerId: "app-toast" });
      return false;
    }

    const next = [...queuedItems, item];
    setQueuedItems(next);
    persistQueueItems(next);
    toast.success(successMessage, { containerId: "app-toast" });
    return true;
  };

  const removeFromQueue = (item, successMessage = "Removed from queue") => {
    if (!item) return false;

    const key = getScanKey(item);
    const next = queuedItems.filter((existing) => getScanKey(existing) !== key);

    if (next.length === queuedItems.length) {
      toast.info("Item is not in queue", { containerId: "app-toast" });
      return false;
    }

    setQueuedItems(next);
    persistQueueItems(next);
    toast.success(successMessage, { containerId: "app-toast" });
    return true;
  };

  useEffect(() => {
    persistQueueItems(queuedItems);
    setQueueCount(queuedItems.length);
  }, [queuedItems]);

  useEffect(() => {
    try {
      localStorage.setItem(
        VIEWED_BUTTONS_STORAGE_KEY,
        JSON.stringify(viewedButtons),
      );
    } catch (error) {
      console.error("Error saving viewed buttons to localStorage:", error);
    }
  }, [viewedButtons]);

  useEffect(() => {
    if (conversionsPageCountRef.current !== conversionsPageCount) {
      setConversionsPageCount(conversionsPageCountRef.current);
    }
  });

  // Update date in real-time
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDate(
        new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
      );
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleInlineMessagesToggle = () => {
      setShowInlineMessages((prev) => {
        if (!prev) {
          setContextActiveTab(null);
        }
        return !prev;
      });
    };
    window.addEventListener("toggle-inline-messages", handleInlineMessagesToggle);
    return () => window.removeEventListener("toggle-inline-messages", handleInlineMessagesToggle);
  }, []);

  useEffect(() => {
    if (location.state?.openInlineMessages) {
      setShowInlineMessages(true);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, location.pathname, navigate]);

  // Auto-scroll to conversion logs when opened
  useEffect(() => {
    if (selectedLogRow && logDetailsRef.current) {
      setTimeout(() => {
        logDetailsRef.current.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }, 100);
    }
  }, [selectedLogRow]);

  // Fetch real pause opportunities data from backend
  useEffect(() => {
    const fetchPauseOpportunities = async () => {
      try {
        const response = await api.get("/api/pause/moments?limit=1000");
        const moments = response.data?.moments || [];

        // Aggregate data by publisher and calculate statistics
        const publisherStats = {};
        let totalOpportunities = 0;
        let totalConversions = 0;
        let totalDuration = 0;

        moments.forEach((moment) => {
          const pub = moment.publisher || "Unknown";
          totalOpportunities++;

          if (!publisherStats[pub]) {
            publisherStats[pub] = {
              opportunities: 0,
              conversions: 0,
              durations: [],
            };
          }

          publisherStats[pub].opportunities++;
          if (moment.conversionOccurred) {
            publisherStats[pub].conversions++;
            totalConversions++;
          }

          // Calculate average duration from playback position and content duration
          if (moment.playbackPositionMs && moment.contentDurationMs) {
            const durationSec = Math.round(moment.playbackPositionMs / 1000);
            publisherStats[pub].durations.push(durationSec);
            totalDuration += durationSec;
          }
        });

        // Format the aggregated data for display
        const publishersArray = Object.entries(publisherStats)
          .map(([name, stats]) => {
            const avgDuration =
              stats.durations.length > 0
                ? Math.round(
                  stats.durations.reduce((a, b) => a + b, 0) /
                  stats.durations.length,
                )
                : 0;
            const percentage =
              stats.opportunities > 0
                ? ((stats.conversions / stats.opportunities) * 100).toFixed(1)
                : 0;

            return {
              name,
              icon: `${name.toLowerCase()}-icon`,
              opportunities: stats.opportunities.toLocaleString(),
              duration: `${avgDuration} sec`,
              conversions: stats.conversions.toLocaleString(),
              percentage: `${percentage}%`,
            };
          })
          .sort((a, b) => {
            // Put Tubi at the top
            if (a.name === "Tubi") return -1;
            if (b.name === "Tubi") return 1;
            return 0;
          });

        const avgDuration =
          totalOpportunities > 0
            ? Math.round(totalDuration / totalOpportunities)
            : 0;
        const clickThroughRate =
          totalOpportunities > 0
            ? ((totalConversions / totalOpportunities) * 100).toFixed(1)
            : 0;

        // Update state with real data
        setPauseOpportunitiesData({
          totalOpportunities: totalOpportunities.toLocaleString(),
          averageDuration: `${avgDuration} sec`,
          totalConversions: totalConversions.toLocaleString(),
          clickThroughRate: `${clickThroughRate}%`,
          dateFrom: "",
          dateTo: "",
          publishers: publishersArray,
        });
      } catch (error) {
        console.error("Error fetching pause opportunities:", error);
        // Keep existing state on error
      }
    };

    fetchPauseOpportunities();
    // Refresh every 30 seconds to get live data
    const interval = setInterval(fetchPauseOpportunities, 30000);
    return () => clearInterval(interval);
  }, []);

  // Fetch QR conversions for the selected calendar day only (same UI filter, far less data)
  const selectedDateKey = (() => {
    const d = selectedDate instanceof Date ? selectedDate : new Date();
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  })();

  useEffect(() => {
    let cancelled = false;
    const day =
      selectedDate instanceof Date && !Number.isNaN(selectedDate.getTime())
        ? selectedDate
        : new Date();
    const from = new Date(
      day.getFullYear(),
      day.getMonth(),
      day.getDate(),
      0,
      0,
      0,
      0,
    );
    const to = new Date(
      day.getFullYear(),
      day.getMonth(),
      day.getDate(),
      23,
      59,
      59,
      999,
    );

    const fetchQRConversions = async ({ isPoll = false } = {}) => {
      if (!isPoll) setQrScansLoading(true);
      try {
        const response = await api.get("/analytics/scans", {
          params: {
            limit: 2000,
            sortBy: "timestamp",
            sortOrder: "desc",
            from: from.toISOString(),
            to: to.toISOString(),
          },
          timeout: 20000,
        });
        if (cancelled) return;
        const rawScans = response.data?.scans || [];
        const totalSystemScans = response.data?.pagination?.total || rawScans.length;
        setTotalScansCount(totalSystemScans);

        const conversions = rawScans.filter((s) => s.conversion).length;
        const uniqueIps = new Set(
          rawScans.map((s) => s.hashedIp || s.ip || s.qrId),
        ).size;

        // Calculate duplicate count (same qrId+ip appearing more than once)
        const dupGroupMap = new Map();
        rawScans.forEach((row) => {
          const key = `${row.hashedIp || row.ip || "unknown"}|${row.qrId || "unknown"}`;
          const list = dupGroupMap.get(key) || [];
          list.push(row);
          dupGroupMap.set(key, list);
        });
        let dupTotal = 0;
        dupGroupMap.forEach((entries) => {
          if (entries.length > 1) {
            dupTotal += entries.length - 1;
          }
        });

        setQrConversionsSummary({
          totalConversions: conversions.toLocaleString(),
          uniqueEngagements: uniqueIps.toLocaleString(),
          duplicates: dupTotal.toLocaleString(),
          invalidTraffic: "0",
        });

        const formatScan = (scan) => ({
          _id: scan._id,
          date: new Date(scan.timestamp).toLocaleDateString(),
          time: new Date(scan.timestamp).toLocaleTimeString(),
          qrCode: String(scan.qrId || "Unknown").trim(),
          timestamp: scan.timestamp,
          city: buildLocation(scan.deviceInfo?.geo),
          campaign: scan.campaign || "N/A",
          // Prefer backend QR program; map Big Mood → episode label used in UI
          program: (() => {
            const fromPause = (scan.meta?.programTitle || "").trim();
            const raw = (fromPause || scan.program || "").trim();
            if (raw && raw !== "(TBD)" && raw.toLowerCase() !== "n/a") {
              if (raw.toLowerCase().startsWith("big mood")) return "Big Mood - Promo";
              return raw;
            }
            return "The Z Suite (S)1 (E)1";
          })(),
          device: `${scan.deviceInfo?.os || "Unknown"} / ${scan.deviceInfo?.browser || "Unknown"}`,
          deviceInfo: scan.deviceInfo || null,
          publisher: (scan.publisher || "Unknown").split("/")[0].trim(),
          status: scan.conversion ? "Converted" : "Not Converted",
          browser: scan.deviceInfo?.browser || "Unknown",
          ip: scan.ip || scan.hashedIp,
          duplicate: !!scan.duplicate,
          source: scan.source || null,
          medium: scan.medium || null,
          referrer: scan.referrer || null,
          meta: scan.meta || null,
          secFetchSite: scan.meta?.headers?.["sec-fetch-site"] || null,
          sessionId:
            scan.meta?.query?.sessionId ||
            scan.meta?.query?.session_id ||
            scan.meta?.query?.sid ||
            null,
          // security comes from the API at top level (analytics /scans) with
          // a meta.security fallback for other/embedded response shapes
          security: scan.security || scan.meta?.security || null,
          botDetected: !!(scan.security || scan.meta?.security)?.botDetected,
          botReason: (scan.security || scan.meta?.security || null)?.botReason || null,
          proxyDetected: !!(scan.security || scan.meta?.security)?.proxyDetected,
          proxyReasons: (scan.security || scan.meta?.security || null)?.proxyReasons || [],
          conversion: !!scan.conversion,
          conversionAction: scan.conversionAction || null,
          brandDestination: scan.meta?.brandDestination || null,
          genre: scan.meta?.genre || scan.genre || null,
          pauzi: scan.meta?.pauzi || null,
          episode:
            scan.meta?.episodeTitle ||
            scan.meta?.episode ||
            scan.episodeTitle ||
            scan.episode ||
            null,
        });

        // Dedup at raw level by _id (MongoDB ObjectId) before formatting
        const rawSeen = new Set();
        const uniqueRaw = rawScans.filter((s) => {
          if (!s._id) return true;
          if (rawSeen.has(s._id.toString())) return false;
          rawSeen.add(s._id.toString());
          return true;
        });

        const formatted = uniqueRaw.map((s) => formatScan(s));

        // Mark duplicate scans: same qrCode scanned by the SAME USER within the same minute (60s window).
        // The first scan of each window is NOT a duplicate (blue); subsequent scans in that window ARE (red).
        // Example: 3:57:56 then 3:58:46 by the same user => 3:57:56 blue, 3:58:46 red.
        const minuteGroupMap = new Map();
        uniqueRaw.forEach((s, idx) => {
          const user = s.hashedIp || s.ip || "unknown";
          const qr = s.qrId || "Unknown";
          const key = `${user}|${qr}`;
          if (!minuteGroupMap.has(key)) minuteGroupMap.set(key, []);
          minuteGroupMap.get(key).push(idx);
        });
        const minuteDupIdx = new Set();
        minuteGroupMap.forEach((idxs) => {
          if (idxs.length <= 1) return;
          idxs.sort(
            (a, b) => new Date(uniqueRaw[a].timestamp) - new Date(uniqueRaw[b].timestamp),
          );
          let anchorTime = new Date(uniqueRaw[idxs[0]].timestamp).getTime();
          for (let i = 1; i < idxs.length; i++) {
            const t = new Date(uniqueRaw[idxs[i]].timestamp).getTime();
            if (!Number.isFinite(t)) continue;
            if (t - anchorTime < 60000) {
              minuteDupIdx.add(idxs[i]);
            } else {
              anchorTime = t;
            }
          }
        });
        formatted.forEach((s, idx) => {
          s.isDuplicate = minuteDupIdx.has(idx) || s.duplicate;
        });

        const normalizeDevice = (d) => {
          if (!d) return '';
          const parts = d.split('/').map(p => p.trim());
          let os = parts[0];
          let browser = parts[1];
          if (os && os.toLowerCase() === 'mobile') {
            os = parts[1];
            browser = parts[2];
          }
          browser = browser ? browser.replace(/^Mobile\s+/, '') : '';
          return `${os || ''}/${browser || ''}`;
        };
        const makeDataKey = (s) => {
          let tsStr;
          try {
            tsStr = typeof s.timestamp === 'string' ? s.timestamp : new Date(s.timestamp).toISOString();
          } catch {
            tsStr = '';
          }
          const roundedSec = tsStr.length >= 19 ? tsStr.slice(0, 19) : tsStr;
          // Keep full timestamp (ms precision) when this is a duplicate scan so genuine
          // same-minute duplicates are preserved in the table instead of being collapsed.
          const keyTs = (s.duplicate || s.isDuplicate) ? tsStr : roundedSec;
          return `${keyTs}|${s.qrCode || ''}|${s.publisher || ''}|${s.program || ''}|${normalizeDevice(s.device)}`;
        };
        const dataKeySeen = new Set();
        const dataDeduped = formatted.filter((s) => {
          const key = makeDataKey(s);
          if (dataKeySeen.has(key)) return false;
          dataKeySeen.add(key);
          return true;
        });

        // Guard: only update if data actually changed (prevents stale re-renders from creating visual duplicates).
        // Must include conversion / brandDestination — otherwise coupon saves never refresh the UI.
        setQrScansData(prev => {
          if (dataDeduped.length === 0) return dataDeduped;
          if (prev.length === dataDeduped.length) {
            let same = true;
            for (let i = 0; i < prev.length; i++) {
              const a = prev[i];
              const b = dataDeduped[i];
              if (makeDataKey(a) !== makeDataKey(b)) { same = false; break; }
              if (!!a.conversion !== !!b.conversion) { same = false; break; }
              if (!!a.brandDestination?.verified !== !!b.brandDestination?.verified) {
                same = false;
                break;
              }
              if (
                String(a.brandDestination?.timestamp || "") !==
                String(b.brandDestination?.timestamp || "")
              ) {
                same = false;
                break;
              }
            }
            if (same) return prev; // Keep previous reference — no re-render
          }
          return dataDeduped;
        });

        // Quality control: detect duplicate groups by ip+qrcode
        const groupMap = new Map();
        rawScans.forEach((row) => {
          const key = `${row.hashedIp || row.ip || "unknown"}|${row.qrId || "unknown"}`;
          const list = groupMap.get(key) || [];
          list.push(row);
          groupMap.set(key, list);
        });

        dupTotal = 0;
        const groups = [];
        groupMap.forEach((entries) => {
          if (entries.length > 1) {
            const sorted = entries
              .slice()
              .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
            const first = sorted[0];
            const last = sorted[sorted.length - 1];
            const windowSeconds = (
              (new Date(last.timestamp) - new Date(first.timestamp)) / 1000
            ).toFixed(1);
            dupTotal += entries.length - 1;
            groups.push({
              ip: first.hashedIp || first.ip || "Unknown",
              code: first.qrId || first._id || "Unknown",
              time: first.timestamp ? new Date(first.timestamp).toLocaleString() : "Unknown",
              count: entries.length,
              window: `${windowSeconds}s`,
            });
          }
        });

        setQualityControlData({
          uniqueIds: {
            total: uniqueIps,
            totalScans: rawScans.length,
            ids: [...new Set(rawScans.map((s) => s.qrId || s._id))].slice(0, 50),
          },
          duplicates: { total: dupTotal, groups },
          invalidTraffic: { total: 0, categories: {}, logs: [] },
        });

        setArchiveStats({
          total: 0,
          dateRange: '',
          storageLocation: "Archive DB",
        });
      } catch (error) {
        if (!cancelled) {
          console.error("Error fetching QR conversions:", error);
        }
      } finally {
        if (!cancelled) setQrScansLoading(false);
      }
    };

    fetchQRConversions({ isPoll: false });
    // 5s so Brand Destination / conversion flips live after coupon save (no manual refresh)
    const interval = setInterval(
      () => fetchQRConversions({ isPoll: true }),
      5000,
    );
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [selectedDateKey, setTotalScansCount]);

  // Keep open VIEW modal row in sync when polls pick up conversion / brandDestination
  useEffect(() => {
    setSelectedLogRow((prev) => {
      if (!prev?._id) return prev;
      const fresh = (qrScansData || []).find(
        (s) => String(s._id) === String(prev._id),
      );
      if (!fresh) return prev;
      if (
        !!fresh.conversion === !!prev.conversion &&
        !!fresh.brandDestination?.verified ===
          !!prev.brandDestination?.verified &&
        String(fresh.brandDestination?.timestamp || "") ===
          String(prev.brandDestination?.timestamp || "") &&
        String(fresh.brandDestination?.engagementType || "") ===
          String(prev.brandDestination?.engagementType || "") &&
        JSON.stringify(fresh.brandDestination?.engagements || []) ===
          JSON.stringify(prev.brandDestination?.engagements || [])
      ) {
        return prev;
      }
      return fresh;
    });
  }, [qrScansData]);

  // Sync conversions scan data to context so the report modal can access it
  useEffect(() => {
    setConversionsReportData(qrScansData);
  }, [qrScansData]);

  // Reset pagination when scans data or selected date changes
  useEffect(() => {
    setPage(1);
    setGoToPage("1");
    setConversionsPage(1);
    const todayTable = new Date();
    const filterDateTable = selectedDate || todayTable;
    const filterKey = `${filterDateTable.getFullYear()}-${filterDateTable.getMonth()}-${filterDateTable.getDate()}`;
    const filtered = (qrScansData || []).filter((scan) => {
      if (!scan.timestamp) return false;
      const d = new Date(scan.timestamp);
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}` === filterKey;
    });
    setTodayScansCount(filtered.filter((s) => !s.isDuplicate).length);
    setConversionsTotalCount(filtered.length);
    const pending = filtered.filter((s) => !s.conversion).length;
    setTodayPendingCount(pending);
    const uniqueQr = new Set(filtered.map((s) => {
      const qrId = s.qrId || s.qrCode || s.qr_id || "";
      return qrId;
    }).filter(Boolean));
    setTodayUniqueQrCount(uniqueQr.size);
    setConversionsTotalPages(Math.max(1, Math.ceil(filtered.length / 10)));

    // Invalid traffic: duplicate scan rows for the selected date
    // (same "same qrCode within same minute" rule the table uses for isDuplicate)
    const invalidCount = filtered.filter((s) => s.isDuplicate).length;
    setInvalidTrafficTotal(invalidCount);
    setQualityControlData((prev) => ({
      ...prev,
      invalidTraffic: { total: invalidCount, categories: {}, logs: [] },
    }));
  }, [qrScansData, selectedDate, setTodayScansCount, setConversionsTotalCount]);

  // Filter states (still used for analytics summary)

  const [filters, setFilters] = useState({
    from: "",
    to: "",
    deviceType: "All",
    conversionStatus: "All",
    ip: "",
    qrId: "",
  });

  // Mobile filter toggle (start expanded so desktop shows filters)
  const [filtersCollapsed, setFiltersCollapsed] = useState(false);

  // Timestamp filter time dropdowns
  const [fromHour, setFromHour] = useState("");
  const [toHour, setToHour] = useState("");
  const [filterDateInput, setFilterDateInput] = useState("");
  const [filterQrInput, setFilterQrInput] = useState("All QR Scan ID's");
  const [filterProgram, setFilterProgram] = useState("All Programs");
  const [selectedPrograms, setSelectedPrograms] = useState(["All Programs"]);
  const [selectedQrCodes, setSelectedQrCodes] = useState(["All QR Scan ID's"]);
  const [qrCodesList, setQrCodesList] = useState([]);
  const [programsList, setProgramsList] = useState([]);
  const [filterStatus, setFilterStatus] = useState("All");
  const [openDropdown, setOpenDropdown] = useState(null);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [isMobileFilters, setIsMobileFilters] = useState(window.innerWidth <= 480);
  const dropdownRef = useRef(null);
  const calendarTriggerRef = useRef(null);

  const [calendarOpen, setCalendarOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState((selectedDate || new Date()).getMonth());
  const [viewYear, setViewYear] = useState((selectedDate || new Date()).getFullYear());
  const [targetedSearchTip, setTargetedSearchTip] = useState(null);
  const todayCalendar = new Date();

  const calendarDays = (() => {
    const first = new Date(viewYear, viewMonth, 1);
    const startDay = first.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const days = [];
    for (let i = 0; i < startDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  })();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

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
    viewYear === (selectedDate || todayCalendar).getFullYear() &&
    viewMonth === (selectedDate || todayCalendar).getMonth() &&
    day === (selectedDate || todayCalendar).getDate();

  const isToday = (day) => {
    const t = new Date();
    return (
      day &&
      viewYear === t.getFullYear() &&
      viewMonth === t.getMonth() &&
      day === t.getDate()
    );
  };

  useEffect(() => {
    const handleResize = () => setIsMobileFilters(window.innerWidth <= 480);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target) && !e.target.closest("[data-dropdown-portal]")) {
        setOpenDropdown(null);
        setCalendarOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getHeaderTitle = () => {
    if (showInlineMessages) return "MESSAGE CENTER";
    if (activeTab === "pause") return "PAUSE OPPORTUNITIES";
    if (activeTab === "conversions") return "VERIFIED QR CONVERSIONS";
    if (activeTab === "spotlight") return "ATTENTION ASSURANCE";
    if (activeTab === "wallet") return "WALLET RECONCILIATION";
    return "iPause Performance Ledger";
  };

  const handleBackToMain = () => {
    setContextActiveTab(null);
    setShowInlineMessages(false);
    setShowPauseOpportunitiesModal(false);
    setShowVerifiedConversionsModal(false);
    setShowAttentionSpotlightModal(false);
    setShowWalletModal(false);
    setShowPauseDetails(false);
    setShowConversionsDetails(false);
    setShowAttentionDetails(false);
    setShowWalletDetails(false);
    setActiveQualityControl(null);
    setCurrentView('MAIN_TABLE');
    setBreadcrumbOverride(null);
  };

  useEffect(() => {
    const isSummary =
      new URLSearchParams(location.search).get("summary") === "1";
    if (activeTab !== 'conversions') {
      setCurrentView('MAIN_TABLE');
      setBreadcrumbOverride(null);
    } else if (isSummary) {
      setCurrentView('SETTLEMENT_DETAIL');
    } else if (activeTab === 'conversions' && currentView !== 'SETTLEMENT_DETAIL') {
      setCurrentView('MAIN_TABLE');
    }
  }, [activeTab, location.search, setBreadcrumbOverride]);

  useEffect(() => {
    if (currentView === 'SETTLEMENT_DETAIL') {
      setOnBackCallback(() => () => setCurrentView('MAIN_TABLE'));
      setBreadcrumbOverride('Verification Overview');
    } else if (activeTab === 'conversions') {
      setOnBackCallback(
        () => () => {
          const current = conversionsPage || 1;
          if (current <= 1) {
            setConversionsPage(1);
            setContextActiveTab(null);
            setCurrentView('MAIN_TABLE');
            setBreadcrumbOverride(null);
            navigate('/dashboard');
            return;
          }
          setConversionsPage(current - 1);
        },
      );
      setBreadcrumbOverride(null);
    } else {
      setOnBackCallback(null);
      setBreadcrumbOverride(null);
    }
  }, [
    currentView,
    activeTab,
    conversionsPage,
    conversionsTotalPages,
    setOnBackCallback,
    setBreadcrumbOverride,
    setConversionsPage,
    setContextActiveTab,
    setCurrentView,
    navigate,
  ]);

  useEffect(() => {
    return () => {
      setBreadcrumbOverride(null);
    };
  }, [setBreadcrumbOverride]);

  const buildQueryString = (extraParams = {}) => {
    const params = new URLSearchParams();
    if (filters.from) params.append("from", filters.from);
    if (filters.to) params.append("to", filters.to);
    if (filters.deviceType && filters.deviceType !== "All")
      params.append("deviceType", filters.deviceType);
    if (filters.conversionStatus && filters.conversionStatus !== "All")
      params.append("conversionStatus", filters.conversionStatus);
    if (filters.ip) params.append("ip", filters.ip);
    if (filters.qrId) params.append("qrId", filters.qrId);
    Object.entries(extraParams).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });
    return params.toString();
  };

  const fetchSummary = async () => {
    const queryString = buildQueryString({ days: 7 });
    const res = await api.get(`/analytics/summary?${queryString}`);

    const apiData = res.data || {};

    if (apiData.summary) {
      const s = apiData.summary;
      const devices = (apiData.breakdowns && apiData.breakdowns.devices) || [];
      const visits = Array.isArray(apiData.timeSeries)
        ? apiData.timeSeries.map((v) => ({
          _id: v.date,
          count: v.scans,
        }))
        : [];

      setSummary({
        total: s.totalScans ?? 0,
        registered: s.totalRegisteredUsers ?? 0,
        conversions: s.totalConversions ?? 0,
        uniqueIps: s.uniqueVisitors ?? 0,
        conversionRate:
          typeof s.conversionRate === "number"
            ? s.conversionRate.toFixed(2)
            : 0,
        devices,
        visitsByDate: visits,
      });
    } else {
      setSummary({
        total: apiData.total ?? 0,
        registered: apiData.registered ?? 0,
        conversions: apiData.conversions ?? 0,
        uniqueIps: apiData.uniqueIps ?? 0,
        conversionRate: apiData.conversionRate ?? 0,
        devices: apiData.devices || [],
        visitsByDate: apiData.visitsByDate || [],
      });
    }
  };

  const fetchSpotlightData = async () => {
    try {
      setLoading(true);
      const queryString = buildQueryString();
      const url = queryString
        ? `/api/scans/spotlight?${queryString}`
        : "/api/scans/spotlight";
      const res = await api.get(url);
      setSpotlightData(res.data.programs || []);
    } catch (error) {
      console.error("Error fetching spotlight data:", error);
      alert("Failed to load spotlight data");
    } finally {
      setLoading(false);
    }
  };

  const fetchAttentionMetrics = async () => {
    try {
      setAttentionLoading(true);
      const res = await api.get(`/a2ar/summary`);
      console.log("Attention metrics response:", res.data);
      setAttentionMetrics(res.data);
    } catch (error) {
      console.error("Error fetching attention metrics:", error);
      setAttentionMetrics(null);
    } finally {
      setAttentionLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
    fetchSpotlightData();
  }, [
    filters.from,
    filters.to,
    filters.deviceType,
    filters.conversionStatus,
    filters.ip,
    filters.qrId,
  ]);

  // Fetch QR codes + programs for Verification Overview filters
  useEffect(() => {
    api.get('/qr/list').then(res => {
      const ids = res.data?.qrcodes;
      if (ids) {
        const cleaned = [
          ...new Set(
            ids
              .map((id) => String(id || "").trim())
              .filter(Boolean),
          ),
        ];
        setQrCodesList(cleaned);
      }
      // Programs come from QR code records on the backend (includes College Basketball, etc.)
      const fromApi = Array.isArray(res.data?.programs) ? res.data.programs : [];
      setProgramsList((prev) => mergeProgramFilterOptions(prev, fromApi));
    }).catch(e => console.error('Error fetching QR codes list:', e));
  }, []);

  // Also merge program names present on loaded scan rows (covers older scans)
  useEffect(() => {
    const fromScans = (qrScansData || [])
      .map((s) => s.program)
      .filter(Boolean);
    if (!fromScans.length) return;
    setProgramsList((prev) => mergeProgramFilterOptions(prev, fromScans));
  }, [qrScansData]);

  // Fetch attention metrics when tab is active and auto-refresh for live scan updates
  useEffect(() => {
    if (activeTab === "spotlight") {
      fetchAttentionMetrics();
      const intervalId = setInterval(fetchAttentionMetrics, 30000); // refresh every 30s
      return () => clearInterval(intervalId);
    }
  }, [activeTab]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      from: "",
      to: "",
      deviceType: "All",
      conversionStatus: "All",
      ip: "",
      qrId: "",
    });
  };

  const handleViewLog = async (program) => {
    try {
      setSelectedProgram(program);
      setShowViewLogModal(true);
      setSelectedIpMetrics(null);
      const key = program.series_title || program.qr_id;
      const res = await api.get(
        `/api/scans/by-program/${encodeURIComponent(key)}`,
      );
      setProgramScans(res.data.scans || []);
    } catch (error) {
      console.error("Error fetching program scans:", error);
      alert("Failed to load scan details");
    }
  };

  // Fetch per-IP attention metrics
  const handleViewIpMetrics = async (ipAddress) => {
    try {
      setMetricsLoading(true);
      const res = await api.get(
        `/api/scans/metrics-by-ip/${encodeURIComponent(ipAddress)}`,
      );
      setSelectedIpMetrics(res.data);
    } catch (error) {
      console.error("Error fetching IP metrics:", error);
      alert("Failed to load metrics for this IP");
    } finally {
      setMetricsLoading(false);
    }
  };

  const downloadCsv = (header, lines, fileNamePrefix) => {
    const csvContent = [header.join(","), ...lines].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `${fileNamePrefix}_${new Date().toISOString().split("T")[0]}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportToCSV = (rows) => {
    if (!rows || rows.length === 0) {
      alert("No data to export");
      return;
    }

    const header = [
      "Timestamp",
      "Date",
      "QR ID",
      "IP Address",
      "Device",
      "Conversion",
      "Conversion Action",
    ];

    const lines = rows.map((scan) => {
      const ts = new Date(
        scan.timestamp || `${scan.date || ""} ${scan.time || ""}`,
      );
      const dateStr = ts.toLocaleDateString();
      const timeStr = ts.toLocaleTimeString();
      return [
        timeStr,
        dateStr,
        scan.qr_id || scan.qrCode || scan.qrId || "N/A",
        scan.ip_address || scan.ip || "N/A",
        scan.device || "N/A",
        scan.conversion || scan.status === "Converted" ? "Yes" : "No",
        scan.conversionAction ||
        (scan.conversion || scan.status === "Converted"
          ? "Converted"
          : "No Conversion"),
      ]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(",");
    });

    downloadCsv(header, lines, "program_scans");
  };

  const getScanKey = (scan) =>
    scan?._id ||
    scan?.id ||
    scan?.timestamp ||
    `${scan?.date || ""}_${scan?.time || ""}_${scan?.qrCode || ""}`;

  const isScanExportDownloaded = (scan) =>
    queuedItems.some((item) => getScanKey(item) === getScanKey(scan)) ||
    Boolean(downloadedScanExports[getScanKey(scan)]);

  const clearScanExportMarker = (scan) => {
    const key = getScanKey(scan);
    setDownloadedScanExports((prev) => {
      if (!prev[key]) {
        return prev;
      }
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleScanExportClick = (scan) => {
    const key = getScanKey(scan);
    if (exportClickTimeoutRef.current[key]) {
      clearTimeout(exportClickTimeoutRef.current[key]);
    }

    exportClickTimeoutRef.current[key] = setTimeout(async () => {
      const added = addToQueue(scan, "Moved to report");
      if (added) {
        openQueueModal(true);
      }
      delete exportClickTimeoutRef.current[key];
    }, 220);
  };

  const handleScanExportDoubleClick = (scan) => {
    const key = getScanKey(scan);
    if (exportClickTimeoutRef.current[key]) {
      clearTimeout(exportClickTimeoutRef.current[key]);
      delete exportClickTimeoutRef.current[key];
    }
    removeFromQueue(scan, "Removed from queue");
    clearScanExportMarker(scan);
  };

  useEffect(() => {
    return () => {
      Object.values(exportClickTimeoutRef.current).forEach((timerId) =>
        clearTimeout(timerId),
      );
      exportClickTimeoutRef.current = {};
    };
  }, []);

  const toggleConversationSelection = (scan) => {
    const key = getScanKey(scan);
    setSelectedConversations((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const clearConversationSelections = (rows) => {
    if (!rows || rows.length === 0) {
      return;
    }
    setSelectedConversations((prev) => {
      const next = { ...prev };
      rows.forEach((row) => {
        delete next[getScanKey(row)];
      });
      return next;
    });
  };

  const exitConversationSelectionMode = (rows) => {
    clearConversationSelections(rows);
    setIsConversationSelectionMode(false);
  };

  const exportSelectedConversationsToPdf = (selectedRows, periodLabel) => {
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    selectedRows.forEach((scan, index) => {
      if (index > 0) {
        pdf.addPage();
      }

      const scanDate =
        scan.date ||
        (scan.timestamp
          ? new Date(scan.timestamp).toLocaleDateString()
          : "N/A");
      const scanTime =
        scan.time ||
        (scan.timestamp
          ? new Date(scan.timestamp).toLocaleTimeString()
          : "N/A");
      const qrCode = scan.qrCode || scan.qrId || scan.qr_id || "N/A";
      const status =
        scan.status || (scan.conversion ? "Converted" : "Not Converted");

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(16);
      pdf.text("Verified Conversation Export", 14, 16);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(11);
      pdf.text(`Period: ${periodLabel}`, 14, 24);
      pdf.text(`Record: ${index + 1} of ${selectedRows.length}`, 14, 30);

      let y = 42;
      const lines = [
        ["Date", scanDate],
        ["Time", scanTime],
        ["Timestamp", scan.timestamp || "N/A"],
        ["QR Code", qrCode],
        ["Publisher", scan.publisher || "N/A"],
        [
          "Campaign / Creative",
          scan.campaign || scan.campaignId || scan.creativeId || "N/A",
        ],
        ["Device", scan.device || "N/A"],
        ["City", scan.city || "N/A"],
        ["Browser", (scan.browser || "N/A").replace(/^Mobile\s+/, "")],
        ["IP Address", scan.ip || scan.ip_address || "N/A"],
        ["Status", status],
      ];

      lines.forEach(([label, value]) => {
        pdf.setFont("helvetica", "bold");
        pdf.text(`${label}:`, 14, y);
        pdf.setFont("helvetica", "normal");
        const wrapped = pdf.splitTextToSize(String(value), 130);
        pdf.text(wrapped, 58, y);
        y += Math.max(8, wrapped.length * 6);
      });
    });

    const safePeriod = String(periodLabel || "selected")
      .toLowerCase()
      .replace(/\s+/g, "_");
    pdf.save(
      `verified_conversations_${safePeriod}_${new Date().toISOString().split("T")[0]}.pdf`,
    );
  };

  const exportSelectedConversations = (rows, periodLabel) => {
    const selectedRows = rows.filter(
      (row) => selectedConversations[getScanKey(row)],
    );
    if (selectedRows.length === 0) {
      toast.warning(
        "Please select at least one verified conversation to export.",
        {
          containerId: "app-toast",
        },
      );
      return;
    }

    exportSelectedConversationsToPdf(selectedRows, periodLabel);
    clearConversationSelections(rows);
    setIsConversationSelectionMode(false);
    toast.success(
      `Exported ${selectedRows.length} verified conversations (${periodLabel}).`,
      {
        containerId: "app-toast",
      },
    );
  };

  const exportAllSavedQueueToPdf = () => {
    if (queuedItems.length === 0) {
      return;
    }

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 14;
    const contentWidth = pageWidth - 2 * margin;
    let yPosition = margin;

    // Title
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(18);
    pdf.text("Conversion Logs Export", margin, yPosition);
    yPosition += 12;

    // Date and count
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.text(`Generated: ${new Date().toLocaleString()}`, margin, yPosition);
    yPosition += 6;
    pdf.text(`Total Items: ${queuedItems.length}`, margin, yPosition);
    yPosition += 10;

    // Add each item
    queuedItems.forEach((item, index) => {
      // Check if we need a new page
      if (yPosition > pageHeight - 30) {
        pdf.addPage();
        yPosition = margin;
      }

      // Item header
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(11);
      pdf.text(`Item ${index + 1} of ${queuedItems.length}`, margin, yPosition);
      yPosition += 8;

      // Item details
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);

      const details = [
        {
          label: "Timestamp",
          value: item.timestamp
            ? new Date(item.timestamp).toLocaleString()
            : "N/A",
        },
        { label: "Campaign", value: item.campaign || "N/A" },
        { label: "QR Code", value: item.qrCode || "N/A" },
        { label: "Status", value: item.status || "N/A" },
        { label: "City", value: item.city || "N/A" },
        {
          label: "Device",
          value: item.device
            ? item.device.split("/")[0].toLowerCase() === "mobile"
              ? item.device.split("/")[1]
              : item.device.split("/")[0]
            : "N/A",
        },
        { label: "Publisher", value: item.publisher || "N/A" },
        {
          label: "Browser",
          value: (item.browser || "N/A").replace(/^Mobile\s+/, ""),
        },
      ];

      details.forEach((detail) => {
        const labelWidth = 40;
        pdf.setFont("helvetica", "bold");
        pdf.text(`${detail.label}:`, margin, yPosition);
        pdf.setFont("helvetica", "normal");

        // Wrap long text
        const wrappedText = pdf.splitTextToSize(
          detail.value,
          contentWidth - labelWidth - 5,
        );
        pdf.text(wrappedText, margin + labelWidth, yPosition);

        yPosition += wrappedText.length * 5 + 2;
      });

      yPosition += 6;

      // Separator line
      pdf.setDrawColor(200, 200, 200);
      pdf.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 8;
    });

    // Save PDF
    pdf.save(
      `conversion_logs_export_${new Date().toISOString().split("T")[0]}.pdf`,
    );
  };

  const generatePauseOpportunityReport = () => {
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(16);
    pdf.text("Pause Opportunities Report", 14, 16);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);
    pdf.text(`Date Range: ${pauseOpportunitiesData.dateFrom} to ${pauseOpportunitiesData.dateTo}`, 14, 24);

    let y = 36;
    const summaryLines = [
      ["Total Opportunities", pauseOpportunitiesData.totalOpportunities],
      ["Average Duration", pauseOpportunitiesData.averageDuration],
      ["Total QR Conversions", pauseOpportunitiesData.totalConversions],
      ["Average Conversion Rate", pauseOpportunitiesData.clickThroughRate],
    ];

    summaryLines.forEach(([label, value]) => {
      pdf.setFont("helvetica", "bold");
      pdf.text(`${label}:`, 14, y);
      pdf.setFont("helvetica", "normal");
      pdf.text(String(value || "N/A"), 70, y);
      y += 7;
    });

    y += 6;
    pdf.setFont("helvetica", "bold");
    pdf.text("Publisher Breakdown", 14, y);
    y += 8;

    const publishers = pauseOpportunitiesData.publishers || [];
    if (publishers.length === 0) {
      pdf.setFont("helvetica", "normal");
      pdf.text("No publisher data available.", 14, y);
    } else {
      publishers.forEach((publisher, index) => {
        if (y > 274) {
          pdf.addPage();
          y = 18;
        }

        pdf.setFont("helvetica", "bold");
        pdf.text(`${index + 1}. ${publisher.name || "N/A"}`, 14, y);
        y += 6;

        pdf.setFont("helvetica", "normal");
        pdf.text(`Opportunities: ${publisher.opportunities || "N/A"}`, 20, y);
        y += 5;
        pdf.text(`Duration: ${publisher.duration || "N/A"}`, 20, y);
        y += 5;
        pdf.text(`Conversions: ${publisher.conversions || "N/A"}`, 20, y);
        y += 5;
        pdf.text(`Percentage: ${publisher.percentage || "N/A"}`, 20, y);
        y += 8;
      });
    }

    pdf.save(
      `pause_opportunity_report_${new Date().toISOString().split("T")[0]}.pdf`,
    );
  };

  const generateAttentionSpotlightReport = () => {
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(16);
    pdf.text("Attention Assurance Report", 14, 16);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);
    pdf.text("Report", 14, 24);

    let y = 36;
    const metricLines = [
      [
        "A2AR (%)",
        attentionMetrics?.a2ar?.percentage != null
          ? attentionMetrics.a2ar.percentage.toFixed(2)
          : "N/A",
      ],
      ["A2AR Tier", attentionMetrics?.a2ar?.label || "N/A"],
      [
        "ARV (sec)",
        attentionMetrics?.asv?.averageSeconds != null
          ? attentionMetrics.asv.averageSeconds.toFixed(2)
          : "N/A",
      ],
      ["ARV Tier", attentionMetrics?.asv?.label || "N/A"],
      [
        "ACI Score",
        attentionMetrics?.aci?.score != null
          ? attentionMetrics.aci.score.toFixed(2)
          : "N/A",
      ],
      ["ACI Level", attentionMetrics?.aci?.label || "N/A"],
    ];

    metricLines.forEach(([label, value]) => {
      pdf.setFont("helvetica", "bold");
      pdf.text(`${label}:`, 14, y);
      pdf.setFont("helvetica", "normal");
      pdf.text(String(value || "N/A"), 60, y);
      y += 8;
    });

    pdf.save(
      `attention_spotlight_report_${new Date().toISOString().split("T")[0]}.pdf`,
    );
  };

  const downloadScanData = async (scan) => {
    if (!scan) {
      return;
    }

    try {
      addToQueue(scan, "Moved to Report");
      setShowQueueModal(true);
      setDownloadedScanExports((prev) => ({
        ...prev,
        [getScanKey(scan)]: true,
      }));
    } catch (error) {
      console.error("Error moving scan to queue:", error);
      toast.error("Failed to move item to report", {
        containerId: "app-toast",
      });
    }
  };

  const visits = (summary.visitsByDate || []).map((v) => ({
    date: v._id,
    count: v.count,
  }));

  const deviceData = (summary.devices || []).map((d) => ({
    name: d._id || "unknown",
    count: d.count,
    percentage:
      summary.total > 0 ? ((d.count / summary.total) * 100).toFixed(1) : 0,
  }));

  const COLORS = ["#14b8a6", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"];

  const menuItems = [
    { label: "Performance Ledger", icon: BarChart3, tab: null },
    { label: "Queue", badge: queuedItems.length, icon: Archive, tab: "queue" },
    // { label: "Pause Opportunities", icon: Tv2, tab: "pause" },
    { label: "Verified QR conversions", icon: CheckCircle, tab: "conversions" },
    { label: "Attention Assurance", icon: Zap, tab: "spotlight" },
    { label: "Wallet Reconciliation", icon: Monitor, tab: "wallet" },
    { label: "Settings", icon: Settings, tab: "settings" },
  ];

  const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
  const hours12Options = [
    "12AM","1AM","2AM","3AM","4AM","5AM","6AM","7AM","8AM","9AM","10AM","11AM",
    "12PM","1PM","2PM","3PM","4PM","5PM","6PM","7PM","8PM","9PM","10PM","11PM","12AM",
  ];

  const triggerRefs = useRef({});

  const renderTimeDropdown = (id, value, setValue, options, label) => {
    const renderOption = (opt, idx) => (
      <div
        key={idx}
        onClick={() => {
          setValue(opt);
          setOpenDropdown(null);
        }}
        style={{
          height: "28px",
          display: "flex",
          alignItems: "center",
          padding: "0 8px",
          fontSize: "12px",
          fontWeight: opt === value ? "700" : "400",
          color: "#1E293B",
          fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          cursor: "pointer",
          background: opt === value ? "#F1F5F9" : "transparent",
        }}
      >
        {opt}
      </div>
    );
    return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2px", width: "100%" }}>
      <div
        style={{
          fontSize: "12px",
          fontWeight: "700",
          color: "#1E293B",
          fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          height: "12px",
          lineHeight: "12px",
          visibility: label ? "visible" : "hidden",
        }}
      >
        {label || "."}
      </div>
      <div style={{ position: "relative", width: "100%" }}>
        <div
          ref={(el) => { triggerRefs.current[id] = el; }}
          onClick={() => setOpenDropdown(openDropdown === id ? null : id)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "4px",
            border: "1px solid #94A3B8",
            borderRadius: "4px",
            padding: "4px 6px",
            background: "#fff",
            height: "36px",
            boxSizing: "border-box",
            cursor: "pointer",
            width: "100%",
            minWidth: "130px",
          }}
        >
          <span
            style={{
              fontSize: "12px",
              fontWeight: "700",
              color: "#1E293B",
              fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            }}
          >
            {value || "--"}
          </span>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
        {openDropdown === id && triggerRefs.current[id] && createPortal(
          <div
            data-dropdown-portal="true"
            className="time-dropdown-portal"
            style={{
              position: "fixed",
              top: (triggerRefs.current[id].getBoundingClientRect().bottom) + "px",
              left: (triggerRefs.current[id].getBoundingClientRect().left) + "px",
              zIndex: 99999,
              background: "#fff",
              border: "1px solid #E2E8F0",
              borderRadius: "4px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              width: triggerRefs.current[id].getBoundingClientRect().width + "px",
              maxHeight: "364px",
              overflowY: "auto",
              overscrollBehavior: "contain",
            }}
          >
            {options.map(renderOption)}
          </div>,
          document.body
        )}
      </div>
    </div>
    );
  };

  const renderMultiSelectDropdown = (id, selectedValues, setSelectedValues, options, allLabel, label) => {
    const allSelected = selectedValues.includes(allLabel);
    const concreteSelected = selectedValues.filter((v) => v && v !== allLabel);
    const displayText =
      allSelected || concreteSelected.length === 0
        ? allLabel
        : concreteSelected.length === 1
          ? concreteSelected[0]
          : `${concreteSelected.length} selected`;
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "2px", width: "100%" }}>
        <div style={{ fontSize: "9px", fontWeight: "500", color: "#64748B", fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", height: "9px", lineHeight: "9px", visibility: label ? "visible" : "hidden" }}>
          {label || "."}
        </div>
        <div style={{ position: "relative", width: "100%" }}>
          <div
            ref={(el) => { triggerRefs.current[id] = el; }}
            onClick={() => setOpenDropdown(openDropdown === id ? null : id)}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "4px",
              border: "1px solid #94A3B8",
              borderRadius: "4px",
              padding: "4px 6px",
              background: "#fff",
              height: "36px",
              boxSizing: "border-box",
              cursor: "pointer",
              width: "100%",
              minWidth: "130px",
            }}
          >
            <span style={{ fontSize: "12px", fontWeight: "700", color: "#1E293B", fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
              {displayText}
            </span>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
          {openDropdown === id && triggerRefs.current[id] && createPortal(
            <div data-dropdown-portal="true" style={{
              position: "fixed",
              top: triggerRefs.current[id].getBoundingClientRect().bottom + "px",
              left: triggerRefs.current[id].getBoundingClientRect().left + "px",
              zIndex: 99999,
              background: "#fff",
              border: "1px solid #E2E8F0",
              borderRadius: "4px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              maxHeight: "200px",
              overflowY: "auto",
              minWidth: Math.max(triggerRefs.current[id].getBoundingClientRect().width, 140) + "px",
            }}>
              <div
                key={allLabel}
                onClick={() => {
                  if (allSelected) {
                    setSelectedValues([]);
                  } else {
                    setSelectedValues([allLabel]);
                  }
                  setOpenDropdown(null);
                }}
                style={{
                  padding: "6px 8px",
                  fontSize: "12px",
                  fontWeight: "700",
                  color: "#1E293B",
                  fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  background: allSelected ? "#F1F5F9" : "transparent",
                  borderBottom: "1px solid #E2E8F0",
                }}
              >
                <input type="checkbox" checked={allSelected} readOnly style={{ margin: 0, cursor: "pointer" }} />
                {allLabel}
              </div>
              {options.filter(o => o !== allLabel).map((opt) => {
                const checked = selectedValues.includes(opt);
                return (
                  <div
                    key={opt}
                    onClick={() => {
                      if (allSelected) {
                        setSelectedValues([opt]);
                      } else {
                        const next = checked ? selectedValues.filter(v => v !== opt) : [...selectedValues, opt];
                        setSelectedValues(next.length === 0 ? [allLabel] : next);
                      }
                      setOpenDropdown(null);
                    }}
                    style={{
                      padding: "6px 8px",
                      fontSize: "12px",
                      fontWeight: checked ? "700" : "400",
                      color: "#1E293B",
                      fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      background: checked && !allSelected ? "#F1F5F9" : "transparent",
                    }}
                  >
                    <input type="checkbox" checked={checked && !allSelected} readOnly style={{ margin: 0, cursor: "pointer" }} />
                    {opt}
                  </div>
                );
              })}
            </div>,
            document.body
          )}
        </div>
      </div>
    );
  };

const renderExecutiveSummaryContent = (opts = {}) => {
    const inModal = !!opts.inModal;
    const hidePagination = !!opts.hidePagination;

              const allScans = qrScansData || [];
              const today = new Date();
              const dateParts = filterDateInput ? filterDateInput.split('-') : null;
              const filterDate = dateParts ? new Date(parseInt(dateParts[0]), parseInt(dateParts[1]) - 1, parseInt(dateParts[2])) : (selectedDate || today);
              const filterKey = `${filterDate.getFullYear()}-${filterDate.getMonth()}-${filterDate.getDate()}`;
              const parseHourLabel = (label) => {
                if (!label) return null;
                const m = /^(\d{1,2})\s*(AM|PM)$/i.exec(String(label).trim());
                if (!m) return null;
                const h = parseInt(m[1], 10);
                return m[2].toUpperCase() === "PM" ? (h % 12) + 12 : (h % 12);
              };
              const from24 = parseHourLabel(fromHour);
              const to24 = parseHourLabel(toHour);
              const fromMinTotal = from24 !== null ? from24 * 60 : null;
              const toMinTotal = to24 !== null ? to24 * 60 : null;
              const filteredScans = allScans.filter((scan) => {
                if (!scan.timestamp) return false;
                const d = new Date(scan.timestamp);
                const sk = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
                if (sk !== filterKey) return false;
                const scanMinTotal = d.getHours() * 60 + d.getMinutes();
                if (fromMinTotal !== null && scanMinTotal < fromMinTotal) return false;
                if (toMinTotal !== null && scanMinTotal > toMinTotal) return false;
                const scanQr = String(scan.qrCode || scan.qrId || "").trim();
                const qrMatches =
                  selectedQrCodes.includes("All QR Scan ID's") ||
                  selectedQrCodes.some(
                    (sel) =>
                      sel &&
                      sel !== "All QR Scan ID's" &&
                      String(sel).trim() === scanQr,
                  );
                if (!qrMatches) return false;
                const scanProgram = (scan.program || "").trim();
                const progMatches =
                  selectedPrograms.includes("All Programs") ||
                  selectedPrograms.some((sel) => {
                    if (!sel || sel === "All Programs") return false;
                    const selLower = sel.toLowerCase();
                    const progLower = scanProgram.toLowerCase();
                    if (progLower === selLower) return true;
                    // Short filter label vs full episode / promo titles
                    if (progLower.startsWith(selLower) || progLower.includes(selLower)) {
                      return true;
                    }
                    // Legacy empty/TBD rows defaulted to The Z Suite
                    if (selLower === "the z suite") {
                      return (
                        !progLower ||
                        progLower === "n/a" ||
                        progLower === "(tbd)" ||
                        progLower.includes("z suite")
                      );
                    }
                    if (selLower === "big mood") {
                      return progLower.includes("big mood");
                    }
                    // College Football / College Basketball / any new backend program
                    return false;
                  });
                if (!progMatches) return false;
                if (filterStatus === "Verified" && !scan.conversion) return false;
                if (filterStatus === "Pending" && scan.conversion) return false;
                return true;
              });

              const renderNormDevice = (d) => {
                if (!d) return '';
                const p = d.split('/').map(x => x.trim());
                let os = p[0], br = p[1];
                if (os && os.toLowerCase() === 'mobile') { os = p[1]; br = p[2]; }
                br = br ? br.replace(/^Mobile\s+/, '') : '';
                return `${os || ''}/${br || ''}`;
              };
              const renderSeen = new Set();
              const uniqueScans = filteredScans.filter((scan) => {
                const ts = typeof scan.timestamp === 'string' ? scan.timestamp : new Date(scan.timestamp).toISOString();
                const k = `${ts.slice(0, 19)}|${scan.qrCode}|${scan.publisher}|${scan.program}|${renderNormDevice(scan.device)}`;
                if (renderSeen.has(k)) return false;
                renderSeen.add(k);
                return true;
              });
              const hasData = uniqueScans.length > 0;
              const uniquePublishersCount = new Set(uniqueScans.map(s => (s.publisher || "").toLowerCase().trim()).filter(Boolean)).size;
              // All QR code scans for the selected day (timestamps rendered)
              const totalTimestampsRendered = allScans.filter((scan) => {
                if (!scan.timestamp) return false;
                const d = new Date(scan.timestamp);
                return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}` === filterKey;
              }).length;
              const verifiedConversionsCount = uniqueScans.filter((s) => !s.isDuplicate).length;
              const totalPages = 50;
              const safePage = Math.max(1, Math.min(page, totalPages));
              const paginatedScans = uniqueScans.slice((safePage - 1) * rowsPerPage, safePage * rowsPerPage);
              conversionsPageCountRef.current = paginatedScans.length;
              const getPageNumbers = () => {
                const pgs = [];
                if (safePage <= 5) {
                  for (let i = 1; i <= Math.min(5, totalPages); i++) pgs.push(i);
                  if (totalPages > 5) pgs.push('...');
                } else {
                  pgs.push(1);
                  pgs.push('...');
                  const start = Math.max(2, safePage - 2);
                  const end = Math.min(safePage + 2, totalPages);
                  for (let i = start; i <= end; i++) {
                    if (i < totalPages || i === safePage) pgs.push(i);
                  }
                  if (safePage < totalPages - 2) pgs.push('...');
                }
                return pgs;
              };
              const pageNumbers = getPageNumbers();
              return (
                <>
                  <div style={{ height: inModal ? "auto" : "100%", display: "flex", flexDirection: "column", overflow: inModal ? "visible" : "hidden" }}>
                    <div style={{ flexShrink: 0, padding: "0 20px" }}>
                      <div style={{ padding: "8px 0 0 0" }}>
                        <div
                          style={{
                            backgroundColor: "#e8e8e8",
                            padding: inModal ? "8px 14px" : "12px 20px",
                            borderRadius: 0,
                            width: "calc(100% + 40px)",
                            marginLeft: "-20px",
                            marginRight: "-20px",
                            boxSizing: "border-box",
                          }}
                        >
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "repeat(5, 1fr)",
                              gap: "12px",
                              marginBottom: "8px",
                            }}
                          >
                            <div style={{ textAlign: "center" }}>
                              <div
                                style={{
                                  fontSize: inModal ? "10px" : "13px",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  color: "#000000",
                                  fontWeight: "700",
                                  letterSpacing: "0.6px",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                PUBLISHERS
                              </div>
                            </div>
                            <div style={{ textAlign: "center" }}>
                              <div
                                style={{
                                  fontSize: inModal ? "10px" : "13px",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  color: "#000000",
                                  fontWeight: "700",
                                  letterSpacing: "0.6px",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                TOTAL TIMESTAMPS RENDERED
                              </div>
                            </div>
                            <div style={{ textAlign: "center" }}>
                              <div
                                style={{
                                  fontSize: inModal ? "10px" : "13px",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  color: "#000000",
                                  fontWeight: "700",
                                  letterSpacing: "0.6px",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                TOTAL QR SCAN ID
                              </div>
                            </div>
                            <div style={{ textAlign: "center" }}>
                              <div
                                style={{
                                  fontSize: inModal ? "10px" : "13px",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  color: "#000000",
                                  fontWeight: "700",
                                  letterSpacing: "0.6px",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                INVALID TRAFFIC DETECTED
                              </div>
                            </div>
                            <div style={{ textAlign: "center" }}>
                              <div
                                style={{
                                  fontSize: inModal ? "10px" : "13px",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  color: "#000000",
                                  fontWeight: "700",
                                  letterSpacing: "0.6px",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                VERIFIED TIMESTAMP CONVERSIONS
                              </div>
                            </div>
                          </div>

                          <div
                            style={{
                              borderTop: "6px solid #ffffff",
                              marginBottom: inModal ? "6px" : "12px",
                              marginLeft: "-16px",
                              marginRight: "-16px",
                            }}
                          ></div>

                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "repeat(5, 1fr)",
                              gap: "12px",
                            }}
                          >
                            <div style={{ textAlign: "center" }}>
                              <div
                                style={{
                                  fontSize: inModal ? "14px" : "20px",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  fontWeight: "400",
                                }}
                              >
                                {uniquePublishersCount}
                              </div>
                            </div>
                            <div style={{ textAlign: "center" }}>
                              <div
                                style={{
                                  fontSize: inModal ? "14px" : "20px",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  fontWeight: "400",
                                }}
                              >
                                {totalTimestampsRendered.toLocaleString() || "0"}
                              </div>
                            </div>
                            <div style={{ textAlign: "center" }}>
                              <div
                                style={{
                                  fontSize: inModal ? "14px" : "20px",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  fontWeight: "400",
                                }}
                              >
                                {todayUniqueQrCount.toLocaleString() || "0"}
                              </div>
                            </div>
                            <div style={{ textAlign: "center" }}>
                              <div
                                style={{
                                  fontSize: inModal ? "14px" : "20px",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  fontWeight: "400",
                                }}
                              >
                                {invalidTrafficTotal.toLocaleString() || "0"}
                              </div>
                            </div>
                            <div style={{ textAlign: "center" }}>
                              <div
                                style={{
                                  fontSize: inModal ? "14px" : "20px",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  fontWeight: "400",
                                }}
                              >
                                {verifiedConversionsCount.toLocaleString() || "0"}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div
                          style={{
                            height: "6px",
                            background: "#fbbf24",
                            width: "calc(100% + 40px)",
                            marginLeft: "-20px",
                            marginRight: "-20px",
                          }}
                        />
                      </div>
                    </div>
                    <div style={{ flex: "1", display: "flex", flexDirection: "column" }}>
                      <div style={{ flexShrink: 0, padding: "0 20px" }}>
                        {/* TIMESTAMP FILTERS */}
                        {!inModal && (
                        <div
                          style={{
                            border: "2px solid #2563EB",
                            borderRadius: "6px",
                            background: "#fff",
                            padding: "2px 12px",
                            margin: "2px -20px",
                            overflow: "visible",
                            width: "calc(100% + 40px)",
                            boxSizing: "border-box",
                          }}
                        >

                          <div
                            ref={dropdownRef}
                            style={{
                              display: "flex",
                              alignItems: "flex-end",
                              flexWrap: inModal ? "wrap" : "nowrap",
                              gap: "6px",
                              flexDirection: isMobileFilters && showMoreFilters ? "column" : "row",
                              justifyContent: "space-evenly",
                            }}
                          >
{!inModal && (
                            <div style={{ display: "flex", flexDirection: "column" }}>
                              <div
                                style={{
                                  fontSize: "12px",
                                  fontWeight: "700",
                                  color: "#000000",
                                  fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  padding: "4px 0 10px",
                                  cursor: "help",
                                  width: "fit-content",
                                }}
                                onMouseEnter={(e) => {
                                  const rect = e.currentTarget.getBoundingClientRect();
                                  setTargetedSearchTip({
                                    top: rect.bottom + 8,
                                    left: rect.left + rect.width / 2,
                                  });
                                }}
                                onMouseLeave={() => setTargetedSearchTip(null)}
                              >
                                Targeted Search
                              </div>
                              {targetedSearchTip &&
                                createPortal(
                                  <div
                                    role="tooltip"
                                    style={{
                                      position: "fixed",
                                      top: targetedSearchTip.top,
                                      left: targetedSearchTip.left,
                                      transform: "translateX(-50%)",
                                      width: "max-content",
                                      maxWidth: "300px",
                                      background: "#c1e5f5",
                                      color: "#0f172a",
                                      border: "1px solid #000000",
                                      padding: "10px 12px",
                                      pointerEvents: "none",
                                      zIndex: 10000,
                                      textAlign: "center",
                                      whiteSpace: "normal",
                                      boxShadow: "0 4px 14px rgba(15, 23, 42, 0.18)",
                                      fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                    }}
                                  >
                                    <div
                                      style={{
                                        fontSize: "12px",
                                        fontWeight: "700",
                                        textTransform: "uppercase",
                                        color: "#0f172a",
                                        lineHeight: 1.3,
                                        marginBottom: "4px",
                                      }}
                                    >
                                      TARGETED SEARCH
                                    </div>
                                    <div
                                      style={{
                                        fontSize: "12px",
                                        fontWeight: "400",
                                        color: "#1e293b",
                                        lineHeight: 1.35,
                                      }}
                                    >
                                      Allows you search and filter reports by day, time, program and  QR scan ID,
                                    </div>
                                  </div>,
                                  document.body
                                )}
                              <div
                                ref={calendarTriggerRef}
                                style={{ display: "flex", alignItems: "center", gap: "12px" }}
                              >
                                <img
                                  src="/calendar.png"
                                  alt="Calendar"
                                  onClick={() => setCalendarOpen(!calendarOpen)}
                                  style={{ height: "40px", width: "40px", cursor: "pointer" }}
                                />
                                <span
                                  style={{
                                    fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                    fontSize: "16px",
                                    fontWeight: "600",
                                    color: "#ffffff",
                                    whiteSpace: "nowrap",
                                    background: "#112c4e",
                                    padding: "6px 14px",
                                    borderRadius: "4px",
                                  }}
                                >
                                  {(selectedDate || new Date()).toLocaleDateString("en-US")}
                                </span>
                                 {calendarOpen && calendarTriggerRef.current && createPortal(
                                  <div data-dropdown-portal="true" style={{
                                    position: "fixed",
                                    top: (calendarTriggerRef.current.getBoundingClientRect().bottom + 6) + "px",
                                    left: (calendarTriggerRef.current.getBoundingClientRect().left + calendarTriggerRef.current.offsetWidth / 2 - 130) + "px",
                                    background: "#ffffff",
                                    border: "1px solid #cbd5e1",
                                    borderRadius: "6px",
                                    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.25)",
                                    padding: "12px",
                                    width: "260px",
                                    zIndex: 99999,
                                  }}>
                                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
                                      <button onClick={prevMonth} style={{ background: "none", border: "none", fontSize: "20px", fontWeight: "700", color: "#112c4e", cursor: "pointer", padding: "2px 8px", borderRadius: "4px" }}>‹</button>
                                      <span style={{ fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", fontSize: "14px", fontWeight: "700", color: "#112c4e" }}>{monthNames[viewMonth]} {viewYear}</span>
                                      <button onClick={nextMonth} style={{ background: "none", border: "none", fontSize: "20px", fontWeight: "700", color: "#112c4e", cursor: "pointer", padding: "2px 8px", borderRadius: "4px" }}>›</button>
                                    </div>
                                    <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "0", marginBottom: "4px" }}>
                                      {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                                        <div key={d} style={{ textAlign: "center", fontSize: "11px", fontWeight: "700", color: "#64748b", padding: "2px 0", textTransform: "uppercase" }}>{d}</div>
                                      ))}
                                    </div>
                                    <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px" }}>
                                      {calendarDays.map((day, i) => (
                                        <button
                                          key={i}
                                          disabled={!day}
                                          onClick={() => day && pickDate(day)}
                                          style={{
                                            display: "flex", alignItems: "center", justifyContent: "center",
                                            width: "32px", height: "32px", border: "none", borderRadius: "50%",
                                            background: day && isSameDay(day) ? "#112c4e" : "none",
                                            fontSize: "13px", fontWeight: day && isToday(day) ? "700" : "500",
                                            color: day && isSameDay(day) ? "#ffffff" : day && isToday(day) ? "#0284c7" : "#1e293b",
                                            cursor: day ? "pointer" : "default", margin: "0 auto",
                                          }}
                                        >
                                          {day || ""}
                                        </button>
                                      ))}
                                    </div>
                                  </div>,
                                  document.body
                                )}
                              </div>
                            </div>

)}

                            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                              {renderTimeDropdown("fromHour", fromHour, setFromHour, hours12Options, "From Time")}
                            </div>

                            {(!isMobileFilters || showMoreFilters) && (
                              <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                                {renderTimeDropdown("toHour", toHour, setToHour, hours12Options, "To Time")}
                              </div>
                            )}

                            {(!isMobileFilters || showMoreFilters) && (
                              <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                                <div
                                  style={{
                                    fontSize: "12px",
                                    fontWeight: "700",
                                    color: "#1E293B",
                                    fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                    padding: "2px 10px",
                                  }}
                                >
                                  Program
                                </div>
                                {renderMultiSelectDropdown(
                                  "programDropdown",
                                  selectedPrograms,
                                  setSelectedPrograms,
                                  [
                                    "All Programs",
                                    ...(programsList.length
                                      ? programsList
                                      : [
                                          "The Z Suite",
                                          "Big Mood",
                                          "College Football",
                                          "College Basketball",
                                        ]),
                                  ],
                                  "All Programs",
                                  "",
                                )}
                              </div>
                            )}

                            {(!isMobileFilters || showMoreFilters) && (
                              <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                                <div
                                  style={{
                                    fontSize: "12px",
                                    fontWeight: "700",
                                    color: "#1E293B",
                                    fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                    padding: "2px 10px",
                                  }}
                                >
                                  QR SCAN ID
                                </div>
                                {renderMultiSelectDropdown("qrCodeDropdown", selectedQrCodes, setSelectedQrCodes, ["All QR Scan ID's", ...qrCodesList], "All QR Scan ID's", "")}
                              </div>
                            )}

                            <div style={{ display: "flex", flexDirection: "column", gap: "2px", alignItems: "center" }}>
                              <div
                                style={{
                                  fontSize: "12px",
                                  fontWeight: "700",
                                  color: "#1E293B",
                                  fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  padding: "2px 10px",
                                  textAlign: "center",
                                  width: "100%",
                                }}
                              >
                                Actions
                              </div>
                              <div
                                style={{
                                  fontSize: "9px",
                                  fontWeight: "500",
                                  color: "#64748B",
                                  fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  height: "9px",
                                  lineHeight: "9px",
                                  visibility: "hidden",
                                  width: "100%",
                                }}
                              >
                                .
                              </div>
                              <div style={{ display: "flex", flexDirection: "row", gap: "8px", alignItems: "flex-end", justifyContent: "center" }}>
                              <button
                                onClick={() => {
                                  setFilterDateInput(filterDateInput || "");
                                }}
                                style={{
                                  background: "#112c4e",
                                  color: "#fff",
                                  border: "none",
                                  borderRadius: "0px",
                                  padding: "0 14px",
                                  height: "36px",
                                  fontSize: "12px",
                                  fontWeight: "700",
                                  cursor: "pointer",
                                  fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  gap: "3px",
                                  whiteSpace: "nowrap",
                                  boxSizing: "border-box",
                                  flexShrink: 0,
                                }}
                              >
                                Search
                              </button>

                              <button
                                onClick={() => {
                                  setFilterDateInput("");
                                  setFilterQrInput("All QR Scan ID's");
                                  setFilterProgram("All Programs");
                                  setSelectedPrograms(["All Programs"]);
                                  setSelectedQrCodes(["All QR Scan ID's"]);
                                  setFilterStatus("All");
                                  setFromHour("");
                                  setToHour("");
                                }}
                                style={{
                                  background: "none",
                                  border: "2px dotted #000",
                                  color: "#2563EB",
                                  fontSize: "12px",
                                  fontWeight: "700",
                                  cursor: "pointer",
                                  fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  padding: "0 14px",
                                  height: "36px",
                                  boxSizing: "border-box",
                                  whiteSpace: "nowrap",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  flexShrink: 0,
                                }}
                              >
                                Clear
                              </button>

                              <button
                                onClick={() => {
                                  try {
                                    localStorage.setItem(
                                      "ipauseads-saved-filters",
                                      JSON.stringify({
                                        filterDateInput,
                                        fromHour,
                                        toHour,
                                        selectedPrograms,
                                        selectedQrCodes,
                                        filterStatus,
                                      }),
                                    );
                                    alert("Filters saved.");
                                  } catch (e) {
                                    // ignore storage errors
                                  }
                                }}
                                style={{
                                  background: "#112c4e",
                                  color: "#fff",
                                  border: "none",
                                  borderRadius: "0px",
                                  padding: "0 14px",
                                  height: "36px",
                                  fontSize: "12px",
                                  fontWeight: "700",
                                  cursor: "pointer",
                                  fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  gap: "3px",
                                  whiteSpace: "nowrap",
                                  boxSizing: "border-box",
                                  flexShrink: 0,
                                }}
                              >
                                Save
                              </button>
                            </div>
                            </div>

                            {isMobileFilters && (
                              <button
                                onClick={() => setShowMoreFilters(false)}
                                style={{
                                  background: "none",
                                  border: "none",
                                  color: "#2563EB",
                                  fontSize: "11px",
                                  fontWeight: "700",
                                  cursor: "pointer",
                                  fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  padding: "4px 8px",
                                  whiteSpace: "nowrap",
                                  flexShrink: 0,
                                }}
                              >
                                See Less ▲
                              </button>
                            )}
                          </div>

                          {isMobileFilters && !showMoreFilters && (
                            <div style={{ display: "flex", justifyContent: "center", marginTop: "4px" }}>
                              <button
                                onClick={() => setShowMoreFilters(true)}
                                style={{
                                  background: "none",
                                  border: "none",
                                  color: "#2563EB",
                                  fontSize: "11px",
                                  fontWeight: "700",
                                  cursor: "pointer",
                                  fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  padding: "4px 8px",
                                }}
                              >
                                See More ▼
                              </button>
                            </div>
                          )}
                        </div>
                        )}
                      </div>

                      <div style={{ overflowY: inModal ? "visible" : "auto", padding: "0 20px", paddingBottom: inModal ? "44px" : "80px", flex: inModal ? "none" : "1" }}>
                        <div className="dashboard-table-container" style={{ fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", width: "calc(100% + 40px)", marginLeft: "-20px", marginRight: "-20px", boxSizing: "border-box" }}>
                          {(() => {
                            if (qrScansLoading) {
                              return (
                                <div style={{ textAlign: "center", padding: "40px", color: "#64748b", fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
                                  Loading verified conversions…
                                </div>
                              );
                            }
                            if (!hasData) {
                              return (
                                <div style={{ textAlign: "center", padding: "40px", color: "#64748b", fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
                                  No verified engagements found for this period.
                                </div>
                              );
                            }
                            if (paginatedScans.length === 0) {
                              return (
                                <div style={{ textAlign: "center", padding: "40px", color: "#64748b", fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
                                  No data available for this page.
                                </div>
                              );
                            }
                            const rowsPerBlock = 5;
                            const blocks = [
                              paginatedScans.slice(0, rowsPerBlock),
                              paginatedScans.slice(rowsPerBlock, rowsPerBlock * 2),
                              paginatedScans.slice(rowsPerBlock * 2, rowsPerBlock * 3),
                            ];
                            return (
                              <div className="settlement-grid">
                                {blocks.map((block, blockIdx) => (
                                  <div key={blockIdx}>
                                    <table className="settlement-detail-table">
                                      <thead>
                                        <tr>
                                          <th className="ts-col">TIMESTAMP</th>
                                          <th className="vc-col"><span className="hdr-full">VERIFIED CONVERSIONS</span><span className="hdr-mobile">VC</span></th>
                                          <th className="st-col"><span className="hdr-full">SETTLEMENT</span><span className="hdr-mobile">S</span></th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {block.map((scan) => (
                                          <tr key={`${scan.timestamp || ''}_${scan.qrCode || ''}_${scan.publisher || ''}`}>
                                            <td className="ts-col">
                                              {scan.timestamp
                                                ? <span className="ts-wrap"><span className="ts-date">{new Date(scan.timestamp).toLocaleDateString()}</span><span className="ts-sep">, </span><span className="ts-time">{new Date(scan.timestamp).toLocaleTimeString()}</span></span>
                                                : "N/A"}
                                            </td>
                                            <td className="vc-col">
                                              <button
                                                className="btn-view-logs"
                                                style={{ background: scan.isDuplicate ? "#b91c1c" : "var(--accent)" }}
                                                onClick={() => {
                                                  setSelectedLogRow(scan);
                                                  setShowVerifiedModal(true);
                                                }}
                                                title="View verification details"
                                              >
                                                VIEW
                                              </button>
                                            </td>
                                            <td className="st-col">
                                              <button
                                                className="btn-view-logs"
                                                style={{ background: scan.isDuplicate ? "#b91c1c" : "var(--accent)" }}
                                                onClick={() => {
                                                  setSelectedLogRow(scan);
                                                  setShowQueueModal(true);
                                                }}
                                              >
                                                VIEW
                                              </button>
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                ))}
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                  </div>

                  {!hidePagination && (
                  <div style={{
                    position: inModal ? "absolute" : "fixed",
                    bottom: inModal ? "0px" : "60px",
                    zIndex: 40,
                    left: 0,
                    right: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: inModal ? "wrap" : "nowrap",
                    padding: inModal ? "10px 8px" : "16px 24px",
                    background: "#fff",
                    borderTop: "1px solid #E2E8F0",
                    borderBottom: "1px solid #E2E8F0",
                    fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                    fontSize: "13px",
                    color: "#1E293B",
                    boxSizing: "border-box",
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontWeight: "400" }}>Rows per page:</span>
                      <select
                        value={rowsPerPage}
                        onChange={(e) => { setRowsPerPage(Number(e.target.value)); setPage(1); setGoToPage("1"); }}
                        style={{
                          border: "1px solid #E2E8F0",
                          borderRadius: "4px",
                          padding: "4px 24px 4px 8px",
                          fontSize: "13px",
                          fontWeight: "700",
                          color: "#1E293B",
                          background: "#fff",
                          fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                          cursor: "pointer",
                          appearance: "none",
                          WebkitAppearance: "none",
                          MozAppearance: "none",
                          backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='%2394A3B8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E\")",
                          backgroundRepeat: "no-repeat",
                          backgroundPosition: "right 6px center",
                          backgroundSize: "10px",
                          outline: "none",
                        }}
                      >
                        <option value={15}>15</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                      </select>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                      <button
                        disabled={safePage === 1}
                        onClick={() => { const np = Math.max(1, safePage - 1); setPage(np); setGoToPage(String(np)); }}
                        style={{
                          padding: "6px 12px",
                          border: safePage === 1 ? "none" : "1px solid #E2E8F0",
                          borderRadius: "4px",
                          background: safePage === 1 ? "#E2E8F0" : "#fff",
                          color: safePage === 1 ? "#94A3B8" : "#1E293B",
                          fontSize: "12px",
                          fontWeight: "600",
                          fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                          cursor: safePage === 1 ? "default" : "pointer",
                          outline: "none",
                        }}
                      >
                        « Previous
                      </button>
                      {pageNumbers.map((p, idx) =>
                        p === '...' ? (
                          <span key={`ellipsis-${idx}`} style={{ padding: "0 4px", color: "#94A3B8", fontSize: "13px" }}>...</span>
                        ) : (
                          <button
                            key={p}
                            onClick={() => { setPage(p); setGoToPage(String(p)); }}
                            style={{
                              minWidth: inModal ? "28px" : "36px",
                              height: inModal ? "28px" : "36px",
                              padding: "0 8px",
                              border: p === safePage ? "none" : "1px solid #E2E8F0",
                              borderRadius: "4px",
                              background: p === safePage ? "#0047AB" : "#fff",
                              color: p === safePage ? "#fff" : "#1E293B",
                              fontSize: "13px",
                              fontWeight: p === safePage ? "700" : "500",
                              fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                              cursor: "pointer",
                              outline: "none",
                            }}
                          >
                            {p}
                          </button>
                        )
                      )}
                      <button
                        disabled={safePage === totalPages}
                        onClick={() => { const np = Math.min(totalPages, safePage + 1); setPage(np); setGoToPage(String(np)); }}
                        style={{
                          padding: "6px 12px",
                          border: safePage === totalPages ? "none" : "1px solid #E2E8F0",
                          borderRadius: "4px",
                          background: safePage === totalPages ? "#E2E8F0" : "#fff",
                          color: safePage === totalPages ? "#94A3B8" : "#1E293B",
                          fontSize: "12px",
                          fontWeight: "600",
                          fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                          cursor: safePage === totalPages ? "default" : "pointer",
                          outline: "none",
                        }}
                      >
                        Next »
                      </button>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontWeight: "400" }}>Go to page:</span>
                      <input
                        type="text"
                        value={goToPage}
                        onChange={(e) => setGoToPage(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            const val = parseInt(goToPage, 10);
                            if (!isNaN(val) && val >= 1 && val <= totalPages) {
                              setPage(val);
                            } else {
                              setGoToPage(String(safePage));
                            }
                          }
                        }}
                        style={{
                          width: "48px",
                          height: inModal ? "28px" : "36px",
                          textAlign: "center",
                          border: "1px solid #E2E8F0",
                          borderRadius: "4px",
                          padding: "0 8px",
                          fontSize: "13px",
                          fontWeight: "700",
                          color: "#1E293B",
                          fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                          outline: "none",
                          boxSizing: "border-box",
                        }}
                      />
                      <button
                        onClick={() => {
                          const val = parseInt(goToPage, 10);
                          if (!isNaN(val) && val >= 1 && val <= totalPages) {
                            setPage(val);
                          } else {
                            setGoToPage(String(safePage));
                          }
                        }}
                        style={{
                          padding: "0 16px",
                          height: inModal ? "28px" : "36px",
                          border: "none",
                          borderRadius: "4px",
                          background: "#0047AB",
                          color: "#fff",
                          fontSize: "12px",
                          fontWeight: "700",
                          fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                          cursor: "pointer",
                          outline: "none",
                        }}
                      >
                        Go
</button>
                    </div>
                  </div>
                  )}
                </>
              );
  };
  return (
    <div
      className="dashboard-main-content"
      style={{
        position: "relative",
        width: "100%",
        overflow: "hidden",
        margin: 0,
        padding: 0,
      }}
    >
      {activeTab === null && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: "100vw",
            height: "100vh",
            overflow: "hidden",
            margin: 0,
            padding: 0,
            zIndex: 0,
          }}
        >
          <video
            autoPlay
            muted
            loop
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              zIndex: 0,
              opacity: 1,
            }}
          >
            <source src="/background.mp4" type="video/mp4" />
          </video>
        </div>
      )}
      <div
        style={{
          position: "relative",
          zIndex: activeTab === null ? 1 : "auto",
          width: "100%",
          minHeight: activeTab === null ? "100vh" : "auto",
          overflow: activeTab === null ? "auto" : "visible",
          margin: 0,
          padding: 0,
        }}
      >
        {activeTab === null && (
          <div
            className="view-container animate-fade-in"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              width: "100vw",
              height: "100vh",
              margin: 0,
              padding: 0,
              boxSizing: "border-box",
              zIndex: 1,
            }}
          >
            <div style={{ textAlign: "center" }}>
              <h2
                style={{
                  fontSize: "22px",
                  fontWeight: "bold",
                  color: "#ffffff",
                  margin: 0,
                  letterSpacing: "0.5px",
                  fontFamily:
                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                }}
              >
                {(selectedDate || new Date()).toLocaleDateString("en-US")}
              </h2>
            </div>
          </div>
        )}

        {activeTab === "conversions" &&
          (() => {
            if (currentView === 'SETTLEMENT_DETAIL') {
              return renderExecutiveSummaryContent();
            }
            // MAIN_TABLE default view - shared component
            return (
              <ConversionsMainTable
                scansData={qrScansData}
                loading={qrScansLoading}
                onPageCountChange={(count) => { conversionsPageCountRef.current = count; }}
                onViewVerified={(scan) => { setSelectedLogRow(scan); setShowVerifiedModal(true); }}
                onViewSettlement={(scan) => { setSelectedLogRow(scan); setShowQueueModal(true); }}
              />
            );
          })()}

        {activeTab === "spotlight" && (
          <div className="view-container animate-fade-in">
            <div
              style={{
                padding: "20px",
                background: "white",
                borderRadius: "12px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              }}
            >
              <h2 style={{ marginBottom: "16px" }}>Attention Assurance</h2>
              <p>This section is under construction to match the new design.</p>
            </div>
          </div>
        )}

        {activeTab === "pause" && (
          <div className="view-container animate-fade-in">
            <div style={{ padding: "8px 20px 20px 20px" }}>
              <div
                style={{
                  backgroundColor: "#e8e8e8",
                  padding: "16px",
                  borderRadius: "6px",
                  marginBottom: "8px",
                  marginLeft: "-16px",
                  marginRight: "-16px",
                  paddingLeft: "16px",
                  paddingRight: "16px",
                }}
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: "12px",
                    marginBottom: "12px",
                  }}
                >
                  <div style={{ textAlign: "center" }}>
                    <div
                      style={{
                        fontSize: "14px",
                        color: "#000000",
                        fontWeight: "bold",
                      }}
                    >
                      Total Opportunities
                    </div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div
                      style={{
                        fontSize: "14px",
                        color: "#000000",
                        fontWeight: "bold",
                      }}
                    >
                      Average Duration
                    </div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div
                      style={{
                        fontSize: "14px",
                        color: "#000000",
                        fontWeight: "bold",
                      }}
                    >
                      Total Conversions
                    </div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div
                      style={{
                        fontSize: "14px",
                        color: "#000000",
                        fontWeight: "bold",
                      }}
                    >
                      Average Conversion Rate
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    borderTop: "3px solid #1e293b",
                    marginBottom: "12px",
                    marginLeft: "-16px",
                    marginRight: "-16px",
                  }}
                ></div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: "12px",
                  }}
                >
                  <div style={{ textAlign: "center" }}>
                    <div
                      style={{
                        fontSize: "14px",
                        fontWeight: "bold",
                        color: "#000000",
                      }}
                    >
                      (----)
                    </div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div
                      style={{
                        fontSize: "14px",
                        fontWeight: "bold",
                        color: "#000000",
                      }}
                    >
                      (----)
                    </div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div
                      style={{
                        fontSize: "14px",
                        fontWeight: "bold",
                        color: "#000000",
                      }}
                    >
                      (----)
                    </div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div
                      style={{
                        fontSize: "14px",
                        fontWeight: "bold",
                        color: "#000000",
                      }}
                    >
                      (----)
                    </div>
                  </div>
                </div>
              </div>

              <div className="dashboard-table-container">
                <table className="pause-opportunities-table">
                  <thead>
                    <tr>
                      <th>PUBLISHER</th>
                      <th>OPPORTUNITIES</th>
                      <th>DURATION</th>
                      <th>CONVERSIONS</th>
                      <th>CTR</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pauseOpportunitiesData.publishers &&
                      pauseOpportunitiesData.publishers.length > 0 ? (
                      pauseOpportunitiesData.publishers.map((pub, idx) => (
                        <tr key={idx}>
                          <td>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                              }}
                            >
                              <PublisherIcon name={pub.name} />
                              {pub.name}
                            </div>
                          </td>
                          <td>(—)</td>
                          <td>(—)</td>
                          <td>(—)</td>
                          <td>(—)</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="5"
                          style={{
                            textAlign: "center",
                            padding: "40px",
                            color: "#64748b",
                          }}
                        >
                          No data available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "queue" && (
          <div className="view-container animate-fade-in">
            <div style={{ padding: "20px" }}>
              <h2 style={{ marginBottom: "16px" }}>Reports</h2>
              <div className="dashboard-table-container">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th>DATE</th>
                      <th>QR CODE</th>
                      <th>PUBLISHER</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {queuedItems && queuedItems.length > 0 ? (
                      queuedItems.map((item, idx) => (
                        <tr key={idx}>
                          <td>{item.date || "N/A"}</td>
                          <td>{item.qrCode || item.qrCodeId || "N/A"}</td>
                          <td>{item.publisher || "N/A"}</td>
                          <td>
                            <span
                              style={{
                                background: "#dcfce7",
                                color: "#166534",
                                padding: "4px 8px",
                                borderRadius: "4px",
                                fontSize: "12px",
                              }}
                            >
                              Queued
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="4"
                          style={{
                            textAlign: "center",
                            padding: "40px",
                            color: "#64748b",
                          }}
                        >
                          Report is empty
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        <GuideAndInsights activeTab={activeTab} />

        {/* Modals - Keeping them for functionality */}
        {showQueueModal && (
          <div
            className="modal-overlay"
            onClick={() => setShowQueueModal(false)}
            style={{ zIndex: 3000 }}
          >
            <div
              className="modal-large"
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: "900px",
                display: "flex",
                height: "auto",
                maxHeight: "70vh",
              }}
            >
              {/* Main Content */}
              <div
                style={{ flex: 1, display: "flex", flexDirection: "column" }}
              >
                <header className="modal-header-simple" style={{ padding: 0 }}>
                  <div style={{ width: "100%" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "flex-start",
                        alignItems: "center",
                        backgroundColor: "#112c4e",
                        padding: "8px 16px",
                      }}
                    >
                      <div
                        style={{
                          backgroundImage: "url('/picture2.png')",
                          backgroundSize: "cover",
                          backgroundPosition: "center",
                          padding: "0px 10px",
                          borderRadius: "4px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "fit-content",
                          height: "30px",
                        }}
                      >
                        <img
                          src="/logo.png"
                          alt="iPause Ads Logo"
                          style={{
                            height: "40px",
                            width: "auto",
                            maxWidth: "120px",
                            objectFit: "contain",
                          }}
                        />
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                          marginLeft: "auto",
                        }}
                      >
                        <button
                          className="close-btn"
                          onClick={() => setShowQueueModal(false)}
                          style={{
                            border: "2px solid #ffffff",
                            padding: "0 8px",
                            borderRadius: "4px",
                            backgroundColor: "transparent",
                            cursor: "pointer",
                            height: "30px",
                            lineHeight: "30px",
                            fontSize: "16px",
                            color: "#ffffff",
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        backgroundColor: "#c8c8c8",
                        padding: "10px 16px",
                      }}
                    >
                      <h2
                        style={{
                          margin: 0,
                          fontSize: "14px",
                          fontWeight: "700",
                          color: "#0f172a",
                          fontFamily:
                            "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                        }}
                      >
                        Settlement Details
                      </h2>
                    </div>
                    <div
                      style={{
                        height: "63px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "12px",
                        color: "#000000",
                        fontWeight: "bold",
                        textAlign: "center",
                        padding: "0 16px",
                        margin: 0,
                        lineHeight: "1.4",
                        boxSizing: "border-box",
                      }}
                    >
                      iPAUSE CERTIFIES THAT THIS TRANSFER IS BASED ON THE FOLLOWING TIMESTAMP VERIFICATION
                    </div>
                    <div
                      style={{
                        borderBottom: "3px solid #fbbf24",
                        width: "100%",
                        marginTop: "0",
                        marginBottom: "16px",
                      }}
                    ></div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: "24px",
                        marginBottom: "8px",
                      }}
                    >
                      <div
                        style={{
                          textAlign: "center",
                        }}
                      >
                        <div
                          style={{
                            fontSize: "11px",
                            fontWeight: "bold",
                            color: "#64748b",
                            textTransform: "uppercase",
                            marginBottom: "4px",
                            letterSpacing: "0.05em",
                            fontFamily:
                              "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                          }}
                        >
                          Timestamp
                        </div>
                        <div
                          style={{
                            fontSize: "14px",
                            fontWeight: "600",
                            color: "#1e293b",
                            fontFamily:
                              "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                          }}
                        >
                          {selectedLogRow?.timestamp
                            ? new Date(
                              selectedLogRow.timestamp,
                            ).toLocaleString()
                            : queuedItems[0]?.timestamp
                              ? new Date(
                                queuedItems[0].timestamp,
                              ).toLocaleString()
                              : "N/A"}
                        </div>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          textAlign: "center",
                        }}
                      >
                        <div
                          style={{
                            fontSize: "11px",
                            fontWeight: "bold",
                            color: "#64748b",
                            textTransform: "uppercase",
                            letterSpacing: "0.05em",
                            marginBottom: "4px",
                            fontFamily:
                              "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                          }}
                        >
                          Verified
                        </div>
                        <CheckCircle
                          size={20}
                          style={{
                            color: "black",
                            strokeWidth: 1.5,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </header>
                <div
                  className="modal-body"
                  style={{ flex: 1, overflowY: "auto", padding: "0px" }}
                >
                  <div style={{ padding: "16px" }}>
                    {selectedLogRow ? (
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(3, 1fr)",
                          gap: "32px",
                          marginBottom: "24px",
                        }}
                      >
                        {/* Row 1: IP Region */}
                        <div>
                          <div
                            style={{
                              fontSize: "11px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              marginBottom: "6px",
                              textTransform: "uppercase",
                              letterSpacing: "0.05em",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            IP Region
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: "normal",
                              color: "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            {selectedLogRow.city || "N/A"}
                          </div>
                        </div>
                        {/* Row 1: Program Episode */}
                        <div>
                          <div
                            style={{
                              fontSize: "11px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              marginBottom: "6px",
                              textTransform: "uppercase",
                              letterSpacing: "0.05em",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            PROGRAM - EPISODE
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: "normal",
                              color: "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            {selectedLogRow.program || "The Z Suite (S)1 (E)1"}
                          </div>
                        </div>
                        {/* Row 1: CPVC */}
                        <div>
                          <div
                            style={{
                              fontSize: "11px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              marginBottom: "6px",
                              textTransform: "uppercase",
                              letterSpacing: "0.05em",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            CPVC
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: "normal",
                              color: "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            $5.00
                          </div>
                        </div>
                        {/* Row 2: PAUSE DEVICE */}
                        <div>
                          <div
                            style={{
                              fontSize: "11px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              marginBottom: "6px",
                              textTransform: "uppercase",
                              letterSpacing: "0.05em",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            PAUSE DEVICE
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: "normal",
                              color: "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            {getDeviceCategory(selectedLogRow)}
                          </div>
                        </div>
                        {/* Row 2: Included */}
                        <div>
                          <div
                            style={{
                              fontSize: "11px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              marginBottom: "6px",
                              textTransform: "uppercase",
                              letterSpacing: "0.05em",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            CAMPAIGNS INCLUDED
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: "normal",
                              color: "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            iVPP Micro-Com Video
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: "normal",
                              color: "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            Targeted Programs
                          </div>
                        </div>
                        {/* Row 2: Status */}
                        <div>
                          <div
                            style={{
                              fontSize: "11px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              marginBottom: "6px",
                              textTransform: "uppercase",
                              letterSpacing: "0.05em",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            Status
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: selectedLogRow?.isDuplicate
                                ? "600"
                                : "normal",
                              color: selectedLogRow?.isDuplicate
                                ? "#ff0000"
                                : "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                              whiteSpace: "pre-line",
                            }}
                          >
                            {getSettlementStatus(selectedLogRow)}
                          </div>
                        </div>
                        {/* Row 3: OPERATING SYSTEM */}
                        <div>
                          <div
                            style={{
                              fontSize: "11px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              marginBottom: "6px",
                              textTransform: "uppercase",
                              letterSpacing: "0.05em",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            OPERATING SYSTEM
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: "normal",
                              color: "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            {getPauseSource(selectedLogRow)}
                          </div>
                        </div>
                        {/* Row 3: QR Code ID */}
                        <div>
                          <div
                            style={{
                              fontSize: "11px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              marginBottom: "6px",
                              textTransform: "uppercase",
                              letterSpacing: "0.05em",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            QR Code ID
                          </div>
                          <button
                            className="qr-id-link"
                            style={{
                              background: "none",
                              border: "none",
                              padding: 0,
                              font: "inherit",
                              cursor: "pointer",
                              fontSize: "14px",
                              fontWeight: "600",
                              color:
                                (selectedLogRow.qrCode ||
                                  selectedLogRow.qrCodeId) === "stbks-001(S)"
                                  ? "#1b5e20"
                                  : "#2563eb",
                              textDecoration: "underline",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                              textAlign: "left",
                              display: "block",
                              width: "100%",
                              whiteSpace: "normal",
                              wordBreak: "break-word",
                            }}
                            onClick={() => {
                              const val = selectedLogRow.qrCode || selectedLogRow.qrCodeId;
                              setModalVideoSrc(resolveQrVideoSrc(val));
                              setSelectedQRCodeId(val);
                              setShowQRCodeVideoModal(true);
                            }}


                          >
                            {selectedLogRow.qrCode || selectedLogRow.qrCodeId}
                          </button>
                        </div>
                        {/* Row 3: Transfer Date */}
                        <div>
                          <div
                            style={{
                              fontSize: "11px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              marginBottom: "6px",
                              textTransform: "uppercase",
                              letterSpacing: "0.05em",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            Transfer Date
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: "normal",
                              color: "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            {(() => {
                              const scanDate = selectedLogRow?.timestamp
                                ? new Date(selectedLogRow.timestamp)
                                : new Date();
                              const transfer = new Date(scanDate);
                              transfer.setDate(transfer.getDate() + 2);
                              return `${transfer.getMonth() + 1}/${transfer.getDate()}/${String(transfer.getFullYear()).slice(2)}`;
                            })()}
                          </div>
                        </div>
                      </div>
                    ) : queuedItems.length > 0 ? (
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(3, 1fr)",
                          gap: "16px",
                        }}
                      >
                        {queuedItems.map((item, idx) => (
                          <div
                            key={idx}
                            style={{
                              padding: "12px",
                              backgroundColor: "#e2e8f0",
                              borderRadius: "4px",
                            }}
                          >
                            <div style={{ marginBottom: "12px" }}>
                              <div
                                style={{
                                  fontSize: "11px",
                                  fontWeight: "bold",
                                  color: "#64748b",
                                  textTransform: "uppercase",
                                  marginBottom: "4px",
                                }}
                              >
                                DATE
                              </div>
                              <div
                                style={{
                                  fontSize: "14px",
                                  fontWeight: "normal",
                                  color: "#1e293b",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                }}
                              >
                                {item.date}
                              </div>
                            </div>
                            <div style={{ marginBottom: "12px" }}>
                              <div
                                style={{
                                  fontSize: "11px",
                                  fontWeight: "bold",
                                  color: "#64748b",
                                  textTransform: "uppercase",
                                  marginBottom: "4px",
                                }}
                              >
                                TIME
                              </div>
                              <div
                                style={{
                                  fontSize: "14px",
                                  fontWeight: "normal",
                                  color: "#1e293b",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                }}
                              >
                                {item.time}
                              </div>
                            </div>
                            <div style={{ marginBottom: "12px" }}>
                              <div
                                style={{
                                  fontSize: "11px",
                                  fontWeight: "bold",
                                  color: "#64748b",
                                  textTransform: "uppercase",
                                  marginBottom: "4px",
                                }}
                              >
                                PUBLISHER
                              </div>
                              <div
                                style={{
                                  fontSize: "14px",
                                  fontWeight: "normal",
                                  color: "#1e293b",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "8px",
                                }}
                              >
                                <PublisherIcon name={item.publisher} />
                                {item.publisher}
                              </div>
                            </div>
                            <div style={{ marginBottom: "12px" }}>
                              <div
                                style={{
                                  fontSize: "11px",
                                  fontWeight: "bold",
                                  color: "#64748b",
                                  textTransform: "uppercase",
                                  marginBottom: "4px",
                                }}
                              >
                                PROGRAM
                              </div>
                              <div
                                style={{
                                  fontSize: "14px",
                                  fontWeight: "normal",
                                  color: "#1e293b",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                }}
                              >
                                {item.program || "N/A"}
                              </div>
                            </div>
                            <div style={{ marginBottom: "12px" }}>
                              <div
                                style={{
                                  fontSize: "11px",
                                  fontWeight: "bold",
                                  color: "#64748b",
                                  textTransform: "uppercase",
                                  marginBottom: "4px",
                                }}
                              >
                                QR CODE ID
                              </div>
                              <button
                                className="qr-id-link"
                                style={{
                                  background: "none",
                                  border: "none",
                                  padding: 0,
                                  font: "inherit",
                                  cursor: "pointer",
                                  fontSize: "14px",
                                  fontWeight: "600",
                                  color:
                                    (item.qrCode || item.qrCodeId) ===
                                      "stbks-001(S)"
                                      ? "#1b5e20"
                                      : "#2563eb",
                                  textDecoration: "underline",
                                  textAlign: "left",
                                  display: "block",
                                  width: "100%",
                                  whiteSpace: "normal",
                                  wordBreak: "break-word",
                                }}
                                onClick={() => {
                                  const val = item.qrCode || item.qrCodeId;
                                  setModalVideoSrc(resolveQrVideoSrc(val));
                                  setSelectedQRCodeId(val);
                                  setShowQRCodeVideoModal(true);
                                }}
                              >
                                {item.qrCode || item.qrCodeId}
                              </button>
                            </div>
                            <div style={{ marginBottom: "12px" }}>
                              <div
                                style={{
                                  fontSize: "11px",
                                  fontWeight: "bold",
                                  color: "#64748b",
                                  textTransform: "uppercase",
                                  marginBottom: "4px",
                                }}
                              >
                                TIMESTAMP
                              </div>
                              <div
                                style={{
                                  fontSize: "14px",
                                  fontWeight: "normal",
                                  color: "#1e293b",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                }}
                              >
                                {item.timestamp
                                  ? new Date(item.timestamp).toLocaleString()
                                  : "N/A"}
                              </div>
                            </div>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                              }}
                            >
                              <div
                                style={{
                                  fontSize: "11px",
                                  fontWeight: "bold",
                                  color: "#64748b",
                                  textTransform: "uppercase",
                                }}
                              >
                                VERIFIED
                              </div>
                              <CheckCircle
                                size={20}
                                style={{ color: "#000000" }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div
                        style={{
                          textAlign: "center",
                          padding: "40px",
                          color: "#64748b",
                        }}
                      >
                        No conversion logs found.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Sidebar - Report Builder */}
              <div
                style={{
                  width: "280px",
                  backgroundColor: "#112c4e",
                  color: "#1e3a5f",
                  padding: "0px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "stretch",
                  justifyContent: "center",
                  position: "relative",
                  minHeight: "100%",
                  overflow: "hidden",
                }}
              >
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
                    backgroundColor: "rgba(17, 44, 78, 0.15)",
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
                  {/* Header with iPause Ads */}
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

                  {/* Counter Section */}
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
                          backgroundColor: "rgba(17, 44, 78, 0.6)",
                          fontSize: "16px",
                          fontWeight: "600",
                          color: "#ffffff",
                          position: "relative",
                          zIndex: 3,
                        }}
                      />
                      <div
                        style={{
                          fontSize: "14px",
                          fontWeight: "600",
                          color: "#ffffff",
                          position: "relative",
                          zIndex: 3,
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
                          backgroundColor: "rgba(17, 44, 78, 0.6)",
                          fontSize: "16px",
                          fontWeight: "600",
                          color: "#ffffff",
                          position: "relative",
                          zIndex: 3,
                        }}
                      />
                    </div>

                    {/* Add to Report Button */}
                    <button
                      className="btn-add-to-queue-modal"
                      onClick={() => {
                        const item = selectedLogRow || queuedItems[0];
                        if (item) {
                          addToQueue(item, "Moved to report");
                        }
                      }}
                      style={{ marginBottom: "16px", marginTop: "0px" }}
                    >
                      ADD TO REPORT
                    </button>

                    {/* Remove Button */}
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
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "13px",
                          fontWeight: "600",
                          position: "relative",
                          zIndex: 3,
                        }}
                      >
                        Remove
                      </button>
                    </div>

                    {/* Next and Back Buttons */}
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        marginBottom: "16px",
                        justifyContent: "center",
                        position: "relative",
                        zIndex: 3,
                      }}
                    >
                      <button
                        style={{
                          padding: "12px",
                          backgroundColor: "transparent",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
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
                          borderRadius: "4px",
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

                    {/* Print Button */}
                    <button
                      onClick={() => {
                        const logRowToPrint = selectedLogRow || queuedItems[0];
                        if (logRowToPrint) {
                          const printHTML = `
                        <!DOCTYPE html>
                        <html>
                          <head>
                            <title>Settlement Details</title>
                            <style>
                              * { box-sizing: border-box; margin: 0; padding: 0; }
                              body { background: white; font-family: 'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 40px; }
                              @media print {
                                @page { margin: 10mm; size: A4; }
                                body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; padding: 20px; }
                              }
                              .header { margin-bottom: 0px; padding-bottom: 16px; }
                              .header h1 { font-size: 20px; font-weight: 700; color: #0f172a; margin-bottom: 4px; }
                              .header p { font-size: 11px; color: #64748b; margin: 0; }
                              .header-divider { border-bottom: 2px solid #112c4e; margin-bottom: 16px; }
                              .header-divider-yellow { border-bottom: 3px solid #fbbf24; margin-top: 16px; }
                              .timestamp-header { display: flex; justify-content: center; align-items: center; gap: 24px; margin-bottom: 8px; }
                              .timestamp-item { text-align: center; }
                              .timestamp-label { font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; margin-bottom: 4px; letter-spacing: 0.05em; }
                              .timestamp-value { font-size: 14px; font-weight: 600; color: #1e293b; }
                              .verified-item { display: flex; flex-direction: column; align-items: center; text-align: center; }
                              .detail-grid-3col { display: grid; grid-template-columns: repeat(3, 1fr); gap: 32px; margin-bottom: 24px; }
                              .detail-grid-2col { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 16px; }
                              .detail-item { }
                              .detail-label { font-size: 11px; font-weight: bold; color: #1e293b; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.05em; }
                              .detail-value { font-size: 14px; font-weight: normal; color: #1e293b; }
                              .detail-value-program { color: #2563eb; font-weight: 600; }
                              .publisher-badge { display: inline-flex; align-items: center; gap: 8px; background: #e8e8e8; padding: 4px 8px; border-radius: 3px; width: fit-content; font-size: 13px; }
                              .verified-badge { display: inline-flex; align-items: center; gap: 4px; }
                              .checkmark { color: #10b981; font-weight: bold; }
                              .footer { margin-top: 32px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 9px; color: #94a3b8; text-align: center; }
                            </style>
                          </head>
                          <body>
                            <div class="header">
                              <h1>Settlement Details</h1>
                              <p>Generated on ${new Date().toLocaleString()}</p>
                              <div class="header-divider-yellow" style="margin-bottom: 16px;"></div>
                            </div>

                            <div class="timestamp-header">
                              <div class="timestamp-item">
                                <div class="timestamp-label">Timestamp</div>
                                <div class="timestamp-value">${logRowToPrint?.timestamp ? new Date(logRowToPrint.timestamp).toLocaleString() : "N/A"}</div>
                              </div>
                              <div class="verified-item">
                                <div class="timestamp-label">Verified</div>
                                <div style="font-weight: 600; color: #1e293b;">✓</div>
                              </div>
                            </div>

                            <div class="detail-grid-3col">
                              <div class="detail-item">
                                <div class="detail-label">IP Region</div>
                                <div class="detail-value">${logRowToPrint?.city || "N/A"}</div>
                              </div>
                              <div class="detail-item">
                                <div class="detail-label">PROGRAM - EPISODE</div>
                                <div class="detail-value" style="color: #1e293b; font-weight: normal;">${logRowToPrint?.program || "The Z Suite (S)1 (E)1"}</div>
                              </div>
                              <div class="detail-item">
                                <div class="detail-label">CPVC</div>
                                <div class="detail-value">$5.00</div>
                              </div>
                            </div>

                            <div class="detail-grid-3col">
                              <div class="detail-item">
                                <div class="detail-label">PAUSE DEVICE</div>
                                <div class="detail-value">${getDeviceCategory(logRowToPrint) || "N/A"}</div>
                              </div>
                              <div class="detail-item">
                                <div class="detail-label">CAMPAIGNS INCLUDED</div>
                                <div class="detail-value">iVPP Micro-Com Video</div>
                                <div class="detail-value">Targeted Programs</div>
                              </div>
                              <div class="detail-item">
                                <div class="detail-label">Status</div>
                                <div class="detail-value" style="${logRowToPrint?.isDuplicate ? "color: #ff0000; font-weight: 600;" : "color: #1e293b; font-weight: normal;"}; white-space: pre-line;">${getSettlementStatus(logRowToPrint)}</div>
                              </div>
                            </div>

                            <div class="detail-grid-3col">
                              <div class="detail-item">
                                <div class="detail-label">OPERATING SYSTEM</div>
                                <div class="detail-value">${getPauseSource(logRowToPrint) || "N/A"}</div>
                              </div>
                              <div class="detail-item">
                                <div class="detail-label">QR Code ID</div>
                                <div class="detail-value">${logRowToPrint?.qrCode || logRowToPrint?.qrCodeId || "N/A"}</div>
                              </div>
                              <div class="detail-item">
                                <div class="detail-label">Transfer Date</div>
                                <div class="detail-value">${(() => {
                              const sd = logRowToPrint?.timestamp
                                ? new Date(logRowToPrint.timestamp)
                                : new Date();
                              const td = new Date(sd);
                              td.setDate(td.getDate() + 2);
                              return `${td.getMonth() + 1}/${td.getDate()}/${String(td.getFullYear()).slice(2)}`;
                            })()}</div>
                              </div>
                            </div>

                            <div class="footer">
                              <p>iPause Ads — Conversion Log Details</p>
                              <p>Generated ${new Date().toLocaleString()}</p>
                            </div>
                          </body>
                        </html>
                      `;

                          const existingIframe =
                            document.getElementById("print-iframe");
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
                        } else {
                          toast.error(
                            "No conversion log data available to print",
                          );
                        }
                      }}
                      style={{
                        padding: "12px",
                        backgroundColor: "transparent",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        position: "relative",
                        zIndex: 3,
                      }}
                      title="Print conversion log details"
                    >
                      <Printer size={28} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {showQRCodeVideoModal && (
          <div
            className="modal-overlay"
            onClick={() => setShowQRCodeVideoModal(false)}
            style={{ padding: "10px", zIndex: 3000 }}
          >
            <div
              className="modal-large"
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: "1200px",
                width: "95vw",
                display: "flex",
                flexDirection: "column",
                height: "auto",
                maxHeight: "80vh",
                backgroundColor: "#ffffff",
                overflow: "hidden",
              }}
            >
              <header className="modal-header">
                <h2>
                  {selectedLogRow?.pauzi ||
                    selectedLogRow?.meta?.pauzi ||
                    "QR Code Engagement Video"}
                </h2>
                <button
                  className="close-btn"
                  onClick={() => setShowQRCodeVideoModal(false)}
                >
                  ✕
                </button>
              </header>
              <div
                className="modal-body"
                style={{
                  flex: 1,
                  padding: 0,
                  backgroundColor: "#112c4e",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  minHeight: 0,
                  overflow: "hidden",
                }}
              >
                <video
                  controls
                  autoPlay
                  style={{
                    width: "100%",
                    height: "100%",
                    maxHeight: "calc(80vh - 72px)",
                    objectFit: "contain",
                    display: "block",
                  }}
                  key={selectedQRCodeId || modalVideoSrc || "qr-video"}
                >
                  <source
                    src={
                      modalVideoSrc ||
                      resolveQrVideoSrc(selectedQRCodeId || "")
                    }
                    type="video/mp4"
                  />
                </video>
              </div>
            </div>
          </div>
        )}

        {showAxeGenrePhoneModal && axeGenrePhoneSrc && (
          <div
            className="modal-overlay"
            onClick={() => setShowAxeGenrePhoneModal(false)}
            style={{ zIndex: 3100 }}
          >
            <div
              className="modal-medium"
              onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: "420px", width: "92%" }}
            >
              <header className="modal-header">
                <h2>{axeGenrePhoneTitle || "Genre Phone"}</h2>
                <button
                  className="close-btn"
                  onClick={() => setShowAxeGenrePhoneModal(false)}
                >
                  ✕
                </button>
              </header>
              <div
                className="modal-body"
                style={{
                  padding: "12px",
                  backgroundColor: "#0f172a",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <img
                  src={axeGenrePhoneSrc}
                  alt={axeGenrePhoneTitle || "Axe genre phone"}
                  style={{
                    maxWidth: "100%",
                    maxHeight: "75vh",
                    objectFit: "contain",
                    borderRadius: "12px",
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {showVerifiedModal && (
          <div
            className="modal-overlay vpd-overlay"
            onClick={() => setShowVerifiedModal(false)}
            style={{ padding: "8px", zIndex: 3000 }}
          >
            <div
              className="modal-large vpd-modal"
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: "980px",
                width: "min(980px, 92vw)",
                display: "flex",
                height: "auto",
                maxHeight: "100%",
                overflow: "hidden",
              }}
            >
              {/* Main Content */}
              <div
                className="vpd-main"
                style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0, minWidth: 0 }}
              >
                <header className="modal-header-simple" style={{ padding: 0, borderBottom: "none", margin: 0, display: "flex", flexDirection: "column", alignItems: "stretch", flexShrink: 0 }}>
                  <div className="vpd-header-stack" style={{ width: "100%", height: "124px", display: "flex", flexDirection: "column", boxSizing: "border-box" }}>
                    <div
                      className="vpd-header-bar"
                      style={{
                        height: "36px",
                        width: "100%",
                        position: "relative",
                        overflow: "hidden",
                        flexShrink: 0,
                      }}
                    >
                      <video
                        style={{
                          position: "absolute",
                          inset: 0,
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
                      <button
                        type="button"
                        onClick={() => setShowVerifiedModal(false)}
                        style={{
                          position: "absolute",
                          right: "10px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          width: "28px",
                          height: "28px",
                          border: "2px solid #ffffff",
                          borderRadius: "4px",
                          padding: "0",
                          backgroundColor: "transparent",
                          cursor: "pointer",
                          zIndex: 5,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                          <path
                            d="M2 2L12 12M12 2L2 12"
                            stroke="#ffffff"
                            strokeWidth="2"
                            strokeLinecap="round"
                            fill="none"
                          />
                        </svg>
                      </button>
                    </div>
                    <div
                      className="vpd-header-bar"
                      style={{
                        height: "36px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: "#e8eaed",
                        flexShrink: 0,
                      }}
                    >
                      <div className="vpd-title" style={{ fontSize: "18px", fontWeight: "700", color: "#0f172a" }}>
                        Verification Performance Details
                      </div>
                    </div>
                    <div
                      className="vpd-publisher-bar"
                      style={{
                        height: "52px",
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        padding: "0 16px",
                        backgroundColor: "#ffffff",
                        flexShrink: 0,
                      }}
                    >
                      {(() => {
                        const qr = String(
                          selectedLogRow?.qrCode ||
                            selectedLogRow?.qrCodeId ||
                            "",
                        )
                          .toLowerCase()
                          .replace(/[^a-z0-9]/g, "");
                        // Fox One publisher logos: Pauzi Sports Promo + brand destinations
                        const isFoxPublisher =
                          (qr.includes("pauzi") &&
                            (qr.includes("starbucks") ||
                              qr.includes("pringles"))) ||
                          qr.includes("axe001") ||
                          qr.includes("axe002") ||
                          qr.includes("oreo002") ||
                          qr.includes("wingstop002");
                        return (
                          <img
                            src={isFoxPublisher ? "/fox.png" : "/tubi.jpg"}
                            alt={isFoxPublisher ? "FOX ONE" : "Tubi"}
                            style={{
                              height: "28px",
                              width: "auto",
                              maxWidth: "72px",
                              objectFit: "contain",
                              display: "block",
                            }}
                          />
                        );
                      })()}
                      <div
                        className="vpd-publisher-copy"
                        style={{
                          flex: 1,
                          textAlign: "center",
                          fontSize: "12px",
                          color: "#0f172a",
                          fontFamily:
                            "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                          fontWeight: "700",
                          letterSpacing: "0.02em",
                          textTransform: "uppercase",
                        }}
                      >
                        PUBLISHER VERIFIES THAT AD TIMESTAMPS WERE RENDERED, PROVIDING THE FOLLOWING DATA
                      </div>
                    </div>
                  </div>
                    <div
                      style={{
                        height: "4px",
                        width: "100%",
                        backgroundColor: "#f5b323",
                        flexShrink: 0,
                      }}
                    />
                </header>
                <div
                  className="modal-body vpd-body"
                  style={{
                    flex: 1,
                    overflowY: "auto",
                    padding: "0px",
                    minHeight: 0,
                  }}
                >
                  <div className="vpd-pad" style={{ padding: "14px 20px 16px 20px" }}>
                    <div
                      className="vpd-grid"
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr 1fr auto",
                        gap: "24px",
                      }}
                    >
                      {/* Column 1 */}
                      <div>
                        <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            Date
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: "normal",
                              color: "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            {selectedLogRow?.date || "N/A"}
                          </div>
                        </div>
                        <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            Time
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: "normal",
                              color: "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            {selectedLogRow?.time || "N/A"}
                          </div>
                        </div>
                        <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            AD DISPLAY DEVICE
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: "normal",
                              color: "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            {getDeviceCategory(selectedLogRow)}
                          </div>
                        </div>
                        <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            IP Region
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: "normal",
                              color: "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            {selectedLogRow?.city || "N/A"}
                          </div>
                        </div>
                        <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            O/S • Browser
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: "normal",
                              color: "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            {`${getPauseSource(selectedLogRow)} - ${getBrowserLabel(selectedLogRow)}`}
                          </div>
                        </div>
                      </div>
                      {/* Column 2 */}
                      <div>
                        <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            PAUSE Timestamp
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: "normal",
                              color: "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            {selectedLogRow?.timestamp
                              ? new Date(
                                selectedLogRow.timestamp,
                              ).toLocaleString()
                              : "N/A"}
                          </div>
                        </div>
                        {(() => {
                          const axeQrCompact = String(
                            selectedLogRow?.qrCode ||
                              selectedLogRow?.qrCodeId ||
                              "",
                          )
                            .toLowerCase()
                            .replace(/[^a-z0-9]/g, "");
                          const isAxeLandingQr = axeQrCompact === "axe001";
                          const programRaw =
                            selectedLogRow?.program || "The Z Suite (S)1 (E)1";
                          const programOnly = String(programRaw)
                            .replace(/\s*\((S|s)\)\s*\d+\s*\((E|e)\)\s*\d+\s*$/i, "")
                            .trim() || programRaw;
                          const episodeLabel =
                            selectedLogRow?.episode ||
                            selectedLogRow?.meta?.episodeTitle ||
                            (() => {
                              const m = String(programRaw).match(
                                /\((S|s)\)\s*(\d+)\s*\((E|e)\)\s*(\d+)/i,
                              );
                              return m ? `${m[2]} / ${m[4]}` : null;
                            })() ||
                            "N/A";
                          const fieldLabel = (text) => (
                            <div
                              style={{
                                fontSize: "12px",
                                fontWeight: "bold",
                                color: "#1e293b",
                                textTransform: "uppercase",
                                marginBottom: "6px",
                              }}
                            >
                              {text}
                            </div>
                          );
                          const fieldValue = (text, extra = {}) => (
                            <div
                              style={{
                                fontSize: "14px",
                                fontWeight: "normal",
                                color: "#1e293b",
                                fontFamily:
                                  "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                ...extra,
                              }}
                            >
                              {text}
                            </div>
                          );

                          if (isAxeLandingQr) {
                            // AXE 001 (axe001.netlify.app) — match Fox College Basketball details
                            return (
                              <>
                                <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                                  {fieldLabel("PROGRAM")}
                                  {fieldValue("NCAA Men's Basketball")}
                                </div>
                                <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                                  {fieldLabel("GENRE")}
                                  {fieldValue("Sports College Basketball")}
                                </div>
                                <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                                  {fieldLabel("EPISODE")}
                                  {fieldValue("Pitt vs. DePaul")}
                                </div>
                              </>
                            );
                          }

                          return (
                            <>
                              <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                                {fieldLabel("QR Code Appearance")}
                                {fieldValue(
                                  selectedLogRow?.timestamp
                                    ? new Date(
                                        new Date(
                                          selectedLogRow.timestamp,
                                        ).getTime() - 10 * 1000,
                                      ).toLocaleString()
                                    : "N/A",
                                )}
                              </div>
                              <div
                                style={{
                                  marginBottom: "clamp(6px, 1vh, 12px)",
                                  display: "flex",
                                  gap: "24px",
                                  alignItems: "flex-start",
                                }}
                              >
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  {fieldLabel("Genre")}
                                  {fieldValue(
                                    selectedLogRow?.genre ||
                                      selectedLogRow?.meta?.genre ||
                                      "N/A",
                                  )}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  {fieldLabel("Pauzi")}
                                  {fieldValue(
                                    selectedLogRow?.pauzi ||
                                      selectedLogRow?.meta?.pauzi ||
                                      "N/A",
                                    {
                                      fontWeight: "600",
                                      color: "#2563eb",
                                    },
                                  )}
                                </div>
                              </div>
                              <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                                {fieldLabel("Program - Episode")}
                                {fieldValue(
                                  selectedLogRow?.program ||
                                    "The Z Suite (s)1 (E)1",
                                )}
                              </div>
                            </>
                          );
                        })()}
                        <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            QR Code ID
                          </div>
                          <button
                            style={{
                              background: "none",
                              border: "none",
                              padding: 0,
                              font: "inherit",
                              cursor: "pointer",
                              color:
                                (selectedLogRow?.qrCode ||
                                  selectedLogRow?.qrCodeId) === "stbks-001(S)"
                                  ? "#1b5e20"
                                  : "#2563eb",
                              textDecoration: "underline",
                              fontWeight: "600",
                              fontSize: "14px",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                              textAlign: "left",
                              display: "block",
                              width: "100%",
                              whiteSpace: "normal",
                              wordBreak: "break-word",
                            }}
                            onClick={() => {
                              const val = selectedLogRow?.qrCode || selectedLogRow?.qrCodeId;
                              setModalVideoSrc(resolveQrVideoSrc(val));
                              setSelectedQRCodeId(val);
                              setShowQRCodeVideoModal(true);
                            }}
                          >
                            {selectedLogRow?.qrCode ||
                              selectedLogRow?.qrCodeId ||
                              "N/A"}
                          </button>
                        </div>
                      </div>
                      {/* Column 3 */}
                      <div>
                        <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            FRAUD RESISTANT VERIFICATION
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: "normal",
                              color: "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            {selectedLogRow?.timestamp
                              ? new Date(
                                selectedLogRow.timestamp,
                              ).toLocaleString()
                              : "N/A"}
                          </div>
                        </div>
                        <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            Bot Detection
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: selectedLogRow?.botDetected
                                ? "600"
                                : "normal",
                              color: selectedLogRow?.botDetected
                                ? "#7f1d1d"
                                : "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            {selectedLogRow?.botDetected
                              ? `\u2713 Bot Detected${selectedLogRow?.botReason ? ` \u2014 ${selectedLogRow?.botReason}` : ""}`
                              : "Not Detected"}
                          </div>
                        </div>
                        <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            Duplicate Scan
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              color: selectedLogRow?.isDuplicate
                                ? "#ff0000"
                                : "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                              fontWeight: selectedLogRow?.isDuplicate
                                ? "600"
                                : "normal",
                            }}
                          >
                            {selectedLogRow?.isDuplicate
                              ? "Repeat Scan Detected"
                              : "None"}
                          </div>
                        </div>
                        <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            Invalid Traffic
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: selectedLogRow?.isDuplicate
                                ? "600"
                                : "normal",
                              color: selectedLogRow?.isDuplicate
                                ? "#ff0000"
                                : "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            {selectedLogRow?.isDuplicate
                              ? "Invalid Traffic Detected"
                              : "Not Detected"
                            }
                          </div>
                        </div>
                        <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            VPN/PROXY
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: selectedLogRow?.proxyDetected
                                ? "600"
                                : "normal",
                              color: selectedLogRow?.proxyDetected
                                ? "#7f1d1d"
                                : "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            {selectedLogRow?.proxyDetected
                              ? `\u2713 Vpn/Proxy Detected`
                              : "Not Detected"}
                          </div>
                        </div>
                      </div>
                      {/* Column 4 - Verified */}
                      <div>
                        <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            Verified
                          </div>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                            }}
                          >
                            <CheckCircle
                              size={20}
                              style={{ color: "#1e293b" }}
                            />
                          </div>
                        </div>
                        <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            &nbsp;
                          </div>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                            }}
                          >
                            <CheckCircle
                              size={20}
                              style={{ color: "#1e293b" }}
                            />
                          </div>
                        </div>
                        <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            &nbsp;
                          </div>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              height: 20,
                              gap: "8px",
                            }}
                          >
                            {selectedLogRow?.isDuplicate ? (
                             <img
                               src="/verified1.jpeg"
                               alt="Verified"
                               style={{ width: 40, height: 40, objectFit: "contain" }}
                             />
                            ) : (
                             <CheckCircle
                               size={20}
                               style={{ color: "#1e293b" }}
                             />
                            )}
                          </div>
                        </div>
                        <div style={{ marginBottom: "clamp(6px, 1vh, 12px)" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            &nbsp;
                          </div>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              height: 20,
                              gap: "8px",
                            }}
                          >
                            {selectedLogRow?.isDuplicate ? (
                             <img
                               src="/invalidtraffic.png"
                               alt="Invalid Traffic"
                               style={{ width: 40, height: 40, objectFit: "contain" }}
                             />
                            ) : (
                             <CheckCircle
                               size={20}
                               style={{ color: "#1e293b" }}
                             />
                            )}
                          </div>
                        </div>
                        <div style={{ marginBottom: "0px" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            &nbsp;
                          </div>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                            }}
                          >
                            <CheckCircle
                              size={20}
                              style={{ color: "#1e293b" }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {(() => {
                      const qrRaw = String(
                        selectedLogRow?.qrCode ||
                          selectedLogRow?.qrCodeId ||
                          "",
                      );
                      const qrCompact = qrRaw
                        .toLowerCase()
                        .replace(/[^a-z0-9]/g, "");

                      // AXE 001 (axe-landing-page) — Brand Destination Details
                      if (qrCompact === "axe001") {
                        const dest = selectedLogRow?.brandDestination || null;
                        const meid =
                          dest?.destinationId || "MEID-AXE-001";
                        // Prefer accumulated engagements[]; fall back to legacy single type
                        let engRows = Array.isArray(dest?.engagements)
                          ? dest.engagements
                              .filter(
                                (e) =>
                                  e &&
                                  String(e.type || "").trim() &&
                                  !/^none$/i.test(String(e.type).trim()),
                              )
                              .map((e) => ({
                                type: String(e.type).trim(),
                                timestamp: e.timestamp || dest?.timestamp || null,
                              }))
                          : [];
                        if (engRows.length === 0) {
                          const engRaw = String(
                            dest?.engagementType || "",
                          ).trim();
                          if (engRaw && !/^none$/i.test(engRaw)) {
                            // Support "A | B" joined string from backend
                            engRows = engRaw
                              .split(/\s*\|\s*/)
                              .map((t) => t.trim())
                              .filter(Boolean)
                              .map((type) => ({
                                type,
                                timestamp: dest?.timestamp || null,
                              }));
                          }
                        }
                        const engaged = engRows.length > 0;
                        const engTs =
                          dest?.timestamp ||
                          (engRows[engRows.length - 1] &&
                            engRows[engRows.length - 1].timestamp) ||
                          null;
                        return (
                          <>
                            <div
                              style={{
                                height: "5px",
                                width: "100%",
                                backgroundColor: "#f5b323",
                                flexShrink: 0,
                                marginTop: "8px",
                              }}
                            />
                            <div
                              className="vpd-brand-title"
                              style={{
                                marginTop: "0",
                                backgroundColor: "#e8eaed",
                                padding: "10px 16px",
                                textAlign: "center",
                                fontSize: "15px",
                                fontWeight: "700",
                                color: "#0f172a",
                                fontFamily:
                                  "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                              }}
                            >
                              Brand Destination Details
                            </div>
                            <div
                              className="vpd-brand-grid"
                              style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr 1fr auto",
                                gap: "24px",
                                padding: "16px 0 4px",
                                alignItems: "start",
                              }}
                            >
                              <div>
                                <div
                                  style={{
                                    fontSize: "12px",
                                    fontWeight: "bold",
                                    color: "#1e293b",
                                    textTransform: "uppercase",
                                    marginBottom: "6px",
                                  }}
                                >
                                  MODULAR ENGAGEMENT ID
                                </div>
                                <button
                                  type="button"
                                  style={{
                                    background: "none",
                                    border: "none",
                                    padding: 0,
                                    font: "inherit",
                                    cursor: "pointer",
                                    color: "#2563eb",
                                    textDecoration: "underline",
                                    fontWeight: "600",
                                    fontSize: "14px",
                                    fontFamily:
                                      "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                    textAlign: "left",
                                  }}
                                  onClick={() => {
                                    const pauzi =
                                      selectedLogRow?.pauzi ||
                                      selectedLogRow?.meta?.pauzi ||
                                      null;
                                    const genre =
                                      selectedLogRow?.genre ||
                                      selectedLogRow?.meta?.genre ||
                                      null;
                                    const imgSrc = resolveAxeGenrePhoneSrc({
                                      pauzi,
                                      genre,
                                    });
                                    if (!imgSrc) {
                                      toast.error(
                                        "No genre phone image found for this Pauzi video",
                                      );
                                      return;
                                    }
                                    setAxeGenrePhoneSrc(imgSrc);
                                    setAxeGenrePhoneTitle(
                                      axeGenrePhoneLabel({ pauzi, genre }),
                                    );
                                    setShowAxeGenrePhoneModal(true);
                                  }}
                                >
                                  {meid}
                                </button>
                              </div>
                              <div>
                                <div
                                  style={{
                                    fontSize: "12px",
                                    fontWeight: "bold",
                                    color: "#1e293b",
                                    textTransform: "uppercase",
                                    marginBottom: "6px",
                                  }}
                                >
                                  ENGAGEMENT
                                </div>
                                <div
                                  style={{
                                    fontSize: "14px",
                                    color: "#1e293b",
                                    fontFamily:
                                      "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                    lineHeight: 1.45,
                                    background: "transparent",
                                  }}
                                >
                                  {engaged
                                    ? engRows.map((row) => (
                                        <div key={row.type}>{row.type}</div>
                                      ))
                                    : "None"}
                                </div>
                              </div>
                              <div>
                                <div
                                  style={{
                                    fontSize: "12px",
                                    fontWeight: "bold",
                                    color: "#1e293b",
                                    textTransform: "uppercase",
                                    marginBottom: "6px",
                                  }}
                                >
                                  ENGAGEMENT TIMESTAMP
                                </div>
                                <div
                                  style={{
                                    fontSize: "14px",
                                    color: "#1e293b",
                                    fontFamily:
                                      "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  }}
                                >
                                  {engaged && engTs
                                    ? new Date(engTs).toLocaleString()
                                    : "None"}
                                </div>
                              </div>
                              <div>
                                <div
                                  style={{
                                    fontSize: "12px",
                                    fontWeight: "bold",
                                    color: "#1e293b",
                                    textTransform: "uppercase",
                                    marginBottom: "6px",
                                  }}
                                >
                                  VERIFIED
                                </div>
                                <div
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    minHeight: "20px",
                                  }}
                                >
                                  {engaged ? (
                                    <CheckCircle
                                      size={20}
                                      style={{ color: "#1e293b" }}
                                    />
                                  ) : (
                                    <span
                                      style={{
                                        fontSize: "14px",
                                        color: "#1e293b",
                                        fontFamily:
                                          "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      }}
                                    >
                                      None
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </>
                        );
                      }

                      // Brand Destination Engagement — Wingstop 002 + Oreo 002 + Axe 002
                      const brandDestDefaults = {
                        wingstop002: {
                          destId: "D-Wingstop 002",
                          destUrl: "https://ipauseads.com/wingstop",
                          engType: "Buy 1 Get 1 Free",
                        },
                        oreo002: {
                          destId: "D-Oreo 002",
                          destUrl: "https://ipauseads.com/oreo",
                          engType: "Buy 1 Get 1 Free",
                        },
                        axe002: {
                          destId: "D-Axe 002",
                          destUrl: "https://ipauseads.com/axe002",
                          engType: "Join Now for Free Coupons",
                        },
                      };
                      if (!brandDestDefaults[qrCompact]) return null;

                      // Only THIS scan's engagement — join/coupon sets brandDestination (+ conversion)
                      const dest = selectedLogRow?.brandDestination || null;
                      const engaged = !!(
                        dest?.verified || selectedLogRow?.conversion
                      );
                      const engTs = engaged
                        ? dest?.timestamp ||
                          selectedLogRow?.convertedAt ||
                          selectedLogRow?.timestamp ||
                          null
                        : null;
                      const destId = brandDestDefaults[qrCompact].destId;
                      const destUrl = brandDestDefaults[qrCompact].destUrl;
                      const engType = brandDestDefaults[qrCompact].engType;
                      // No engagement: Pending for 30 min after scan, then expired label
                      const scanMs = selectedLogRow?.timestamp
                        ? new Date(selectedLogRow.timestamp).getTime()
                        : NaN;
                      const pendingExpired =
                        !engaged &&
                        Number.isFinite(scanMs) &&
                        Date.now() - scanMs >= 30 * 60 * 1000;
                      const expiredLabel =
                        qrCompact === "wingstop002"
                          ? "Not Joined"
                          : "Not Downloaded";
                      const verifiedLabel = engaged
                        ? null
                        : pendingExpired
                          ? expiredLabel
                          : "Pending";

                      return (
                        <>
                          <div
                            style={{
                              height: "5px",
                              width: "100%",
                              backgroundColor: "#f5b323",
                              flexShrink: 0,
                              marginTop: "8px",
                            }}
                          />
                          <div
                            className="vpd-brand-title"
                            style={{
                              marginTop: "0",
                              backgroundColor: "#e8eaed",
                              padding: "10px 16px",
                              textAlign: "center",
                              fontSize: "15px",
                              fontWeight: "700",
                              color: "#0f172a",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            Brand Destination Engagement
                          </div>
                          <div
                            className="vpd-brand-grid"
                            style={{
                              display: "grid",
                              gridTemplateColumns: "1fr 1fr 1fr auto",
                              gap: "24px",
                              padding: "16px 0 4px",
                              alignItems: "start",
                            }}
                          >
                            <div>
                              <div
                                style={{
                                  fontSize: "12px",
                                  fontWeight: "bold",
                                  color: "#1e293b",
                                  textTransform: "uppercase",
                                  marginBottom: "6px",
                                }}
                              >
                                ENGAGEMENT TYPE
                              </div>
                              <div
                                style={{
                                  fontSize: "14px",
                                  color: "#1e293b",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                }}
                              >
                                {engType}
                              </div>
                            </div>
                            <div>
                              <div
                                style={{
                                  fontSize: "12px",
                                  fontWeight: "bold",
                                  color: "#1e293b",
                                  textTransform: "uppercase",
                                  marginBottom: "6px",
                                }}
                              >
                                TIMESTAMP
                              </div>
                              <div
                                style={{
                                  fontSize: "14px",
                                  color: "#1e293b",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                }}
                              >
                                {engaged && engTs
                                  ? new Date(engTs).toLocaleString()
                                  : "None"}
                              </div>
                            </div>
                            <div>
                              <div
                                style={{
                                  fontSize: "12px",
                                  fontWeight: "bold",
                                  color: "#1e293b",
                                  textTransform: "uppercase",
                                  marginBottom: "6px",
                                }}
                              >
                                DESTINATION ID
                              </div>
                              <a
                                href={destUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  fontSize: "14px",
                                  fontWeight: "600",
                                  color: "#2563eb",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  textDecoration: "underline",
                                  cursor: "pointer",
                                }}
                              >
                                {destId}
                              </a>
                            </div>
                            <div>
                              <div
                                style={{
                                  fontSize: "12px",
                                  fontWeight: "bold",
                                  color: "#1e293b",
                                  textTransform: "uppercase",
                                  marginBottom: "6px",
                                }}
                              >
                                VERIFIED
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  minHeight: "20px",
                                }}
                              >
                                {engaged ? (
                                  <CheckCircle
                                    size={20}
                                    style={{ color: "#1e293b" }}
                                  />
                                ) : (
                                  <span
                                    style={{
                                      fontSize: "14px",
                                      color: "#1e293b",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                    }}
                                  >
                                    {verifiedLabel}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>

              {/* Right Sidebar - Report Builder */}
              <div
                className="vpd-sidebar"
                style={{
                  width: "280px",
                  backgroundColor: "#112c4e",
                  color: "#1e3a5f",
                  padding: "0px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "stretch",
                  justifyContent: "flex-start",
                  position: "relative",
                  minHeight: 0,
                  overflow: "hidden",
                  flexShrink: 0,
                }}
              >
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
                    backgroundColor: "rgba(17, 44, 78, 0.15)",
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
                    minHeight: 0,
                    height: "100%",
                    overflow: "hidden",
                  }}
                >
                  <div
                    className="vpd-sidebar-header"
                    style={{
                      height: "124px",
                      display: "flex",
                      flexDirection: "column",
                      boxSizing: "border-box",
                      flexShrink: 0,
                    }}
                  >
                  <div
                    className="vpd-sidebar-logo"
                    style={{
                      height: "72px",
                      padding: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      position: "relative",
                      zIndex: 3,
                      boxSizing: "border-box",
                    }}
                  >
                    <img
                      src="/logo.png"
                      alt="iPause Ads"
                      style={{ height: "72px", width: "auto" }}
                    />
                  </div>

                  <div
                    className="vpd-sidebar-title"
                    style={{
                      height: "52px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      position: "relative",
                      zIndex: 3,
                      boxSizing: "border-box",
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
                  </div>
                  <div
                    style={{
                      height: "4px",
                      width: "100%",
                      backgroundColor: "#f5b323",
                      flexShrink: 0,
                    }}
                  />

                  {/* Counter Section */}
                  <div
                    className="vpd-sidebar-controls"
                    style={{
                      padding: "24px 20px 20px 20px",
                      backgroundColor: "transparent",
                      display: "flex",
                      flexDirection: "column",
                      position: "relative",
                      zIndex: 3,
                      flex: 1,
                      minHeight: 0,
                      overflow: "auto",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        gap: "12px",
                        alignItems: "center",
                        justifyContent: "center",
                        marginBottom: "0px",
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
                          backgroundColor: "rgba(17, 44, 78, 0.6)",
                          fontSize: "16px",
                          fontWeight: "600",
                          color: "#ffffff",
                          position: "relative",
                          zIndex: 3,
                        }}
                      />
                      <div
                        style={{
                          fontSize: "14px",
                          fontWeight: "600",
                          color: "#ffffff",
                          position: "relative",
                          zIndex: 3,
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
                          backgroundColor: "rgba(17, 44, 78, 0.6)",
                          fontSize: "16px",
                          fontWeight: "600",
                          color: "#ffffff",
                          position: "relative",
                          zIndex: 3,
                        }}
                      />
                    </div>

                    {/* Add to Report Button */}
                    <button
                      className="btn-add-to-queue-modal"
                      onClick={() => {
                        if (selectedLogRow) {
                          addToQueue(selectedLogRow, "Moved to report");
                        }
                      }}
                      style={{ marginBottom: "16px", marginTop: "16px" }}
                    >
                      ADD TO REPORT
                    </button>

                    {/* Remove Button */}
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
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "13px",
                          fontWeight: "600",
                          position: "relative",
                          zIndex: 3,
                        }}
                      >
                        Remove
                      </button>
                    </div>

                    {/* Next and Back Buttons */}
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        marginBottom: "16px",
                        justifyContent: "center",
                        position: "relative",
                        zIndex: 3,
                      }}
                    >
                      <button
                        style={{
                          padding: "12px",
                          backgroundColor: "transparent",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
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
                          borderRadius: "4px",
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

                    {/* Print Button */}
                    <button
                      onClick={() => {
                        if (selectedLogRow) {
                          const printHTML = `
                      <!DOCTYPE html>
                      <html>
                        <head>
                          <title>Verification Performance Record</title>
                          <style>
                            * { box-sizing: border-box; margin: 0; padding: 0; }
                            body { background: white; font-family: 'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 20px; }
                            @media print {
                              @page { margin: 10mm; size: A4; }
                              body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                            }
                            .header { margin-bottom: 24px; }
                            .header h1 { font-size: 24px; font-weight: 700; color: #0f172a; margin-bottom: 8px; }
                            .header p { font-size: 12px; color: #64748b; }
                            .verification-badge { display: inline-flex; align-items: center; gap: 8px; margin-bottom: 16px; }
                            .badge-icon { color: #1e293b; font-size: 20px; }
                            .badge-text { font-size: 16px; font-weight: bold; color: #1e293b; }
                            .section-title { font-size: 14px; font-weight: 700; color: #1e293b; text-transform: uppercase; margin-top: 20px; margin-bottom: 12px; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; }
                            .detail-grid { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 60px; margin-bottom: 24px; }
                            .detail-item { }
                             .detail-label { font-size: 12px; font-weight: bold; color: #1e293b; text-transform: uppercase; margin-bottom: 6px; }
                             .detail-label-blue { font-size: 12px; font-weight: bold; color: #0284c7; text-transform: uppercase; margin-bottom: 6px; }
                             .detail-value { font-size: 14px; font-weight: 600; color: #1e293b; }
                            .detail-item.verified-col { text-align: center; display: flex; flex-direction: column; justify-content: flex-start; align-items: center; }
                            .detail-item.verified-col .detail-label { text-align: center; width: 100%; }
                            .check-circle { width: 24px; height: 24px; border: 2px solid #1e293b; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 14px; font-weight: bold; color: #1e293b; margin-top: 0px; }
                            .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; text-align: center; }
                          </style>
                        </head>
                        <body>
                          <div class="header">
                            <h1>Verification Performance Record</h1>
                            <p>Generated on ${selectedLogRow?.timestamp ? new Date(selectedLogRow.timestamp).toLocaleString() : new Date().toLocaleString()}</p>
                          </div>

                          <div class="verification-badge">
                            <span class="badge-icon">✓</span>
                            <span class="badge-text">${(selectedLogRow?.publisher || "N/A").split("/")[0].trim().toUpperCase()} - Verified</span>
                          </div>

                          <div class="detail-grid">
                            <div class="detail-item">
                              <div class="detail-label">Date</div>
                              <div class="detail-value">${selectedLogRow?.date || "N/A"}</div>
                            </div>
                            <div class="detail-item">
                              <div class="detail-label">PAUSE Timestamp</div>
                              <div class="detail-value">${selectedLogRow?.timestamp ? new Date(selectedLogRow.timestamp).toLocaleString() : "N/A"}</div>
                            </div>
                            <div class="detail-item">
                              <div class="detail-label">FRAUD RESISTANT VERIFICATION</div>
                              <div class="detail-value">${selectedLogRow?.timestamp ? new Date(selectedLogRow.timestamp).toLocaleString() : "N/A"}</div>
                            </div>
                            <div class="detail-item verified-col">
                              <div class="detail-label">Verified</div>
                              <div class="check-circle">✓</div>
                            </div>
                          </div>

                          <div class="detail-grid">
                            <div class="detail-item">
                              <div class="detail-label">Time</div>
                              <div class="detail-value">${selectedLogRow?.time || "N/A"}</div>
                            </div>
                            <div class="detail-item">
                              <div class="detail-label">QR Code Appearance</div>
                              <div class="detail-value">${selectedLogRow?.timestamp ? new Date(new Date(selectedLogRow.timestamp).getTime() - 10 * 1000).toLocaleString() : "N/A"}</div>
                            </div>
                            <div class="detail-item">
<div class="detail-label">Bot Detection</div>
                             <div class="detail-value" style="${selectedLogRow?.botDetected ? "color: #7f1d1d; font-weight: 600;" : "color: #1e293b; font-weight: 600;"}">${selectedLogRow?.botDetected ? ("\u2713 Bot Detected" + (selectedLogRow?.botReason ? " \u2014 " + selectedLogRow?.botReason : "")) : "Not Detected"}</div>
                            </div>
                            <div class="detail-item verified-col">
                              <div class="detail-label">&nbsp;</div>
                              <div class="check-circle">✓</div>
                            </div>
                          </div>

                          <div class="detail-grid">
                            <div class="detail-item">
                              <div class="detail-label">AD DISPLAY DEVICE</div>
                              <div class="detail-value">${getDeviceCategory(selectedLogRow) || "N/A"}</div>
                            </div>
                            <div class="detail-item">
                              <div class="detail-label">Genre</div>
                              <div class="detail-value">${selectedLogRow?.genre || selectedLogRow?.meta?.genre || "N/A"}</div>
                              <div class="detail-label" style="margin-top:8px;">Pauzi</div>
                              <div class="detail-value" style="color:#2563eb;font-weight:600;">${selectedLogRow?.pauzi || selectedLogRow?.meta?.pauzi || "N/A"}</div>
                            </div>
                            <div class="detail-item">
                              <div class="detail-label">Duplicate Scan</div>
                              <div class="detail-value">${selectedLogRow?.isDuplicate ? "Repeat Scan Detected" : "None"}</div>
                            </div>
                            <div class="detail-item verified-col">
                              <div class="detail-label">&nbsp;</div>
                              <div class="check-circle">✓</div>
                            </div>
                          </div>

                          <div class="detail-grid">
                            <div class="detail-item">
                              <div class="detail-label">IP Region</div>
                              <div class="detail-value">${selectedLogRow?.city || "N/A"}</div>
                            </div>
                            <div class="detail-item">
                              <div class="detail-label">Program - Episode</div>
                              <div class="detail-value">${selectedLogRow?.program || "The Z Suite (s)1 (E)1"}</div>
                            </div>
                            <div class="detail-item">
                              <div class="detail-label">Invalid Traffic</div>
                              <div class="detail-value" style="${selectedLogRow?.isDuplicate ? "color: #ff0000; font-weight: 600;" : "color: #1e293b; font-weight: normal;"}">${selectedLogRow?.isDuplicate ? "Invalid Traffic Detected" : "Not Detected"}</div>
                            </div>
                            <div class="detail-item verified-col">
                              <div class="detail-label">&nbsp;</div>
                              <div class="check-circle">✓</div>
                            </div>
                          </div>

                          <div class="detail-grid">
                            <div class="detail-item">
                              <div class="detail-label">O/S • Browser</div>
                              <div class="detail-value">${getPauseSource(selectedLogRow) || "N/A"} - ${getBrowserLabel(selectedLogRow) || "N/A"}</div>
                            </div>
                            <div class="detail-item">
                              <div class="detail-label">QR Code ID</div>
                              <div class="detail-value">${selectedLogRow?.qrCode || selectedLogRow?.qrCodeId || "N/A"}</div>
                            </div>
                            <div class="detail-item">
<div class="detail-label">VPN/PROXY</div>
                             <div class="detail-value" style="${selectedLogRow?.proxyDetected ? "color: #7f1d1d; font-weight: 600;" : "color: #1e293b; font-weight: 600;"}">${selectedLogRow?.proxyDetected ? ("\u2713 Vpn/Proxy Detected") : "Not Detected"}</div>
                            </div>
                            <div class="detail-item verified-col">
                              <div class="detail-label">&nbsp;</div>
                              <div class="check-circle">✓</div>
                            </div>
                          </div>

                          <div class="footer">
                            <p>iPause Ads — Verification Performance Record</p>
                            <p>Generated ${selectedLogRow?.timestamp ? new Date(selectedLogRow.timestamp).toLocaleString() : new Date().toLocaleString()}</p>
                          </div>
                        </body>
                      </html>
                    `;

                          const existingIframe =
                            document.getElementById("print-iframe");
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
                        }
                      }}
                      style={{
                        padding: "12px",
                        backgroundColor: "transparent",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        position: "relative",
                        zIndex: 3,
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

        {execSummaryModalTarget &&
          createPortal(
            <div>{renderExecutiveSummaryContent({ inModal: true })}</div>,
            execSummaryModalTarget,
          )}

        {createPortal(
          <div id="exec-summary-print-root">
            {layoutQueueModalOpen &&
              activeTab === "conversions" &&
              renderExecutiveSummaryContent({
                inModal: true,
                hidePagination: true,
              })}
          </div>,
          document.body,
        )}

      </div>
    </div>
  );
}

export default Dashboard;
