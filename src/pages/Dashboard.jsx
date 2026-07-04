// src/pages/Dashboard.jsx
/* eslint-disable no-unused-vars, react-hooks/exhaustive-deps */
import React, { useEffect, useState, useRef, useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { QueueContext } from "../context/QueueContext";
import api from "../services/api";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import GuidePrint from "../components/GuidePrint";
import qrCodeIdVideo from "../assets/qrcodeid.mp4";
import stbks001SVideo from "../assets/stbsk-001(S).mp4";
import stbks001Video from "../assets/stbks-001.mp4";
import wingstopVideo from "../assets/wingstop.mp4";
import pringlesVideo from "../assets/pringles.mp4";
import axeVideo from "../assets/axe.mp4";
import "./SpotlightDashboard.css";
import {
  Archive,
  Calendar,
  CheckCircle,
  Copy,
  AlertTriangle,
  PlayCircle,
  Tv2,
  Youtube,
  Feather,
  Monitor,
  Music,
  Menu,
  X,
  BarChart3,
  Zap,
  Settings,
  Pause,
  PauseCircle,
  Clock3,
  QrCode,
  Target,
  ChevronRight,
  Wallet,
  Brackets,
  UserCircle,
  Printer,
  Eye,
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

const RevenuePieChart = () => {
  const data = [
    { label: "Publisher", value: 40, color: "#ffffff", textColor: "#1e293b" },
    { label: "iPause Platform", value: 35, color: "#c8d8e8", textColor: "#1e293b" },
    { label: "iVPP Creative", value: 15, color: "#a0b8cc", textColor: "#1e293b" },
    { label: "Ad Agency", value: 10, color: "#d8e4ec", textColor: "#1e293b" },
  ];

  const total = 100;
  const cx = 130, cy = 130, r = 110;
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
    return { ...d, path: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`, lx, ly };
  });

  return (
    <svg width="260" height="250" viewBox="0 0 260 260">
      <defs>
        <filter id="rev-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#00000033" />
        </filter>
      </defs>
      {slices.map((s, i) => (
        <g key={i}>
          <path d={s.path} fill={s.color} stroke="#888" strokeWidth="1.5" filter="url(#rev-shadow)" />
          <text x={s.lx} y={s.ly - 5} textAnchor="middle" fontSize="8" fontWeight="600" fill={s.textColor}>{s.label}</text>
          <text x={s.lx} y={s.ly + 8} textAnchor="middle" fontSize="11" fontWeight="800" fill={s.textColor}>{s.value}%</text>
        </g>
      ))}
    </svg>
  );
};

const normalizeStatusLabel = (label) =>
  (label || "N/A")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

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
  } = useContext(QueueContext);
  const QUEUE_STORAGE_KEY = "ipauseads-queued-items";

  // Helper function to parse device string and extract device type, OS, and browser
  const parseDeviceInfo = (deviceString) => {
    if (!deviceString) return { deviceType: "N/A", os: "N/A", browser: "N/A" };

    // deviceString format: "Mobile / Android 10 / Mobile Chrome 143.0.0.0 / K" or "Android / Chrome" etc.
    // Split by "/" to get parts
    const parts = deviceString.split("/").map((p) => p.trim());

    // Determine if first part is "Mobile" (device type indicator)
    let os = "N/A";
    let browser = "N/A";
    let deviceType = "N/A";

    if (parts[0].toLowerCase() === "mobile") {
      // Format: "Mobile / Android 10 / Mobile Chrome 143.0.0.0 / K"
      os = parts[1] || "N/A";
      browser = parts[2] || "N/A";
      deviceType = "Mobile";
    } else {
      // Format: "Android / Chrome" or "iOS / Safari"
      os = parts[0] || "N/A";
      browser = parts[1] || "N/A";

      if (
        os.toLowerCase().includes("android") ||
        os.toLowerCase().includes("ios")
      ) {
        deviceType = "Mobile";
      } else if (
        os.toLowerCase().includes("windows") ||
        os.toLowerCase().includes("mac") ||
        os.toLowerCase().includes("linux")
      ) {
        deviceType = "Desktop";
      }
    }

    // Extract browser and remove "Mobile " prefix if present
    const browserRaw = browser;
    const browserClean = browserRaw.replace(/^Mobile\s+/, "");

    return {
      deviceType: deviceType, // Mobile, Desktop, Tablet, etc.
      os: os, // Android, iOS, Windows, Mac, etc.
      browser: browserClean, // Chrome, Safari, Firefox, etc. (without "Mobile" prefix)
    };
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
  const [showPauseGuideModal, setShowPauseGuideModal] = useState(false);
  const [showVerifiedQRGuideModal, setShowVerifiedQRGuideModal] = useState(false);
  const [showAttentionGuideModal, setShowAttentionGuideModal] = useState(false);
  const [showRevenueGuideModal, setShowRevenueGuideModal] = useState(false);

  useEffect(() => {
    const path = location.pathname;
    if (path.includes("/dashboard")) {
      setContextActiveTab(null);
    } else if (path.includes("/queue")) {
      setContextActiveTab("queue");
    } else if (path.includes("/guide")) {
      setContextActiveTab("guide");
    } else if (path.includes("/spotlight")) {
      setContextActiveTab("spotlight");
    } else if (path.includes("/wallet-activity")) {
      setContextActiveTab("wallet");
    } else if (path.includes("/billing")) {
      setContextActiveTab("settings");
    } else if (path.includes("/pause-opportunities")) {
      setContextActiveTab("pause");
    } else if (path.includes("/verified-engagements")) {
      setContextActiveTab("conversions");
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

  // Use context for queuedItems and video modal
  const {
    queuedItems,
    setQueuedItems,
    setShowQueueModal: openQueueModal,
    showQRCodeVideoModal,
    setShowQRCodeVideoModal,
    selectedQRCodeId,
    setSelectedQRCodeId,
    selectedDate,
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
  const [showVerifiedModal, setShowVerifiedModal] = useState(false);
  const [modalVideoSrc, setModalVideoSrc] = useState(null);
  const [currentQueueIndex, setCurrentQueueIndex] = useState(0);
  const [activeQualityControl, setActiveQualityControl] = useState(null); // Track active quality control inline view
  const [scansData, setScansData] = useState([]);
  const [scansLoading, setScansLoading] = useState(false);
  const [scansError, setScansError] = useState(null);
  const [selectedConversations, setSelectedConversations] = useState({});
  const [downloadedScanExports, setDownloadedScanExports] = useState({});
  const exportClickTimeoutRef = useRef({});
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

  const [showInlineMessages, setShowInlineMessages] = useState(false);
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
          // Opening messages, close any active tabs
          setActiveTab(null);
        }
        return !prev;
      });
    };
    window.addEventListener(
      "toggle-inline-messages",
      handleInlineMessagesToggle,
    );

    return () => {
      window.removeEventListener(
        "toggle-inline-messages",
        handleInlineMessagesToggle,
      );
    };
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

  // Fetch real QR conversions data from backend
  useEffect(() => {
    const fetchQRConversions = async () => {
      try {
        const response = await api.get('/analytics/scans?limit=1000&sortBy=timestamp&sortOrder=desc');
        const rawScans = response.data?.scans || [];

        const conversions = rawScans.filter((s) => s.conversion).length;
        const uniqueIps = new Set(
          rawScans.map((s) => s.hashedIp || s.ip || s.qrId),
        ).size;

        setQrConversionsSummary({
          totalConversions: conversions.toLocaleString(),
          uniqueEngagements: uniqueIps.toLocaleString(),
          duplicates: "0",
          invalidTraffic: "0",
        });

        const formatScan = (scan) => ({
          _id: scan._id,
          date: new Date(scan.timestamp).toLocaleDateString(),
          time: new Date(scan.timestamp).toLocaleTimeString(),
          qrCode: scan.qrId || "Unknown",
          timestamp: scan.timestamp,
          city: `${scan.deviceInfo?.geo?.city || "Unknown"}, ${scan.deviceInfo?.geo?.country || "Unknown"}`,
          campaign: scan.campaign || "N/A",
          program: scan.program || scan.campaign || "N/A",
          device: `${scan.deviceInfo?.os || "Unknown"} / ${scan.deviceInfo?.browser || "Unknown"}`,
          publisher: scan.publisher || "Unknown",
          status: scan.conversion ? "Converted" : "Not Converted",
          browser: scan.deviceInfo?.browser || "Unknown",
          ip: scan.ip || scan.hashedIp,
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

        // Mark duplicate scans: same qrCode within the same minute
        const dupCount = new Map();
        uniqueRaw.forEach(s => {
          const qr = s.qrId || "Unknown";
          const d = new Date(s.timestamp);
          const key = `${qr}|${d.getFullYear()}-${d.getMonth()}-${d.getDate()} ${d.getHours()}:${d.getMinutes()}`;
          dupCount.set(key, (dupCount.get(key) || 0) + 1);
        });
        formatted.forEach(s => {
          const d = new Date(s.timestamp);
          const key = `${s.qrCode}|${d.getFullYear()}-${d.getMonth()}-${d.getDate()} ${d.getHours()}:${d.getMinutes()}`;
          s.isDuplicate = (dupCount.get(key) || 0) > 1;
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
          const roundedSec = tsStr.slice(0, 19);
          return `${roundedSec}|${s.qrCode || ''}|${s.publisher || ''}|${s.program || ''}|${normalizeDevice(s.device)}`;
        };
        const dataKeySeen = new Set();
        const dataDeduped = formatted.filter((s) => {
          const key = makeDataKey(s);
          if (dataKeySeen.has(key)) return false;
          dataKeySeen.add(key);
          return true;
        });

        // Guard: only update if data actually changed (prevents stale re-renders from creating visual duplicates)
        setQrScansData(prev => {
          if (dataDeduped.length === 0) return dataDeduped;
          if (prev.length === dataDeduped.length) {
            let same = true;
            for (let i = 0; i < prev.length; i++) {
              const a = makeDataKey(prev[i]);
              const b = makeDataKey(dataDeduped[i]);
              if (a !== b) { same = false; break; }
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

        let dupTotal = 0;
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
        console.error("Error fetching QR conversions:", error);
      }
    };

    fetchQRConversions();
    const interval = setInterval(fetchQRConversions, 30000);
    return () => clearInterval(interval);
  }, []);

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

  const getHeaderTitle = () => {
    if (showInlineMessages) return "MESSAGE CENTER";
    if (activeTab === "pause") return "PAUSE OPPORTUNITIES";
    if (activeTab === "conversions") return "VERIFIED QR CONVERSIONS";
    if (activeTab === "spotlight") return "ATTENTION SPOTLIGHT";
    if (activeTab === "wallet") return "YOUR WALLET";
    return "iPause Performance Ledger";
  };

  const handleBackToMain = () => {
    setActiveTab(null);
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
  };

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
    pdf.text("Attention Spotlight Report", 14, 16);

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
    { label: "Pause Opportunities", icon: Tv2, tab: "pause" },
    { label: "Verified QR conversions", icon: CheckCircle, tab: "conversions" },
    { label: "Attention Spotlight", icon: Zap, tab: "spotlight" },
    { label: "Your Wallet", icon: Monitor, tab: "wallet" },
    { label: "Settings", icon: Settings, tab: "settings" },
  ];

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
              <img
                src="/logo.png"
                alt="iPause Performance Ledger"
                style={{
                  width: "180px",
                  margin: "0 auto 0px auto",
                  display: "block",
                }}
              />
              <h1
                style={{
                  fontSize: "24px",
                  fontWeight: "bold",
                  color: "#ffffff",
                  margin: "0 0 8px 0",
                  letterSpacing: "0.5px",
                  fontFamily:
                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                }}
              >
                Performance Ledger
              </h1>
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
            const allScans = qrScansData || [];
            const today = new Date();
            const filterDate = selectedDate || today;
            const filterKey = `${filterDate.getFullYear()}-${filterDate.getMonth()}-${filterDate.getDate()}`;
            const filteredScans = allScans.filter((scan) => {
              if (!scan.timestamp) return false;
              const d = new Date(scan.timestamp);
              const sk = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
              return sk === filterKey;
            });
            return (
              <>
                <div className="view-container animate-fade-in">
                  <div className="dashboard-table-container">
                    <table className="dashboard-table">
                      <thead>
                        <tr>
                          <th>DATE</th>
                          <th>TIME</th>
                          <th>TIMESTAMP</th>
                          <th>PUBLISHER</th>
                          <th>PROGRAM</th>
                          <th>QR CODE ID</th>
                          <th>DEVICE</th>
                          <th>VERIFIED CONVERSIONS</th>
                          <th>SETTLEMENT</th>
                          {/* <th>EXPORT</th> */}
                        </tr>
                      </thead>
                      <tbody>
                        {(() => {
                          const renderSeen = new Set();
                          const renderNormDevice = (d) => {
                            if (!d) return '';
                            const p = d.split('/').map(x => x.trim());
                            let os = p[0], br = p[1];
                            if (os && os.toLowerCase() === 'mobile') { os = p[1]; br = p[2]; }
                            br = br ? br.replace(/^Mobile\s+/, '') : '';
                            return `${os || ''}/${br || ''}`;
                          };
                          const uniqueScans = filteredScans.filter((scan) => {
                            const ts = typeof scan.timestamp === 'string' ? scan.timestamp : new Date(scan.timestamp).toISOString();
                            const k = `${ts.slice(0, 19)}|${scan.qrCode}|${scan.publisher}|${scan.program}|${renderNormDevice(scan.device)}`;
                            if (renderSeen.has(k)) return false;
                            renderSeen.add(k);
                            return true;
                          });
                          return uniqueScans.length > 0 ? (
                            uniqueScans.map((scan) => (
                              <tr key={`${scan.timestamp || ''}_${scan.qrCode || ''}_${scan.publisher || ''}`}>
                                <td>{scan.date}</td>
                                <td>{scan.time}</td>
                                <td
                                  style={{
                                    fontFamily:
                                      "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                    fontSize: "13px",
                                    fontWeight: "normal",
                                    color: "#1e293b",
                                    whiteSpace: "normal",
                                    wordWrap: "break-word",
                                    maxWidth: "120px",
                                  }}
                                >
                                  {scan.timestamp
                                    ? new Date(scan.timestamp).toLocaleString()
                                    : "N/A"}
                                </td>
                                <td>{scan.publisher}</td>
                                <td>{scan.program || "N/A"}</td>
                                <td style={{ maxWidth: "100px" }}>
                                  <button
                                    className="qr-id-link"
                                    style={{
                                      background: "none",
                                      border: "none",
                                      padding: 0,
                                      font: "inherit",
                                      cursor: "pointer",
                                      overflow: "hidden",
                                      textOverflow: "ellipsis",
                                      whiteSpace: "nowrap",
                                      display: "block",
                                      width: "100%",
                                      color:
                                        (scan.qrCode || scan.qrCodeId) ===
                                          "stbks-001(S)"
                                          ? "#1b5e20"
                                          : "#2563eb",
                                      textDecoration: "underline",
                                      fontWeight: "600",
                                    }}
                                    onClick={() => {
                                      const val = scan.qrCode || scan.qrCodeId;
                                      const id = (val || "").toString().toLowerCase().trim();
                                      let src;
                                      if (id.includes("wingstop")) src = wingstopVideo;
                                      else if (id.includes("pringles") || id.includes("pingles")) src = pringlesVideo;
                                      else if (id.includes("axe")) src = axeVideo;
                                      else if (id.includes("stbks") && id.includes("(s)")) src = stbks001SVideo;
                                      else if (id.includes("stbks")) src = stbks001Video;
                                      else src = qrCodeIdVideo;
                                      setModalVideoSrc(src);
                                      setSelectedQRCodeId(val);
                                      setShowQRCodeVideoModal(true);
                                    }}
                                  >
                                    {scan.qrCode || scan.qrCodeId}
                                  </button>
                                </td>
                                <td
                                  style={{ fontSize: "13px", maxWidth: "100px" }}
                                >
                                  {scan.device
                                    ? (() => {
                                      const parts = scan.device
                                        .split("/")
                                        .map((p) => p.trim());
                                      let os = parts[0];
                                      let browser = parts[1];

                                      if (os.toLowerCase() === "mobile") {
                                        os = parts[1];
                                        browser = parts[2];
                                      }

                                      const browserClean = browser
                                        ? browser.replace(/^Mobile\s+/, "")
                                        : "";
                                      return `${os}/${browserClean}`;
                                    })()
                                    : "N/A"}
                                </td>
                                <td>
                                  <button
                                    className="btn-view-logs"
                                    onClick={() => {
                                      setSelectedLogRow(scan);
                                      setShowVerifiedModal(true);
                                    }}
                                    title="View verification details"
                                  >
                                    VIEW
                                  </button>
                                </td>
                                <td>
                                  <button
                                    className="btn-view-logs"
                                    onClick={() => {
                                      setSelectedLogRow(scan);
                                      setShowQueueModal(true);
                                    }}
                                  >
                                    VIEW
                                  </button>
                                </td>
                                {/* <td>
                        <button
                          className="btn-export"
                          style={{ margin: '0 auto' }}
                          onClick={() => handleScanExportClick(scan)}
                          title={isScanExportDownloaded(scan) ? "Remove from queue" : "Add to queue"}
                        >
                          {isScanExportDownloaded(scan) ? "[Q]" : "[ ]"}
                        </button>
                      </td> */}
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td
                                colSpan="9"
                                style={{
                                  textAlign: "center",
                                  padding: "40px",
                                  color: "#64748b",
                                }}
                              >
                                No verified engagements found for this period.
                              </td>
                            </tr>
                          );
                        })()}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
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
              <h2 style={{ marginBottom: "16px" }}>Attention Spotlight</h2>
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

        {activeTab === "guide" && (
          <div className="view-container animate-fade-in">
            <div style={{ padding: "20px" }}>
              <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: "20px" }}>
                <button
                  onClick={() => navigate("/guide")}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "8px 16px",
                    backgroundColor: "#e8e8e8",
                    border: "none",
                    borderRadius: "4px",
                    fontSize: "13px",
                    fontWeight: 600,
                    color: "#1e293b",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#112c4e";
                    e.currentTarget.style.color = "#ffffff";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#e8e8e8";
                    e.currentTarget.style.color = "#1e293b";
                  }}
                >
                  <Eye size={16} />
                  View Details
                </button>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: "20px",
                }}
              >
                <div
                  style={{
                    padding: "30px",
                    background: "white",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    position: "relative",
                    textAlign: "center",
                    transition: "all 0.2s",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
                    e.currentTarget.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  <PauseCircle
                    size={32}
                    style={{ marginBottom: "12px", color: "#3b82f6" }}
                  />
                  <h3 style={{ margin: "0 0 8px 0", fontSize: "18px" }}>
                    Pause Opportunities
                  </h3>
                  <p
                    style={{ margin: "0", fontSize: "14px", color: "#64748b" }}
                  >
                    Track pause moments and conversions
                  </p>
                  <button
                    onClick={() => setShowPauseGuideModal(true)}
                    style={{
                      position: "absolute",
                      top: "12px",
                      right: "12px",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "8px 16px",
                      backgroundColor: "#e8e8e8",
                      border: "none",
                      borderRadius: "4px",
                      fontSize: "13px",
                      fontWeight: 600,
                      color: "#1e293b",
                      cursor: "pointer",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#112c4e";
                      e.currentTarget.style.color = "#ffffff";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#e8e8e8";
                      e.currentTarget.style.color = "#1e293b";
                    }}
                  >
                    <Eye size={16} />
                    View Details
                  </button>
                </div>

                <div
                  style={{
                    padding: "30px",
                    background: "white",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    position: "relative",
                    textAlign: "center",
                    transition: "all 0.2s",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
                    e.currentTarget.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  <QrCode
                    size={32}
                    style={{ marginBottom: "12px", color: "#10b981" }}
                  />
                  <h3 style={{ margin: "0 0 8px 0", fontSize: "18px" }}>
                    Verified QR conversions
                  </h3>
                  <p
                    style={{ margin: "0", fontSize: "14px", color: "#64748b" }}
                  >
                    View QR code scan data
                  </p>
                  <button
                    onClick={() => setShowVerifiedQRGuideModal(true)}
                    style={{
                      position: "absolute",
                      top: "12px",
                      right: "12px",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "8px 16px",
                      backgroundColor: "#e8e8e8",
                      border: "none",
                      borderRadius: "4px",
                      fontSize: "13px",
                      fontWeight: 600,
                      color: "#1e293b",
                      cursor: "pointer",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#112c4e";
                      e.currentTarget.style.color = "#ffffff";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#e8e8e8";
                      e.currentTarget.style.color = "#1e293b";
                    }}
                  >
                    <Eye size={16} />
                    View Details
                  </button>
                </div>

                <div
                  style={{
                    padding: "30px",
                    background: "white",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    position: "relative",
                    textAlign: "center",
                    transition: "all 0.2s",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
                    e.currentTarget.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  <Target
                    size={32}
                    style={{ marginBottom: "12px", color: "#f59e0b" }}
                  />
                  <h3 style={{ margin: "0 0 8px 0", fontSize: "18px" }}>
                    Attention Spotlight
                  </h3>
                  <p
                    style={{ margin: "0", fontSize: "14px", color: "#64748b" }}
                  >
                    Monitor attention metrics
                  </p>
                  <button
                    onClick={() => setShowAttentionGuideModal(true)}
                    style={{
                      position: "absolute",
                      top: "12px",
                      right: "12px",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "8px 16px",
                      backgroundColor: "#e8e8e8",
                      border: "none",
                      borderRadius: "4px",
                      fontSize: "13px",
                      fontWeight: 600,
                      color: "#1e293b",
                      cursor: "pointer",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#112c4e";
                      e.currentTarget.style.color = "#ffffff";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#e8e8e8";
                      e.currentTarget.style.color = "#1e293b";
                    }}
                  >
                    <Eye size={16} />
                    View Details
                  </button>
                </div>

                <div
                  style={{
                    padding: "30px",
                    background: "white",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    position: "relative",
                    textAlign: "center",
                    transition: "all 0.2s",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
                    e.currentTarget.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  <Wallet
                    size={32}
                    style={{ marginBottom: "12px", color: "#8b5cf6" }}
                  />
                  <h3 style={{ margin: "0 0 8px 0", fontSize: "18px" }}>
                    Your Wallet
                  </h3>
                  <p
                    style={{ margin: "0", fontSize: "14px", color: "#64748b" }}
                  >
                    Check your wallet activity
                  </p>
                  <button
                    onClick={() => setShowRevenueGuideModal(true)}
                    style={{
                      position: "absolute",
                      top: "12px",
                      right: "12px",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "8px 16px",
                      backgroundColor: "#e8e8e8",
                      border: "none",
                      borderRadius: "4px",
                      fontSize: "13px",
                      fontWeight: 600,
                      color: "#1e293b",
                      cursor: "pointer",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#112c4e";
                      e.currentTarget.style.color = "#ffffff";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#e8e8e8";
                      e.currentTarget.style.color = "#1e293b";
                    }}
                  >
                    <Eye size={16} />
                    View Details
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modals - Keeping them for functionality */}
        {showQueueModal && (
          <div
            className="modal-overlay"
            onClick={() => setShowQueueModal(false)}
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
                <header className="modal-header-simple">
                  <div style={{ width: "100%" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        marginBottom: "12px",
                        gap: "20px",
                      }}
                    >
                      <div style={{ flex: 1 }} />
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
                          height: "50px",
                        }}
                      >
                        <img
                          src="/logo.png"
                          alt="iPause Ads Logo"
                          style={{
                            height: "50px",
                            width: "auto",
                            maxWidth: "200px",
                            objectFit: "contain",
                          }}
                        />
                      </div>
                      <div style={{ flex: 1 }} />
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                        }}
                      >
                        <button
                          className="close-btn"
                          onClick={() => setShowQueueModal(false)}
                          style={{
                            border: "2px solid #1e293b",
                            padding: "4px 8px",
                            borderRadius: "4px",
                            backgroundColor: "transparent",
                            cursor: "pointer",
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
                        marginBottom: "12px",
                      }}
                    >
                      <h2
                        style={{
                          margin: 0,
                          marginLeft: "-60px",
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
                        borderBottom: "3px solid #fbbf24",
                        width: "100%",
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
                        {/* Row 1: Program */}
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
                            Program
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: "600",
                              color: "#2563eb",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            {selectedLogRow.program || "N/A"}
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
                        {/* Row 2: Device/OS */}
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
                            Device/OS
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
                            {parseDeviceInfo(selectedLogRow.device).os || "N/A"}
                          </div>
                        </div>
                        {/* Row 2: iVPP Micro-Com (placeholder) */}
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
                            iVPP Micro-Com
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
                            Included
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
                              fontWeight: "normal",
                              color: "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            Pending Verification
                          </div>
                        </div>
                        {/* Row 3: Browser */}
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
                            Browser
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
                            {(selectedLogRow.browser || "N/A").replace(
                              /^Mobile\s+/,
                              "",
                            )}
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
                            }}
                                                        onClick={() => {
                              const val = selectedLogRow.qrCode || selectedLogRow.qrCodeId;
                              const id = (val || "").toString().toLowerCase().trim();
                              let src;
                              if (id.includes("wingstop")) src = wingstopVideo;
                              else if (id.includes("pringles") || id.includes("pingles")) src = pringlesVideo;
                              else if (id.includes("axe")) src = axeVideo;
                              else if (id.includes("stbks") && id.includes("(s)")) src = stbks001SVideo;
                              else if (id.includes("stbks")) src = stbks001Video;
                              else src = qrCodeIdVideo;
                              setModalVideoSrc(src);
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
                              backgroundColor: "#e8e8e8",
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
                                }}
                                onClick={() => {
                                  const val = item.qrCode || item.qrCodeId;
                                  const id = (val || "").toString().toLowerCase().trim();
                                  let src;
                                if (id.includes("wingstop")) src = wingstopVideo;
                                else if (id.includes("pringles") || id.includes("pingles")) src = pringlesVideo;
                                else if (id.includes("axe")) src = axeVideo;
                                else if (id.includes("stbks") && id.includes("(s)")) src = stbks001SVideo;
                                else if (id.includes("stbks")) src = stbks001Video;
                                else src = qrCodeIdVideo;
                                setModalVideoSrc(src);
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
                      style={{ height: "40px", width: "auto" }}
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
                                <div class="detail-label">Program</div>
                                <div class="detail-value detail-value-program">${logRowToPrint?.program || "N/A"}</div>
                              </div>
                              <div class="detail-item">
                                <div class="detail-label">CPVC</div>
                                <div class="detail-value">$5.00</div>
                              </div>
                            </div>

                            <div class="detail-grid-3col">
                              <div class="detail-item">
                                <div class="detail-label">Device/OS</div>
                                <div class="detail-value">${logRowToPrint?.device ? (parseDeviceInfo ? parseDeviceInfo(logRowToPrint.device).os : logRowToPrint.device) : "N/A"}</div>
                              </div>
                              <div class="detail-item">
                                <div class="detail-label">iVPP Micro-Com</div>
                                <div class="detail-value">Included</div>
                              </div>
                              <div class="detail-item">
                                <div class="detail-label">Status</div>
                                <div class="detail-value">Pending Verification</div>
                              </div>
                            </div>

                            <div class="detail-grid-3col">
                              <div class="detail-item">
                                <div class="detail-label">Browser</div>
                                <div class="detail-value">${(logRowToPrint?.browser || "N/A").replace(/^Mobile\s+/, "")}</div>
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
            style={{ zIndex: 3000 }}
          >
            <div
              className="modal-medium"
              onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: "800px", width: "90%" }}
            >
              <header className="modal-header">
                <h2>QR Code Engagement Video</h2>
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
                  padding: 0,
                  backgroundColor: "black",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <video controls autoPlay style={{ maxWidth: "100%", maxHeight: "70vh" }} key={modalVideoSrc}>
                  <source src={modalVideoSrc || qrCodeIdVideo} type="video/mp4" />
                </video>
              </div>
            </div>
          </div>
        )}

        {showVerifiedModal && (
          <div
            className="modal-overlay"
            onClick={() => setShowVerifiedModal(false)}
            style={{ padding: "10px" }}
          >
            <div
              className="modal-large"
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: "1200px",
                width: "95vw",
                display: "flex",
                height: "auto",
                maxHeight: "80vh",
              }}
            >
              {/* Main Content */}
              <div
                style={{ flex: 1, display: "flex", flexDirection: "column" }}
              >
                <header className="modal-header-simple">
                  <div style={{ width: "100%" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "8px",
                      }}
                    >
                      <div style={{ flex: 1 }} />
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
                          height: "50px",
                        }}
                      >
                        <img
                          src="/logo.png"
                          alt="iPause Ads Logo"
                          style={{
                            height: "50px",
                            width: "auto",
                            maxWidth: "200px",
                            objectFit: "contain",
                          }}
                        />
                      </div>
                      <div style={{ flex: 1 }} />
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                        }}
                      >
                        <button
                          className="close-btn"
                          onClick={() => setShowVerifiedModal(false)}
                          style={{
                            border: "2px solid #1e293b",
                            padding: "4px 8px",
                            borderRadius: "4px",
                            backgroundColor: "transparent",
                            cursor: "pointer",
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                    <div
                      style={{
                        borderBottom: "3px solid #112c4e",
                        width: "100%",
                        marginBottom: "12px",
                      }}
                    ></div>
                    <div
                      style={{
                        fontSize: "14px",
                        color: "#1e293b",
                        fontFamily:
                          "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                        marginBottom: "12px",
                        fontWeight: "bold",
                      }}
                    >
                      Publisher verifies the iPause QR code was rendered on the
                      viewer's screen and provides the following data
                    </div>
                    <div
                      style={{
                        borderBottom: "1px solid #e2e8f0",
                        width: "100%",
                        marginBottom: "12px",
                      }}
                    ></div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        marginBottom: "12px",
                      }}
                    >
                      <PublisherIcon name={selectedLogRow?.publisher} />
                      <span
                        style={{
                          fontSize: "16px",
                          fontWeight: "bold",
                          color: "#1e293b",
                        }}
                      >
                        {selectedLogRow?.publisher || "N/A"}
                      </span>
                      <CheckCircle size={20} style={{ color: "#1e293b" }} />
                      <span
                        style={{
                          fontSize: "16px",
                          fontWeight: "bold",
                          color: "#1e293b",
                        }}
                      >
                        Verified
                      </span>
                    </div>
                  </div>
                </header>
                <div
                  className="modal-body"
                  style={{
                    flex: 1,
                    overflowY: "auto",
                    padding: "0px",
                    maxHeight: "calc(80vh - 120px)",
                  }}
                >
                  <div style={{ padding: "8px 16px 16px 16px" }}>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr 1fr auto",
                        gap: "40px",
                      }}
                    >
                      {/* Column 1 */}
                      <div>
                        <div style={{ marginBottom: "28px" }}>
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
                        <div style={{ marginBottom: "28px" }}>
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
                        <div style={{ marginBottom: "28px" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            Device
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
                            {parseDeviceInfo(selectedLogRow?.device).deviceType}
                          </div>
                        </div>
                        <div style={{ marginBottom: "28px" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            Operating System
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
                            {parseDeviceInfo(selectedLogRow?.device).os}
                          </div>
                        </div>
                        <div style={{ marginBottom: "28px" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            Browser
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
                            {parseDeviceInfo(selectedLogRow?.device).browser}
                          </div>
                        </div>
                      </div>
                      {/* Column 2 */}
                      <div>
                        <div style={{ marginBottom: "28px" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#0284c7",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            Timestamp
                          </div>
                          <div
                            style={{
                              fontSize: "14px",
                              fontWeight: "normal",
                              color: "#0284c7",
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
                        <div style={{ marginBottom: "28px" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            QR Code Timestamp Appearance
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
                        <div style={{ marginBottom: "28px" }}>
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
                        <div style={{ marginBottom: "28px" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            Program - Episode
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
                            TBD
                          </div>
                        </div>
                        <div style={{ marginBottom: "28px" }}>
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
                              }}
                              onClick={() => {
                                const val = selectedLogRow?.qrCode || selectedLogRow?.qrCodeId;
                                const id = (val || "").toString().toLowerCase().trim();
                                let src;
                              if (id.includes("wingstop")) src = wingstopVideo;
                              else if (id.includes("pringles") || id.includes("pingles")) src = pringlesVideo;
                              else if (id.includes("axe")) src = axeVideo;
                              else if (id.includes("stbks") && id.includes("(s)")) src = stbks001SVideo;
                              else if (id.includes("stbks")) src = stbks001Video;
                              else src = qrCodeIdVideo;
                              setModalVideoSrc(src);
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
                        <div style={{ marginBottom: "28px" }}>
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
                              fontWeight: "normal",
                              color: "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            Cleared
                          </div>
                        </div>
                        <div style={{ marginBottom: "28px" }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "bold",
                              color: "#1e293b",
                              textTransform: "uppercase",
                              marginBottom: "6px",
                            }}
                          >
                            Unique Conversion ID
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
                            One
                          </div>
                        </div>
                        <div style={{ marginBottom: "28px" }}>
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
                                ? "#7f1d1d"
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
                        <div style={{ marginBottom: "28px" }}>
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
                              fontWeight: "normal",
                              color: "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            None
                          </div>
                        </div>
                        <div style={{ marginBottom: "28px" }}>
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
                              fontWeight: "normal",
                              color: "#1e293b",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            }}
                          >
                            Geo Cleared
                          </div>
                        </div>
                      </div>
                      {/* Column 4 - Verified */}
                      <div>
                        <div style={{ marginBottom: "28px" }}>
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
                        <div style={{ marginBottom: "28px" }}>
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
                        <div style={{ marginBottom: "28px" }}>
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
                              style={{
                                color: selectedLogRow?.isDuplicate
                                  ? "#7f1d1d"
                                  : "#1e293b",
                              }}
                            />
                          </div>
                        </div>
                        <div style={{ marginBottom: "28px" }}>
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
                      style={{ height: "40px", width: "auto" }}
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
                      padding: "24px 20px 20px 20px",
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
                          const deviceInfo = parseDeviceInfo(
                            selectedLogRow?.device,
                          );
                          const printHTML = `
                      <!DOCTYPE html>
                      <html>
                        <head>
                          <title>Publisher Render Verification Details</title>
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
                            .detail-label { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px; }
                            .detail-value { font-size: 14px; font-weight: 600; color: #1e293b; }
                            .detail-item.verified-col { text-align: center; display: flex; flex-direction: column; justify-content: flex-start; align-items: center; }
                            .detail-item.verified-col .detail-label { text-align: center; width: 100%; }
                            .check-circle { width: 24px; height: 24px; border: 2px solid #1e293b; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 14px; font-weight: bold; color: #1e293b; margin-top: 0px; }
                            .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; text-align: center; }
                          </style>
                        </head>
                        <body>
                          <div class="header">
                            <h1>Publisher Render Verification Details</h1>
                            <p>Generated on ${selectedLogRow?.timestamp ? new Date(selectedLogRow.timestamp).toLocaleString() : new Date().toLocaleString()}</p>
                          </div>

                          <div class="verification-badge">
                            <span class="badge-icon">✓</span>
                            <span class="badge-text">${selectedLogRow?.publisher || "N/A"} - Verified</span>
                          </div>

                          <div class="detail-grid">
                            <div class="detail-item">
                              <div class="detail-label">Date</div>
                              <div class="detail-value">${selectedLogRow?.date || "N/A"}</div>
                            </div>
                            <div class="detail-item">
                              <div class="detail-label">Timestamp</div>
                              <div class="detail-value">${selectedLogRow?.timestamp || "N/A"}</div>
                            </div>
                            <div class="detail-item">
                              <div class="detail-label">Billing Integrity</div>
                              <div class="detail-value">Zero Hidden Markups</div>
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
                              <div class="detail-label">IP Region</div>
                              <div class="detail-value">${selectedLogRow?.city || "N/A"}</div>
                            </div>
                            <div class="detail-item">
                              <div class="detail-label">Unique Conversion ID</div>
                              <div class="detail-value">One</div>
                            </div>
                            <div class="detail-item verified-col">
                              <div class="detail-label">&nbsp;</div>
                              <div class="check-circle">✓</div>
                            </div>
                          </div>

                          <div class="detail-grid">
                            <div class="detail-item">
                              <div class="detail-label">Device</div>
                              <div class="detail-value">${deviceInfo.deviceType || "N/A"}</div>
                            </div>
                            <div class="detail-item">
                              <div class="detail-label">Program</div>
                              <div class="detail-value">${selectedLogRow?.program || "N/A"}</div>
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
                              <div class="detail-label">Operating System</div>
                              <div class="detail-value">${deviceInfo.os || "N/A"}</div>
                            </div>
                            <div class="detail-item">
                              <div class="detail-label">Episode</div>
                              <div class="detail-value">TBD</div>
                            </div>
                            <div class="detail-item">
                              <div class="detail-label">Invalid Traffic</div>
                              <div class="detail-value">None</div>
                            </div>
                            <div class="detail-item verified-col">
                              <div class="detail-label">&nbsp;</div>
                              <div class="check-circle">✓</div>
                            </div>
                          </div>

                          <div class="detail-grid">
                            <div class="detail-item">
                              <div class="detail-label">Browser</div>
                              <div class="detail-value">${deviceInfo.browser || (selectedLogRow?.browser ? selectedLogRow.browser.replace(/^Mobile\s+/, "") : "N/A")}</div>
                            </div>
                            <div class="detail-item">
                              <div class="detail-label">QR Code ID</div>
                              <div class="detail-value">${selectedLogRow?.qrCode || selectedLogRow?.qrCodeId || "N/A"}</div>
                            </div>
                            <div class="detail-item">
                              <div class="detail-label">VPN/PROXY</div>
                              <div class="detail-value">Geo Cleared</div>
                            </div>
                            <div class="detail-item verified-col">
                              <div class="detail-label">&nbsp;</div>
                              <div class="check-circle">✓</div>
                            </div>
                          </div>

                          <div class="footer">
                            <p>iPause Ads — Publisher Render Verification Details</p>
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

        {showPauseGuideModal && (
          <div
            className="modal-overlay"
            onClick={() => setShowPauseGuideModal(false)}
          >
            <div
              className="modal-large"
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: "1100px",
                display: "flex",
                height: "auto",
                maxHeight: "80vh",
              }}
            >
              <div
                style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}
              >
                <header className="modal-header-simple">
                  <div style={{ width: "100%", padding: "10px 20px 0 20px" }}>
                    <div
                      style={{
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <span
                        style={{
                          position: "absolute",
                          left: 0,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "32px",
                          height: "32px",
                          border: "2px solid #1e293b",
                          borderRadius: "50%",
                          fontSize: "14px",
                          fontWeight: 700,
                          color: "#1e293b",
                          lineHeight: 1,
                          flexShrink: 0,
                        }}
                      >
                        ?
                      </span>
                      <h2
                        style={{
                          margin: 0,
                          fontSize: "18px",
                          fontWeight: "700",
                          color: "#3b82f6",
                          fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                        }}
                      >
                        Pause Opportunities
                      </h2>
                      <span
                        onClick={() => setShowPauseGuideModal(false)}
                        style={{
                          position: "absolute",
                          right: 0,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "32px",
                          height: "32px",
                          border: "2px solid #1e293b",
                          borderRadius: "50%",
                          fontSize: "14px",
                          fontWeight: 700,
                          color: "#1e293b",
                          lineHeight: 1,
                          flexShrink: 0,
                          cursor: "pointer",
                        }}
                      >
                        ✕
                      </span>
                    </div>
                  </div>
                </header>
                <div
                  style={{
                    flex: 1,
                    overflowY: "auto",
                    padding: "0 20px 20px 20px",
                    fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                    fontSize: "12px",
                    scrollbarWidth: "none",
                    msOverflowStyle: "none",
                  }}
                >
                  <style>{`.pause-guide-scroll::-webkit-scrollbar { display: none; }`}</style>

                  <div className="pause-guide-scroll">
                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        Definition
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        Pause Opportunities are the number of times viewers paused their content thus creating a moment where your brand could appear.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        What are Total Opportunities
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        Total number of pause moments across all publishers during the selected time period.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        What is a Publisher
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        Where the pauses happened.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        What are Opportunities
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        How many pause moments occurred on that specific platform.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        What is Duration
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        The average time viewers stayed paused during those moments&nbsp;→&nbsp;This is your attention window
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        What are Conversions
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        How many people scanned the QR and took action.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        CTR (Click Through Rate)
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        The % of pause moments that led to a QR scan.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        How this data is attained (important for trust)
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        Pause data is provided directly by the publisher. It reflects real viewer behavior — actual pauses. Duration is calculated as the average time the screen stayed paused. Conversions come from iPause verified QR scans (timestamp-based).
                      </p>
                    </div>

                    <div style={{ marginBottom: "0" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        One-line Positioning
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        "Pause Opportunities show how often real viewers created high-attention moments where your brand could engage"
                      </p>
                    </div>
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
                      style={{ height: "40px", width: "auto" }}
                    />
                  </div>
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
                      onClick={() => { }}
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
                        onClick={() => setShowPauseGuideModal(false)}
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
                        onClick={() => setShowPauseGuideModal(false)}
                        style={{
                          padding: "12px",
                          backgroundColor: "transparent",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "14px",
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
                            padding: "4px 12px",
                            borderRadius: "4px",
                            fontWeight: "900",
                            fontSize: "22px",
                          }}
                        >
                          →
                        </span>
                      </button>
                      <button
                        onClick={() => setShowPauseGuideModal(false)}
                        style={{
                          padding: "12px",
                          backgroundColor: "transparent",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "14px",
                          fontWeight: "600",
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <span
                          style={{
                            backgroundColor: "#2d5a8c",
                            padding: "4px 12px",
                            borderRadius: "4px",
                            fontWeight: "900",
                            fontSize: "22px",
                          }}
                        >
                          ←
                        </span>{" "}
                        Back
                      </button>
                    </div>

                    {/* Print Button */}
                    <GuidePrint
                      title="Pause Opportunities"
                      sections={[
                        { heading: "Definition", content: "Pause Opportunities are the number of times viewers paused their content thus creating a moment where your brand could appear." },
                        { heading: "What are Total Opportunities", content: "Total number of pause moments across all publishers during the selected time period." },
                        { heading: "What is a Publisher", content: "Where the pauses happened." },
                        { heading: "What are Opportunities", content: "How many pause moments occurred on that specific platform." },
                        { heading: "What is Duration", content: "The average time viewers stayed paused during those moments → This is your attention window" },
                        { heading: "What are Conversions", content: "How many people scanned the QR and took action." },
                        { heading: "CTR (Click Through Rate)", content: "The % of pause moments that led to a QR scan." },
                        { heading: "How this data is attained (important for trust)", content: "Pause data is provided directly by the publisher. It reflects real viewer behavior — actual pauses. Duration is calculated as the average time the screen stayed paused. Conversions come from iPause verified QR scans (timestamp-based)." },
                        { heading: "One-line Positioning", content: "\"Pause Opportunities show how often real viewers created high-attention moments where your brand could engage\"" },
                      ]}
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
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Printer size={28} />
                      </button>
                    </GuidePrint>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {showVerifiedQRGuideModal && (
          <div
            className="modal-overlay"
            onClick={() => setShowVerifiedQRGuideModal(false)}
          >
            <div
              className="modal-large"
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: "1100px",
                display: "flex",
                height: "auto",
                maxHeight: "80vh",
              }}
            >
              <div
                style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}
              >
                <header className="modal-header-simple">
                  <div style={{ width: "100%", padding: "10px 20px 0 20px" }}>
                    <div
                      style={{
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <span
                        style={{
                          position: "absolute",
                          left: 0,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "24px",
                          height: "24px",
                          border: "2px solid #1e293b",
                          borderRadius: "50%",
                          fontSize: "14px",
                          fontWeight: 700,
                          color: "#1e293b",
                          lineHeight: 1,
                          flexShrink: 0,
                        }}
                      >
                        ?
                      </span>
                      <h2
                        style={{
                          margin: 0,
                          fontSize: "18px",
                          fontWeight: "700",
                          color: "#3b82f6",
                          fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                        }}
                      >
                        Verified QR Conversions
                      </h2>
                      <span
                        onClick={() => setShowVerifiedQRGuideModal(false)}
                        style={{
                          position: "absolute",
                          right: 0,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "32px",
                          height: "32px",
                          border: "2px solid #1e293b",
                          borderRadius: "50%",
                          fontSize: "14px",
                          fontWeight: 700,
                          color: "#1e293b",
                          lineHeight: 1,
                          flexShrink: 0,
                          cursor: "pointer",
                        }}
                      >
                        ✕
                      </span>
                    </div>
                  </div>
                </header>
                <div
                  style={{
                    flex: 1,
                    overflowY: "auto",
                    padding: "0 20px 20px 20px",
                    fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                    fontSize: "12px",
                    scrollbarWidth: "none",
                    msOverflowStyle: "none",
                  }}
                >
                  <style>{`.qr-guide-scroll::-webkit-scrollbar { display: none; }`}</style>

                  <div className="qr-guide-scroll">
                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        Definition
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        A Verified QR Conversion is a real, timestamped QR scan during a pause moment that completes the defined action and is validated for billing.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        Date & Time
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        The calendar day when the QR code was scanned and the conversion occurred and the exact time of day the QR scan took place. Used to identify peak engagement periods.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        Publisher
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        The platform where the viewer initiated the pause (for example, Netflix or Tubi). This shows where your conversions are coming from.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        Program
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        The specific show or piece of content being watched at the moment of the pause. This helps identify which content environments are driving results.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        QR Code ID
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        A unique identifier assigned to each QR code tied to a campaign or creative. It allows you to track performance at a very specific level.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        Timestamp
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        The full, system-recorded date and time of the event. This acts as the official record used for verification, reporting, and billing.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        Verified
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        Indicates that the QR scan has been validated by the Publisher as legitimate conversion, specifically Hidden Markups, Unique Conversions, Duplicate Scans and Invalid Traffic.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        CPVC
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        (Cost Per Certified Conversion) is iPause exclusive outcome-based pricing model where advertisers pay only when a viewer completes a verified QR code conversion.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        Logs
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        Provides access to the detailed record of that specific conversion event. This includes supporting data used for transparency and validation.
                      </p>
                    </div>

                    <div style={{ marginBottom: "0" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        Export
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        Allows you to download or save the data related to that conversion. Useful for reporting, sharing, or further analysis outside the platform.
                      </p>
                    </div>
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
                      style={{ height: "40px", width: "auto" }}
                    />
                  </div>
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
                      onClick={() => { }}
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
                        onClick={() => setShowVerifiedQRGuideModal(false)}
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
                        onClick={() => setShowVerifiedQRGuideModal(false)}
                        style={{
                          padding: "12px",
                          backgroundColor: "transparent",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "14px",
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
                            padding: "4px 12px",
                            borderRadius: "4px",
                            fontWeight: "900",
                            fontSize: "22px",
                          }}
                        >
                          →
                        </span>
                      </button>
                      <button
                        onClick={() => setShowVerifiedQRGuideModal(false)}
                        style={{
                          padding: "12px",
                          backgroundColor: "transparent",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "14px",
                          fontWeight: "600",
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <span
                          style={{
                            backgroundColor: "#2d5a8c",
                            padding: "4px 12px",
                            borderRadius: "4px",
                            fontWeight: "900",
                            fontSize: "22px",
                          }}
                        >
                          ←
                        </span>{" "}
                        Back
                      </button>
                    </div>

                    {/* Print Button */}
                    <GuidePrint
                      title="Verified QR Conversions"
                      sections={[
                        { heading: "Definition", content: "A Verified QR Conversion is a real, timestamped QR scan during a pause moment that completes the defined action and is validated for billing." },
                        { heading: "Date & Time", content: "The calendar day when the QR code was scanned and the conversion occurred and the exact time of day the QR scan took place. Used to identify peak engagement periods." },
                        { heading: "Publisher", content: "The platform where the viewer initiated the pause (for example, Netflix or Tubi). This shows where your conversions are coming from." },
                        { heading: "Program", content: "The specific show or piece of content being watched at the moment of the pause. This helps identify which content environments are driving results." },
                        { heading: "QR Code ID", content: "A unique identifier assigned to each QR code tied to a campaign or creative. It allows you to track performance at a very specific level." },
                        { heading: "Timestamp", content: "The full, system-recorded date and time of the event. This acts as the official record used for verification, reporting, and billing." },
                        { heading: "Verified", content: "Indicates that the QR scan has been validated by the Publisher as legitimate conversion, specifically Hidden Markups, Unique Conversions, Duplicate Scans and Invalid Traffic." },
                        { heading: "CPVC", content: "(Cost Per Certified Conversion) is iPause exclusive outcome-based pricing model where advertisers pay only when a viewer completes a verified QR code conversion." },
                        { heading: "Logs", content: "Provides access to the detailed record of that specific conversion event. This includes supporting data used for transparency and validation." },
                        { heading: "Export", content: "Allows you to download or save the data related to that conversion. Useful for reporting, sharing, or further analysis outside the platform." },
                      ]}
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
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Printer size={28} />
                      </button>
                    </GuidePrint>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {showAttentionGuideModal && (
          <div
            className="modal-overlay"
            onClick={() => setShowAttentionGuideModal(false)}
          >
            <div
              className="modal-large"
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: "1100px",
                display: "flex",
                height: "auto",
                maxHeight: "80vh",
              }}
            >
              <div
                style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}
              >
                <header className="modal-header-simple">
                  <div style={{ width: "100%", padding: "10px 20px 0 20px" }}>
                    <div
                      style={{
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <span
                        style={{
                          position: "absolute",
                          left: 0,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "24px",
                          height: "24px",
                          border: "2px solid #1e293b",
                          borderRadius: "50%",
                          fontSize: "14px",
                          fontWeight: 700,
                          color: "#1e293b",
                          lineHeight: 1,
                          flexShrink: 0,
                        }}
                      >
                        ?
                      </span>
                      <h2
                        style={{
                          margin: 0,
                          fontSize: "18px",
                          fontWeight: "700",
                          color: "#3b82f6",
                          fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                        }}
                      >
                        Attention Spotlight
                      </h2>
                      <span
                        onClick={() => setShowAttentionGuideModal(false)}
                        style={{
                          position: "absolute",
                          right: 0,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "32px",
                          height: "32px",
                          border: "2px solid #1e293b",
                          borderRadius: "50%",
                          fontSize: "14px",
                          fontWeight: 700,
                          color: "#1e293b",
                          lineHeight: 1,
                          flexShrink: 0,
                          cursor: "pointer",
                        }}
                      >
                        ✕
                      </span>
                    </div>
                  </div>
                </header>
                <div
                  style={{
                    flex: 1,
                    overflowY: "auto",
                    padding: "0 20px 20px 20px",
                    fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                    fontSize: "12px",
                    scrollbarWidth: "none",
                    msOverflowStyle: "none",
                  }}
                >
                  <style>{`.attention-guide-scroll::-webkit-scrollbar { display: none; }`}</style>

                  <div className="attention-guide-scroll">
                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        Definition
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        Provides a real-time view of how viewers respond to Pause Ads by measuring verified engagement activity and attention performance during the pause moment.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        Who Provides the Data
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        The publisher provides anonymized pause-event activity from their streaming platform, including when a viewer pauses content and how long the pause session remains active.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        How Data is Recorded
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        When a viewer scans an iVPP QR code, iPause records a verified timestamped interaction event through the iPause redirect and verification system.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        A2AR (Attention-to-Action Rate)
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        Calculated by comparing total verified QR interactions against total eligible pause opportunities supplied by the publisher. This shows how often pause attention leads to action.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        ARV (Attention Response Velocity)
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        Calculated from timestamp data measuring the speed between the QR code appearing on screen and the verified viewer interaction. This helps indicate immediacy of viewer response.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        ACI (Attention Composite Index)
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        A blended metric derived from aggregated A2AR and ARV performance patterns to provide a simplified overall attention-performance indicator for the campaign.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        View Details
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        Provides an individual numerical result for A2AR, ARV and ACI and benchmarks that score across five industry performance ranges. The three attention metrics may deliver a more precise overview for attention outcome measurement.
                      </p>
                    </div>

                    <div style={{ marginBottom: "0" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        Aggregated & Anonymized Transparent Reporting
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        All Attention Spotlight metrics are generated from aggregated event-level activity and timestamp verification data without relying on personal viewer identity data or PII. They are continuously refreshed as new pause events and verified QR interactions are processed through the iPause Performance Ledger.
                      </p>
                    </div>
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
                      style={{ height: "40px", width: "auto" }}
                    />
                  </div>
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
                      onClick={() => { }}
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
                        onClick={() => setShowAttentionGuideModal(false)}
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
                        onClick={() => setShowAttentionGuideModal(false)}
                        style={{
                          padding: "12px",
                          backgroundColor: "transparent",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "14px",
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
                            padding: "4px 12px",
                            borderRadius: "4px",
                            fontWeight: "900",
                            fontSize: "22px",
                          }}
                        >
                          →
                        </span>
                      </button>
                      <button
                        onClick={() => setShowAttentionGuideModal(false)}
                        style={{
                          padding: "12px",
                          backgroundColor: "transparent",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "14px",
                          fontWeight: "600",
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <span
                          style={{
                            backgroundColor: "#2d5a8c",
                            padding: "4px 12px",
                            borderRadius: "4px",
                            fontWeight: "900",
                            fontSize: "22px",
                          }}
                        >
                          ←
                        </span>{" "}
                        Back
                      </button>
                    </div>

                    {/* Print Button */}
                    <GuidePrint
                      title="Attention Spotlight"
                      sections={[
                        { heading: "Definition", content: "Provides a real-time view of how viewers respond to Pause Ads by measuring verified engagement activity and attention performance during the pause moment." },
                        { heading: "Who Provides the Data", content: "The publisher provides anonymized pause-event activity from their streaming platform, including when a viewer pauses content and how long the pause session remains active." },
                        { heading: "How Data is Recorded", content: "When a viewer scans an iVPP QR code, iPause records a verified timestamped interaction event through the iPause redirect and verification system." },
                        { heading: "A2AR (Attention-to-Action Rate)", content: "Calculated by comparing total verified QR interactions against total eligible pause opportunities supplied by the publisher. This shows how often pause attention leads to action." },
                        { heading: "ARV (Attention Response Velocity)", content: "Calculated from timestamp data measuring the speed between the QR code appearing on screen and the verified viewer interaction. This helps indicate immediacy of viewer response." },
                        { heading: "ACI (Attention Composite Index)", content: "A blended metric derived from aggregated A2AR and ARV performance patterns to provide a simplified overall attention-performance indicator for the campaign." },
                        { heading: "View Details", content: "Provides an individual numerical result for A2AR, ARV and ACI and benchmarks that score across five industry performance ranges. The three attention metrics may deliver a more precise overview for attention outcome measurement." },
                        { heading: "Aggregated & Anonymized Transparent Reporting", content: "All Attention Spotlight metrics are generated from aggregated event-level activity and timestamp verification data without relying on personal viewer identity data or PII. They are continuously refreshed as new pause events and verified QR interactions are processed through the iPause Performance Ledger." },
                      ]}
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
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Printer size={28} />
                      </button>
                    </GuidePrint>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {showRevenueGuideModal && (
          <div
            className="modal-overlay"
            onClick={() => setShowRevenueGuideModal(false)}
          >
            <div
              className="modal-large"
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: "1100px",
                display: "flex",
                height: "auto",
                maxHeight: "80vh",
              }}
            >
              <div
                style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}
              >
                <header className="modal-header-simple">
                  <div style={{ width: "100%", padding: "10px 20px 0 20px" }}>
                    <div
                      style={{
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <span
                        style={{
                          position: "absolute",
                          left: 0,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "24px",
                          height: "24px",
                          border: "2px solid #1e293b",
                          borderRadius: "50%",
                          fontSize: "14px",
                          fontWeight: 700,
                          color: "#1e293b",
                          lineHeight: 1,
                          flexShrink: 0,
                        }}
                      >
                        ?
                      </span>
                      <h2
                        style={{
                          margin: 0,
                          fontSize: "18px",
                          fontWeight: "700",
                          color: "#3b82f6",
                          fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                        }}
                      >
                        Revenue Distribution
                      </h2>
                      <span
                        onClick={() => setShowRevenueGuideModal(false)}
                        style={{
                          position: "absolute",
                          right: 0,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "32px",
                          height: "32px",
                          border: "2px solid #1e293b",
                          borderRadius: "50%",
                          fontSize: "14px",
                          fontWeight: 700,
                          color: "#1e293b",
                          lineHeight: 1,
                          flexShrink: 0,
                          cursor: "pointer",
                        }}
                      >
                        ✕
                      </span>
                    </div>
                  </div>
                </header>
                <div
                  style={{
                    flex: 1,
                    overflowY: "auto",
                    padding: "0 20px 20px 20px",
                    fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                    fontSize: "12px",
                    scrollbarWidth: "none",
                    msOverflowStyle: "none",
                  }}
                >
                  <style>{`.revenue-guide-scroll::-webkit-scrollbar { display: none; }`}</style>

                  <div className="revenue-guide-scroll">
                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        Definition
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        Your Wallet is a "White Box" transparency performance settlement ledger that automatically draws down and disperses wallet funds in real time when a Verified QR Conversion occurs.
                      </p>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0", display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", border: "1px solid #112c4e", borderRadius: "2px", fontSize: "9px", fontWeight: 700, color: "#112c4e", flexShrink: 0, lineHeight: 1 }}>?</span>
                        Verification Security
                      </h3>
                      <p style={{ fontSize: "12px", color: "#1e293b", margin: "0", lineHeight: 1.3 }}>
                        Utilizes a two-step verification and 24 - 48 hours fraud holding process with JP Morgan Chase to control access funds from the brands wallet to Publisher iPause iVPP and Ad Agency. Initial beta settlement will operate under supervised reconciliation before automated treasury integration.
                      </p>
                    </div>

                    {/* Fees + Chart side by side */}
                    <div style={{ display: "flex", gap: "24px", marginBottom: "0" }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 8px 0" }}>FEES NOT APPLIED</h3>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                          <div>
                            {[
                              { label: "DSP FEES", value: "No DSP Fees Applied" },
                              { label: "SSP FEES", value: "No SSP Fees Applied" },
                              { label: "AD EXCHANGE FEES", value: "No Ad Exchange Fees Applied" },
                              { label: "AD SERVER FEES", value: "No Ad Server Fees Applied" },
                              { label: "AUDIENCE TARGETING FEES", value: "No Audience Targeting Fees Applied" },
                              { label: "DATA ONBOARDING FEES", value: "No Onboarding Fees Applied" },
                            ].map((fee) => (
                              <div key={fee.label} style={{ marginBottom: "4px" }}>
                                <div style={{ fontSize: "10px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em" }}>{fee.label}</div>
                                <div style={{ fontSize: "11px", color: "#1e293b" }}>{fee.value}</div>
                              </div>
                            ))}
                          </div>
                          <div>
                            {[
                              { label: "MEASUREMENT FEES", value: "No Measurement Fees Applied" },
                              { label: "ATTRIBUTION FEES", value: "No Attribution Fees Applied" },
                              { label: "VIEWABILITY FEES", value: "No Viewability Fees Applied" },
                              { label: "PROGRAMMATIC FEES", value: "No Programmatic Fees Applied" },
                              { label: "AI OPTIMIZATION FEES", value: "No AI Optimization Fees Applied" },
                              { label: "VENDOR VERIFICATION FEES", value: "No Vendor Verification Fees Applied" },
                            ].map((fee) => (
                              <div key={fee.label} style={{ marginBottom: "4px" }}>
                                <div style={{ fontSize: "10px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em" }}>{fee.label}</div>
                                <div style={{ fontSize: "11px", color: "#1e293b" }}>{fee.value}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div style={{ marginTop: "8px", textAlign: "center" }}>
                          <div style={{ fontSize: "10px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em" }}>PRINCIPAL MEDIA</div>
                          <div style={{ fontSize: "11px", color: "#1e293b" }}>No Principal Media Markup Applied</div>
                        </div>
                      </div>
                      <div style={{ flex: "0 0 auto" }}>
                        <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0" }}>CPVC Transparent Distribution</h3>
                        <div style={{ fontSize: "12px", color: "#64748b", margin: "0 0 8px 0" }}>$5.00 – $8.00</div>
                        <RevenuePieChart />
                      </div>
                    </div>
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
                      style={{ height: "40px", width: "auto" }}
                    />
                  </div>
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
                      onClick={() => { }}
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
                        onClick={() => setShowRevenueGuideModal(false)}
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
                        onClick={() => setShowRevenueGuideModal(false)}
                        style={{
                          padding: "12px",
                          backgroundColor: "transparent",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "14px",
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
                            padding: "4px 12px",
                            borderRadius: "4px",
                            fontWeight: "900",
                            fontSize: "22px",
                          }}
                        >
                          →
                        </span>
                      </button>
                      <button
                        onClick={() => setShowRevenueGuideModal(false)}
                        style={{
                          padding: "12px",
                          backgroundColor: "transparent",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "14px",
                          fontWeight: "600",
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <span
                          style={{
                            backgroundColor: "#2d5a8c",
                            padding: "4px 12px",
                            borderRadius: "4px",
                            fontWeight: "900",
                            fontSize: "22px",
                          }}
                        >
                          ←
                        </span>{" "}
                        Back
                      </button>
                    </div>

                    {/* Print Button */}
                    <GuidePrint
                      title="Revenue Distribution"
                      sections={[
                        { heading: "Definition", content: "Your Wallet is a \"White Box\" transparency performance settlement ledger that automatically draws down and disperses wallet funds in real time when a Verified QR Conversion occurs." },
                        { heading: "Verification Security", content: "Utilizes a two-step verification and 24 - 48 hours fraud holding process with JP Morgan Chase to control access funds from the brands wallet to Publisher iPause iVPP and Ad Agency. Initial beta settlement will operate under supervised reconciliation before automated treasury integration." },
                      ]}
                      extraContent={`
                        <div class="fees-section">
                          <h2>FEES NOT APPLIED</h2>
                          <div class="fees-grid">
                            <div>
                              <div class="fee-item"><div class="fee-label">DSP FEES</div><div class="fee-value">No DSP Fees Applied</div></div>
                              <div class="fee-item"><div class="fee-label">SSP FEES</div><div class="fee-value">No SSP Fees Applied</div></div>
                              <div class="fee-item"><div class="fee-label">AD EXCHANGE FEES</div><div class="fee-value">No Ad Exchange Fees Applied</div></div>
                              <div class="fee-item"><div class="fee-label">AD SERVER FEES</div><div class="fee-value">No Ad Server Fees Applied</div></div>
                              <div class="fee-item"><div class="fee-label">AUDIENCE TARGETING FEES</div><div class="fee-value">No Audience Targeting Fees Applied</div></div>
                              <div class="fee-item"><div class="fee-label">DATA ONBOARDING FEES</div><div class="fee-value">No Onboarding Fees Applied</div></div>
                            </div>
                            <div>
                              <div class="fee-item"><div class="fee-label">MEASUREMENT FEES</div><div class="fee-value">No Measurement Fees Applied</div></div>
                              <div class="fee-item"><div class="fee-label">ATTRIBUTION FEES</div><div class="fee-value">No Attribution Fees Applied</div></div>
                              <div class="fee-item"><div class="fee-label">VIEWABILITY FEES</div><div class="fee-value">No Viewability Fees Applied</div></div>
                              <div class="fee-item"><div class="fee-label">PROGRAMMATIC FEES</div><div class="fee-value">No Programmatic Fees Applied</div></div>
                              <div class="fee-item"><div class="fee-label">AI OPTIMIZATION FEES</div><div class="fee-value">No AI Optimization Fees Applied</div></div>
                              <div class="fee-item"><div class="fee-label">VENDOR VERIFICATION FEES</div><div class="fee-value">No Vendor Verification Fees Applied</div></div>
                            </div>
                          </div>
                          <div class="principal-media">
                            <div class="fee-label">PRINCIPAL MEDIA</div>
                            <div class="fee-value">No Principal Media Markup Applied</div>
                          </div>
                        </div>
                        <div class="cpvc-section">
                          <h2>CPVC Transparent Distribution</h2>
                          <div class="cpvc-range">$5.00 – $8.00</div>
                          <svg width="260" height="220" viewBox="0 0 260 260">
                            <path d="M 130 130 L 130 20 A 110 110 0 0 1 194.66 218.99 Z" fill="#ffffff" stroke="#888" stroke-width="1.5" />
                            <text x="194.86" y="103.93" text-anchor="middle" font-size="8" font-weight="600" fill="#1e293b">Publisher</text>
                            <text x="194.86" y="116.93" text-anchor="middle" font-size="11" font-weight="800" fill="#1e293b">40%</text>
                            <path d="M 130 130 L 194.66 218.99 A 110 110 0 0 1 20 130 Z" fill="#c8d8e8" stroke="#888" stroke-width="1.5" />
                            <text x="99.04" y="185.77" text-anchor="middle" font-size="8" font-weight="600" fill="#1e293b">iPause Platform</text>
                            <text x="99.04" y="198.77" text-anchor="middle" font-size="11" font-weight="800" fill="#1e293b">35%</text>
                            <path d="M 130 130 L 20 130 A 110 110 0 0 1 65.34 41.01 Z" fill="#a0b8cc" stroke="#888" stroke-width="1.5" />
                            <text x="69.23" y="94.04" text-anchor="middle" font-size="8" font-weight="600" fill="#1e293b">iVPP Creative</text>
                            <text x="69.23" y="107.04" text-anchor="middle" font-size="11" font-weight="800" fill="#1e293b">15%</text>
                            <path d="M 130 130 L 65.34 41.01 A 110 110 0 0 1 130 20 Z" fill="#d8e4ec" stroke="#888" stroke-width="1.5" />
                            <text x="108.93" y="60.14" text-anchor="middle" font-size="8" font-weight="600" fill="#1e293b">Ad Agency</text>
                            <text x="108.93" y="73.14" text-anchor="middle" font-size="11" font-weight="800" fill="#1e293b">10%</text>
                          </svg>
                      `}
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
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Printer size={28} />
                      </button>
                    </GuidePrint>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
