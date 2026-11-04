import React, { useState, useEffect, useContext, useRef } from "react";
import Sidebar from "./Sidebar/Sidebar";
import TopBar from "./TopBar/TopBar";
import "../styles/Layout.css";
import { QueueContext } from "../context/QueueContext";
import { useLocation } from "react-router-dom";
import {
  Activity,
  CheckCircle,
  Printer,
  Eye,
  QrCode,
  Target,
  Wallet,
  UserCircle,
} from "lucide-react";
import VerifiedQRGuideModal from "../pages/GuideAndInsights/VerifiedQRGuideModal";
import AttentionGuideModal from "../pages/GuideAndInsights/AttentionGuideModal";
import RevenueGuideModal from "../pages/GuideAndInsights/RevenueGuideModal";
import SystemHealthGuideModal from "../pages/GuideAndInsights/SystemHealthGuideModal";
import WalletReconciliationContent, {
  PUBLISHERS,
  getPublisherRowData,
} from "./Wallet/WalletReconciliationContent";
import ConversionsMainTable from "./Conversions/ConversionsMainTable";
import MessageCenterQueueModal from "./MessageCenter/MessageCenterQueueModal";
import { SYSTEM_HEALTH_OPERATIONS } from "../pages/systemHealth/systemHealthData";
import { getCapturedSnapshot } from "../services/captureStore";
import api from "../services/api";

const ADFUNDS_STORAGE_KEY = "ipauseads-addfunds-selection";

const COMPLETED_TRANSFERS_KEY = "ipauseads-completed-transfers";

const loadCompletedTransfers = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(COMPLETED_TRANSFERS_KEY));
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
};

const loadAdFundsSelection = () => {
  try {
    return JSON.parse(sessionStorage.getItem(ADFUNDS_STORAGE_KEY)) || {};
  } catch {
    return {};
  }
};

const Layout = ({ children }) => {
  // Detect iPad Air (820x1180 resolution)
  const isIpadAir = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const userAgent = navigator.userAgent;
    return (
      (width === 820 && height === 1180) ||
      (width === 1180 && height === 820) ||
      (userAgent.includes("iPad") && (width === 820 || width === 1180))
    );
  };

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [user, setUser] = useState(null);
  const [currentTime, setCurrentTime] = useState("");
  const [currentQueueIndex, setCurrentQueueIndex] = useState(0);
  const [savedItems, setSavedItems] = useState([]);
  const [guideModal, setGuideModal] = useState(null);
  const queueContext = useContext(QueueContext);
  const queuedItems = queueContext?.queuedItems || [];
  const showQueueModal = queueContext?.showQueueModal || false;
  const setShowQueueModal = queueContext?.setShowQueueModal || (() => { });
  const activeTab = queueContext?.activeTab || null;
  const pauseReportData = queueContext?.pauseReportData || null;
  const spotlightReportData = queueContext?.spotlightReportData || null;
  const walletReportData = queueContext?.walletReportData || null;
  const conversionsReportData = queueContext?.conversionsReportData || null;
  const onBackCallback = queueContext?.onBackCallback || null;
  const selectedMetric = queueContext?.selectedMetric || null;
  const showQRCodeVideoModal = queueContext?.showQRCodeVideoModal || false;
  const setShowQRCodeVideoModal =
    queueContext?.setShowQRCodeVideoModal || (() => { });
  const selectedQRCodeId = queueContext?.selectedQRCodeId || null;
  const setSelectedQRCodeId = queueContext?.setSelectedQRCodeId || (() => { });
  const spotlightMetricInModal = queueContext?.spotlightMetricInModal || null;
  const setSpotlightMetricInModal =
    queueContext?.setSpotlightMetricInModal || (() => { });
  const totalScansCount = queueContext?.totalScansCount || 0;
  const todayScansCount = queueContext?.todayScansCount || 0;
  const selectedDate = queueContext?.selectedDate || new Date();
  const setSelectedDate = queueContext?.setSelectedDate || (() => { });
  const currentView = queueContext?.currentView || "MAIN_TABLE";
  const pageContainerRef = useRef(null);
  const location = useLocation();
  const isLedgerAgenda =
    !activeTab && location.pathname === "/dashboard";
  const isExecutiveSummary = location.pathname === "/executive-summary";

  // Handle window resize for responsive sidebar
  useEffect(() => {
    const handleResize = () => {
      const isNowMobile = window.innerWidth <= 768;
      setIsMobile(isNowMobile);
      // Keep sidebar closed by default
      if (isNowMobile) {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Reset scroll to top and close sidebar on every route change
  useEffect(() => {
    window.scrollTo(0, 0);
    if (pageContainerRef.current) {
      pageContainerRef.current.scrollTop = 0;
    }
    // Close sidebar whenever route changes
    setIsSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (e) {
        console.error("Error parsing user data:", e);
      }
    }
  }, []);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const estFormatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });

      const parts = estFormatter.formatToParts(now);
      const year = parts.find((p) => p.type === "year")?.value || "";
      const month = parts.find((p) => p.type === "month")?.value || "";
      const day = parts.find((p) => p.type === "day")?.value || "";
      const hour = parts.find((p) => p.type === "hour")?.value || "";
      const minute = parts.find((p) => p.type === "minute")?.value || "";
      const second = parts.find((p) => p.type === "second")?.value || "";

      const formattedTime = `${year}-${month}-${day} ${hour}:${minute}:${second}`;
      setCurrentTime(formattedTime);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Close sidebar whenever activeTab changes (for internal tab navigation)
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [activeTab]);

  // Lock background page scroll while the queue modal is open
  useEffect(() => {
    if (!showQueueModal) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [showQueueModal]);

  const handleSave = () => {
    if (queuedItems[currentQueueIndex]) {
      setSavedItems([...savedItems, queuedItems[currentQueueIndex]]);
    }
  };

  const handleRemove = () => {
    if (queuedItems[currentQueueIndex]) {
      const newItems = queuedItems.filter(
        (_, index) => index !== currentQueueIndex,
      );
      queueContext.setQueuedItems(newItems);
      if (currentQueueIndex > 0) {
        setCurrentQueueIndex(currentQueueIndex - 1);
      }
    }
  };

  const handleNext = () => {
    if (currentQueueIndex < queuedItems.length - 1) {
      setCurrentQueueIndex(currentQueueIndex + 1);
    }
  };

  const handleBack = () => {
    if (currentQueueIndex > 0) {
      setCurrentQueueIndex(currentQueueIndex - 1);
    }
  };

  const handlePrint = () => {
    // Check if we're printing pause opportunities or conversion logs
    if (activeTab === "pause") {
      // Print Pause Opportunities
      const pauseHTML = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>Pause Opportunities Report</title>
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
              table { width: 100%; border-collapse: separate; border-spacing: 0 10px; margin-bottom: 24px; table-layout: auto; }
              th { background: #e8e8e8; padding: 14px 16px; font-weight: bold; color: #1e293b; font-size: 12px; text-transform: uppercase; }
              th:first-child { text-align: left; }
              th:nth-child(2) { text-align: left; }
              th:not(:first-child):not(:nth-child(2)) { text-align: center; }
              td { padding: 6px 16px; color: #1e293b; background: #e8e8e8; font-size: 12px; }
              td:first-child { text-align: left; font-weight: normal; }
              td:nth-child(2) { text-align: left; }
              td:not(:first-child):not(:nth-child(2)) { text-align: center; }
              .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; text-align: center; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Pause Opportunities Report</h1>
              <p>Generated on ${new Date().toLocaleString()}</p>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Publisher</th>
                  <th>Program</th>
                  <th>Pause Events</th>
                  <th>Avg Pause Duration</th>
                  <th>QR Conversion Rate</th>
                  <th>Verified Conversions</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Tubi/Roku</td>
                  <td>Program 1</td>
                  <td>Total Pause Events</td>
                  <td>Avg Pause Program Duration</td>
                  <td>Avg QR % Conversion Rate</td>
                  <td>Total Verified Conversions</td>
                </tr>
                <tr>
                  <td>Tubi/Roku</td>
                  <td>Program 1</td>
                  <td>Total Pause Events</td>
                  <td>Avg Pause Program Duration</td>
                  <td>Avg QR % Conversion Rate</td>
                  <td>Total Verified Conversions</td>
                </tr>
              </tbody>
            </table>

            <div class="footer">
              <p>iPause Ads — Pause Opportunities Report</p>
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
      iframe.contentDocument.write(pauseHTML);
      iframe.contentDocument.close();

      setTimeout(() => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
        setTimeout(() => {
          iframe.remove();
        }, 1000);
      }, 500);
      return;
    }

    if (activeTab === "spotlight") {
      // Print Attention Assurance
      let metricTableHTML = "";

      // Add detailed metric table if a specific metric is selected
      if (spotlightMetricInModal === "a2ar") {
        metricTableHTML = `
          <div class="section-title">Attention-to-Action Rate (A2AR)</div>
          <table>
            <thead>
              <tr>
                <th style="width: 20%;">Range</th>
                <th style="width: 20%;">Performance</th>
                <th style="width: 40%;">Interpretation</th>
                <th style="width: 20%;">Your Result</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>2.51 - 3.50%</td>
                <td>Exceptional</td>
                <td>Top Tier Performance with viewer engagement</td>
                <td>5.34%</td>
              </tr>
              <tr>
                <td>1.51 - 2.50%</td>
                <td>Above Benchmark</td>
                <td>Strong, above norm viewer engagement</td>
                <td></td>
              </tr>
              <tr>
                <td>0.76 - 1.50%</td>
                <td>At Benchmark</td>
                <td>Expected Performance of viewer engagement</td>
                <td></td>
              </tr>
              <tr>
                <td>0.25 - 0.75%</td>
                <td>Below Benchmark</td>
                <td>Limited Engagement, hesitation before action</td>
                <td></td>
              </tr>
              <tr>
                <td>0.01 - 0.24%</td>
                <td>Weak</td>
                <td>Needs optimization</td>
                <td></td>
              </tr>
            </tbody>
          </table>
          <div class="info-box">
            <h3>Attention-to-Action Rate (A2AR)</h3>
            <p>Measures the percentage of a QR opportunities a viewer converts following exposure to the QR code.</p>
          </div>
        `;
      } else if (spotlightMetricInModal === "arv") {
        metricTableHTML = `
          <div class="section-title">Attention Response Velocity (ARV)</div>
          <table>
            <thead>
              <tr>
                <th style="width: 20%;">Range</th>
                <th style="width: 20%;">Performance</th>
                <th style="width: 40%;">Interpretation</th>
                <th style="width: 20%;">Your Result</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>1-4.9 sec</td>
                <td>Exceptional</td>
                <td>Immediate Reaction – very strong attention & curiosity</td>
                <td></td>
              </tr>
              <tr>
                <td>5-7.4 sec</td>
                <td>Fast</td>
                <td>Highly Engaged Viewer – strong intent</td>
                <td>6.2 sec</td>
              </tr>
              <tr>
                <td>7.5-12.0 sec</td>
                <td>At Benchmark</td>
                <td>Average Response Velocity, needed moment to act</td>
                <td></td>
              </tr>
              <tr>
                <td>12.1-16.0 sec</td>
                <td>Delayed</td>
                <td>Slight hesitation before action</td>
                <td></td>
              </tr>
              <tr>
                <td>16.1-20.0 sec</td>
                <td>Slow</td>
                <td>Last Second Engagement – as interest was fading</td>
                <td></td>
              </tr>
            </tbody>
          </table>
          <div class="info-box">
            <h3>Attention Response Velocity (ARV)</h3>
            <p>Measures the immediacy of viewer response speed at which attention becomes action</p>
          </div>
        `;
      } else if (spotlightMetricInModal === "aci") {
        metricTableHTML = `
          <div class="section-title">Attention Composite Index (ACI)</div>
          <table>
            <thead>
              <tr>
                <th style="width: 20%;">Range</th>
                <th style="width: 20%;">Performance</th>
                <th style="width: 40%;">Interpretation</th>
                <th style="width: 20%;">Your Result</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>9-10</td>
                <td>Exceptional</td>
                <td>Top Tier – composite attention assessment</td>
                <td></td>
              </tr>
              <tr>
                <td>7-8</td>
                <td>Above Benchmark</td>
                <td>Strong – composite attention assessment</td>
                <td>4.5</td>
              </tr>
              <tr>
                <td>5-6</td>
                <td>At Benchmark</td>
                <td>Expected – composite attention assessment</td>
                <td></td>
              </tr>
              <tr>
                <td>3-4</td>
                <td>Below Benchmark</td>
                <td>Slightly Below – composite attention assessment</td>
                <td></td>
              </tr>
              <tr>
                <td>1-2</td>
                <td>Low Performance</td>
                <td>Needs Optimization – to ensure quality of attention</td>
                <td></td>
              </tr>
            </tbody>
          </table>
          <div class="info-box">
            <h3>Attention Composite Index (ACI)</h3>
            <p>Combines the results from both the A2AR and ARV that provides a composite assessment of the quality of the attention.</p>
          </div>
        `;
      }

      const spotlightHTML = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>Attention Assurance Report</title>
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
              .section-title { font-size: 16px; font-weight: 700; color: #1e293b; margin-bottom: 12px; margin-top: 24px; }
              table { width: 100%; border-collapse: separate; border-spacing: 0 8px; margin-bottom: 24px; }
              th { background: #e8e8e8; padding: 12px 16px; text-align: left; font-weight: 700; color: #000000; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; }
              td { padding: 12px 16px; color: #1e293b; background: #e8e8e8; }
              .performance-badge { display: inline-block; padding: 4px 12px; background: #f1f5f9; color: #1f2937; font-weight: 600; font-size: 12px; border-radius: 4px; }
              .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; text-align: center; }
              .info-box { background: #f9fafb; padding: 16px 14px; border: 1px solid #e5e7eb; border-radius: 4px; margin-top: 16px; }
              .info-box h3 { margin: 0 0 6px 0; font-size: 14px; font-weight: 700; color: #1f2937; }
              .info-box p { margin: 0; font-size: 12px; color: #6b7280; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Attention Assurance Report</h1>
              <p>Generated on ${new Date().toLocaleString()}  <span style="color:#000000;font-weight:normal">Aggregate From [${todayScansCount}] Verified Conversions</span></p>
            </div>

            ${spotlightMetricInModal
          ? metricTableHTML
          : `
              <div class="section-title">Metrics</div>

              <table>
                <thead>
                  <tr>
                    <th style="width: 15%;">Metric</th>
                    <th style="width: 35%;">Description of Metric</th>
                    <th style="width: 50%;">Performance Results</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>A2AR</td>
                    <td>Attention to Action Rate</td>
                    <td><span class="performance-badge">Exceptional</span></td>
                  </tr>
                  <tr>
                    <td>ARV</td>
                    <td>Attention Response Velocity</td>
                    <td><span class="performance-badge">Fast</span></td>
                  </tr>
                  <tr>
                    <td>ACI</td>
                    <td>Attention Composite Index</td>
                    <td><span class="performance-badge">Above Benchmark</span></td>
                  </tr>
                </tbody>
              </table>

              <div class="info-box">
                <h3>Attention Assurance</h3>
                <p>Provides three metrics on attention performance in relation to QR code conversions</p>
              </div>
            `
        }

            <div class="footer">
              <p>iPause Ads — Attention Assurance Report</p>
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
      iframe.contentDocument.write(spotlightHTML);
      iframe.contentDocument.close();

      setTimeout(() => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
        setTimeout(() => {
          iframe.remove();
        }, 1000);
      }, 500);
      return;
    }

    if (activeTab === "wallet") {
      const wd = walletReportData || {};

      // Print Wallet Reconciliation — mirrors the Wallet Activity page values
      const balanceBoxesHTML = [
        { label: "BEGINNING BALANCE", value: wd.beginningBalance || "" },
        { label: "TODAY'S ACTIVITY", value: wd.todayActivity || "" },
        { label: "END BALANCE", value: wd.endBalance || "" },
      ]
        .map(
          (b) => `
                <div class="balance-box">
                  <div class="balance-label">${b.label}</div>
                  <div class="balance-row">
                    <div class="balance-value">${b.value}</div>
                  </div>
                </div>
              `,
        )
        .join("");

      const publisherRowsHTML = PUBLISHERS.map((pubName) => {
        const r = getPublisherRowData(
          pubName,
          wd.tubiStats,
          wd.editableRates,
          wd.editableCpcv,
        );
        const cells = r.isTubi || r.isFox
          ? [
              r.pauseCell,
              r.verified.toLocaleString(),
              `${r.conversionRate.toFixed(2)}%`,
              `$${r.appliedCpcv.toFixed(2)}`,
              (r.fraud ?? 0).toLocaleString(),
            ]
          : r.isRoku
            ? ["[TBD]", "[TBD]", "[TBD]", "[TBD]", "[TBD]"]
            : ["", "", "", "", ""];
        return `
                  <tr>
                    <td style="width: 13%; text-align: left; padding-left: 6px;">${pubName}</td>
                    ${cells
                      .map(
                        (c) =>
                          `<td style="width: 14.4%;">${c}</td>`,
                      )
                      .join("")}
                  </tr>
                `;
      }).join("");

      const walletHTML = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>Wallet Reconciliation</title>
            <style>
              * { box-sizing: border-box; margin: 0; padding: 0; }
              body { background: white; font-family: 'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 20px; }
              @media print {
                @page { margin: 10mm; size: A4; }
                body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
              }
              .header { margin-bottom: 24px; text-align: center; }
              .header h1 { font-size: 24px; font-weight: 700; color: #0f172a; margin-bottom: 8px; text-align: center; }
              .header p { font-size: 12px; color: #64748b; }
              .balances-row { display: flex; justify-content: space-evenly; align-items: center; gap: 24px; margin-bottom: 24px; }
              .balance-box { display: flex; flex-direction: column; align-items: center; gap: 8px; }
              .balance-label { font-size: 11px; font-weight: 700; color: #000000; text-align: center; line-height: 1.2; white-space: pre-line; }
              .balance-value { border: 2px solid #000000; background: #ffffff; padding: 10px 14px; font-size: 16px; font-weight: 700; color: #000000; text-align: center; min-width: 120px; box-sizing: border-box; }
              .section-title { font-size: 16px; font-weight: 700; color: #1e293b; margin-bottom: 12px; margin-top: 24px; }
              table { width: 100%; border-collapse: separate; border-spacing: 0 4px; margin-bottom: 24px; font-size: 11px; }
              th { background: #e8e8e8; padding: 6px 2px; text-align: center; font-weight: 700; color: #000000; font-size: 8px; text-transform: uppercase; letter-spacing: 0.01em; }
              th:first-child { text-align: left; width: 13%; }
              td { padding: 6px 2px; color: #1e293b; background: #e8e8e8; text-align: center; font-size: 10px; font-weight: 700; }
              td:first-child { text-align: left; width: 13%; font-weight: 500; }
              .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; text-align: center; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Wallet Reconciliation</h1>
            </div>

            <div class="balances-row">
              ${balanceBoxesHTML}
            </div>

            <div class="section-title">Publishers</div>
            <table>
              <thead>
                <tr>
                  <th style="width: 13%; padding-left: 6px;">Publisher</th>
                  <th style="width: 14.4%;">Pause Opportunities</th>
                  <th style="width: 14.4%;">Verified QR Conversions</th>
                  <th style="width: 14.4%;">Conversion Rate</th>
                  <th style="width: 14.4%;">AVG. CPVC</th>
                  <th style="width: 14.4%;">Fraud Detected</th>
                </tr>
              </thead>
              <tbody>
                ${publisherRowsHTML}
              </tbody>
            </table>

            <div class="footer">
              <p>iPause Ads — Wallet Reconciliation</p>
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
      iframe.contentDocument.write(walletHTML);
      iframe.contentDocument.close();

      setTimeout(() => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
        setTimeout(() => {
          iframe.remove();
        }, 1000);
      }, 500);
      return;
    }

    if (activeTab === "conversions" && currentView !== "SETTLEMENT_DETAIL") {
      const scans = conversionsReportData || [];
      const todayT = new Date();
      const filterDateT = selectedDate || todayT;
      const filterKeyT = `${filterDateT.getFullYear()}-${filterDateT.getMonth()}-${filterDateT.getDate()}`;
      const filteredScans = scans.filter((scan) => {
        if (!scan.timestamp) return false;
        const d = new Date(scan.timestamp);
        const sk = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        return sk === filterKeyT;
      });
      const seenT = new Set();
      const uniqueScans = filteredScans.filter((scan) => {
        const ts = typeof scan.timestamp === "string" ? scan.timestamp : new Date(scan.timestamp).toISOString();
        const nd = (d) => { if (!d) return ""; const p = d.split("/").map(x => x.trim()); let os = p[0], br = p[1]; if (os && os.toLowerCase() === "mobile") { os = p[1]; br = p[2]; } br = br ? br.replace(/^Mobile\s+/, "") : ""; return `${os || ""}/${br || ""}`; };
        const k = `${ts.slice(0, 19)}|${scan.qrCode}|${scan.publisher}|${scan.program}|${nd(scan.device)}`;
        if (seenT.has(k)) return false; seenT.add(k); return true;
      });

      const rowsHTML = uniqueScans.map((scan) => `
        <tr>
          <td>${scan.date || "N/A"}</td>
          <td>${scan.time || "N/A"}</td>
          <td style="white-space:nowrap">${scan.timestamp ? new Date(scan.timestamp).toLocaleString() : "N/A"}</td>
          <td>${(scan.publisher || "").split("/")[0].trim() || "N/A"}</td>
          <td>${scan.program || "N/A"}</td>
          <td>${scan.qrCode || "N/A"}</td>
          <td>${scan.device ? scan.device.replace(/\/\s*Mobile\s+/i, "/ ") : "N/A"}</td>
          <td>${scan.isDuplicate ? "Repeat" : "Verified"}</td>
          <td>${scan.isDuplicate ? "Repeat" : "Pending"}</td>
        </tr>
      `).join("");

      const conversionsPrintHTML = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>Verified QR Conversions Report</title>
            <style>
              * { box-sizing: border-box; margin: 0; padding: 0; }
              body { background: white; font-family: 'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 20px; }
              @media print { @page { margin: 10mm; size: landscape; } body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
              .header { margin-bottom: 24px; text-align: center; }
              .header h1 { font-size: 22px; font-weight: 700; color: #0f172a; margin-bottom: 8px; }
              .header p { font-size: 11px; color: #64748b; }
              table { width: 100%; border-collapse: separate; border-spacing: 0 4px; margin-bottom: 24px; table-layout: fixed; }
              th { background: #e8e8e8; padding: 6px 4px; font-weight: 700; color: #1E293B; font-size: 10px; text-transform: uppercase; text-align: center; border-bottom: 2px solid #cbd5e1; }
              td { padding: 5px 4px; color: #1e293b; background: #e8e8e8; font-size: 10px; text-align: center; }
              .col-date { width: 9%; } .col-time { width: 8%; } .col-ts { width: 16%; } .col-pub { width: 10%; } .col-prog { width: 12%; } .col-qr { width: 14%; } .col-dev { width: 15%; } .col-vc { width: 8%; } .col-set { width: 8%; }
              .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; text-align: center; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Verified QR Conversions</h1>
              <p>Aggregate From [${todayScansCount}] Verified Conversions &mdash; Generated on ${new Date().toLocaleString()}</p>
            </div>
            <table>
              <thead>
                <tr>
                  <th class="col-date">DATE</th>
                  <th class="col-time">TIME</th>
                  <th class="col-ts">TIMESTAMP</th>
                  <th class="col-pub">PUBLISHER</th>
                  <th class="col-prog">PROGRAM</th>
                  <th class="col-qr">QR CODE ID</th>
                  <th class="col-dev">DEVICE</th>
                  <th class="col-vc">VERIFIED CONVERSIONS</th>
                  <th class="col-set">SETTLEMENT</th>
                </tr>
              </thead>
              <tbody>${rowsHTML}</tbody>
            </table>
            <div class="footer">
              <p>iPause Ads — Verified QR Conversions Report</p>
              <p>Generated on ${new Date().toLocaleString()}</p>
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
      iframe.contentDocument.write(conversionsPrintHTML);
      iframe.contentDocument.close();

      setTimeout(() => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
        setTimeout(() => { iframe.remove(); }, 1000);
      }, 500);
      return;
    }

    // Original conversion logs print
    const items = queuedItems;

    const itemsHTML = items
      .map(
        (item, idx) => `
      <div style="page-break-after: ${idx < items.length - 1 ? "always" : "auto"}; padding: 32px; font-family: 'Segoe UI', Arial, sans-serif; width: 100%; box-sizing: border-box;">

        <!-- Page header -->
        <div style="font-size: 10px; color: #94a3b8; margin-bottom: 6px;">${new Date().toLocaleString()}</div>
        <div style="font-size: 10px; color: #94a3b8; text-align: right; margin-top: -16px; margin-bottom: 16px;">iPause Ads — Verified QR conversions Report</div>

        <!-- Two-panel layout matching the modal -->
        <table style="width: 100%; border-collapse: collapse; table-layout: fixed;">
          <colgroup>
            <col style="width: 65%;" />
            <col style="width: 35%;" />
          </colgroup>
          <tbody>
            <tr>

              <!-- LEFT PANEL: Conversion Logs -->
              <td style="vertical-align: top; padding-right: 16px;">
                <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px; background: #ffffff; height: 100%;">

                  <!-- Modal header -->
                  <div style="margin-bottom: 8px;">
                    <div style="font-size: 18px; font-weight: 700; color: #0f172a; margin-bottom: 6px;">Conversion Logs</div>
                    <div style="border-bottom: 3px solid #3b82f6; margin-bottom: 8px;"></div>
                    <div style="font-size: 12px; color: #64748b; margin-bottom: 8px;">Details for ${item.timestamp ? new Date(item.timestamp).toLocaleString() : "N/A"}</div>
                    <div style="border-bottom: 1px solid #e2e8f0; margin-bottom: 16px;"></div>
                  </div>

                  <!-- Fields grid -->
                  <table style="width: 100%; border-collapse: collapse; table-layout: fixed;">
                    <colgroup><col style="width: 50%;" /><col style="width: 50%;" /></colgroup>
                    <tbody>
                      <tr>
                        <td style="padding: 0 20px 20px 0; vertical-align: top;">
                          <div style="border-left: 4px solid #3b82f6; padding-left: 10px;">
                            <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">TIMESTAMP</div>
                            <div style="font-size: 14px; font-weight: 600; color: #1e293b;">${item.timestamp ? new Date(item.timestamp).toLocaleString() : "N/A"}</div>
                          </div>
                        </td>
                        <td style="padding: 0 0 20px 0; vertical-align: top;">
                          <div style="border-left: 4px solid #3b82f6; padding-left: 10px;">
                            <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">IP REGION</div>
                            <div style="font-size: 14px; font-weight: 600; color: #1e293b;">${item.city || "N/A"}</div>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 20px 20px 0; vertical-align: top;">
                          <div style="border-left: 4px solid #ef4444; padding-left: 10px;">
                            <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">PROGRAM ID</div>
                            <div style="font-size: 14px; font-weight: 600; color: #1e293b;">${item.program || "N/A"}</div>
                          </div>
                        </td>
                        <td style="padding: 0 0 20px 0; vertical-align: top;">
                          <div style="border-left: 4px solid #3b82f6; padding-left: 10px;">
                            <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">DEVICE</div>
                            <div style="font-size: 14px; font-weight: 600; color: #1e293b;">${item.device ? (item.device.split("/")[0].toLowerCase() === "mobile" ? item.device.split("/")[1] : item.device.split("/")[0]) : "N/A"}</div>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 20px 20px 0; vertical-align: top;">
                          <div style="border-left: 4px solid #10b981; padding-left: 10px;">
                            <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">QR CODE ID</div>
                            <div style="font-size: 14px; font-weight: 600; color: #1e293b;">${item.qrCode || item.qrCodeId || "N/A"}</div>
                          </div>
                        </td>
                        <td style="padding: 0 0 20px 0; vertical-align: top;">
                          <div style="border-left: 4px solid #3b82f6; padding-left: 10px;">
                            <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">PUBLISHER</div>
                            <div style="font-size: 14px; font-weight: 600; color: #1e293b;">${item.publisher || "N/A"}</div>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 20px 0 0; vertical-align: top;">
                          <div style="border-left: 4px solid #10b981; padding-left: 10px;">
                            <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">ENGAGEMENTS STATUS</div>
                            <div style="font-size: 14px; font-weight: 600; color: #1e293b;">&#10003; Verified</div>
                          </div>
                        </td>
                        <td style="padding: 0; vertical-align: top;">
                          <div style="border-left: 4px solid #3b82f6; padding-left: 10px;">
                            <div style="font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">BROWSER</div>
                            <div style="font-size: 14px; font-weight: 600; color: #1e293b;">${(item.browser || "N/A").replace(/^Mobile\s+/, "")}</div>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </td>

              <!-- RIGHT PANEL: Report Builder (dark blue) -->
              <td style="vertical-align: top; padding-left: 0;">
                <div style="background-color: #112c4e; border-radius: 0; padding: 0; text-align: center; color: #ffffff; height: 100%; box-sizing: border-box; display: flex; flex-direction: column; align-items: stretch; justify-content: center; overflow: hidden; position: relative;">

                  <!-- Logo -->
                  <div style="background: transparent; padding: 12px 20px; display: flex; align-items: center; justify-content: center; gap: 12px;">
                    <img src="/logo.png" alt="iPause Ads" style="height: 80px; width: auto;" onerror="this.style.display='none'" />
                  </div>

                  <!-- Report Builder Title -->
                  <div style="background: transparent; padding: 12px 20px; text-align: center; border-bottom: 3px solid #fbbf24;">
                    <div style="font-size: 16px; font-weight: 700; color: #ffffff;">Report Builder</div>
                  </div>

                  <!-- Counter + Buttons -->
                  <div style="padding: 24px 20px 20px 20px; background: transparent; display: flex; flex-direction: column;">

                    <!-- Counter -->
                    <div style="display: flex; gap: 12px; align-items: center; justify-content: center; margin-bottom: 0;">
                      <div style="width: 60px; padding: 12px; text-align: center; border: 2px solid #ffffff; border-radius: 4px; background: rgba(17,44,78,0.6); font-size: 16px; font-weight: 600; color: #ffffff;">${idx + 1}</div>
                      <div style="font-size: 14px; font-weight: 600; color: #ffffff;">of</div>
                      <div style="width: 60px; padding: 12px; text-align: center; border: 2px solid #ffffff; border-radius: 4px; background: rgba(17,44,78,0.6); font-size: 16px; font-weight: 600; color: #ffffff;">${items.length}</div>
                    </div>

                    <!-- Save / Remove -->
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 16px; margin-bottom: 16px;">
                      <div style="padding: 12px; background: transparent; color: white; font-size: 13px; font-weight: 600; text-align: center;">Save</div>
                      <div style="padding: 12px; background: transparent; color: white; font-size: 13px; font-weight: 600; text-align: center;">Remove</div>
                    </div>

                    <!-- Next / Back -->
                    <div style="display: flex; gap: 8px; margin-bottom: 16px; justify-content: center;">
                      <div style="padding: 12px; background: transparent; color: white; font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 6px;">
                        Next <span style="background: #2d5a8c; padding: 2px 8px; border-radius: 4px; font-weight: 900; font-size: 16px;">&#8594;</span>
                      </div>
                      <div style="padding: 12px; background: transparent; color: white; font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 6px;">
                        <span style="background: #2d5a8c; padding: 2px 8px; border-radius: 4px; font-weight: 900; font-size: 16px;">&#8592;</span> Back
                      </div>
                    </div>

                    <!-- Print icon -->
                    <div style="display: flex; justify-content: center;">
                      <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="6 9 6 2 18 2 18 9"></polyline>
                        <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                        <rect x="6" y="14" width="12" height="8"></rect>
                      </svg>
                    </div>
                  </div>
                </div>
              </td>

            </tr>
          </tbody>
        </table>

        <!-- Footer -->
        <div style="margin-top: 16px; font-size: 10px; color: #94a3b8; text-align: center;">
          iPause Ads — Verified QR conversions Report — Generated ${new Date().toLocaleString()}
        </div>
      </div>
    `,
      )
      .join("");

    const fullHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>iPause Ads — Verified QR conversions Report</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { background: white; font-family: 'Segoe UI', Arial, sans-serif; }
            @media print {
              @page { margin: 10mm; size: A4 landscape; }
              body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
          </style>
        </head>
        <body>${itemsHTML}</body>
      </html>
    `;

    // Use a hidden iframe instead of a new window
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
    iframe.contentDocument.write(fullHTML);
    iframe.contentDocument.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => {
        iframe.remove();
      }, 1000);
    }, 500);
  };

  const handlePrintExecSummary = () => {
    const root = document.getElementById("exec-summary-print-root");
    if (!root || !root.innerHTML.trim()) {
      alert("No Executive Summary data available to print");
      return;
    }

    const existingIframe = document.getElementById("print-iframe");
    if (existingIframe) existingIframe.remove();

    const iframe = document.createElement("iframe");
    iframe.id = "print-iframe";
    iframe.style.position = "fixed";
    iframe.style.top = "-9999px";
    iframe.style.left = "-9999px";
    iframe.style.width = "1400px";
    iframe.style.height = "900px";
    iframe.style.border = "none";
    iframe.style.opacity = "0";
    iframe.style.background = "#ffffff";
    document.body.appendChild(iframe);

    let cssText = "";
    try {
      for (let i = 0; i < document.styleSheets.length; i++) {
        const sheet = document.styleSheets[i];
        let rules;
        try {
          rules = sheet.cssRules;
        } catch (e) {
          continue;
        }
        if (!rules) continue;
        for (let j = 0; j < rules.length; j++) {
          const rule = rules[j];
          if (rule.type === CSSRule.MEDIA_RULE) {
            const condition = rule.conditionText || rule.media?.mediaText || "";
            if (condition.indexOf("print") !== -1) continue;
          }
          const sel = rule.selectorText || "";
          if (sel.indexOf("print-iframe") !== -1) continue;
          if (sel.indexOf("exec-summary-print-root") !== -1) continue;
          try {
            cssText += rule.cssText + "\n";
          } catch (e) {
            // ignore unsupported rules
          }
        }
      }
    } catch (e) {
      // fall through with whatever CSS we managed to collect
    }

    const printStyles = `
      .exec-print-wrap { padding: 0 20px; box-sizing: border-box; }
      body { margin: 0; font-family: 'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #ffffff; color: #0f172a; }
      @media print {
        @page { size: A4 landscape; margin: 10mm; }
        body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .exec-print-wrap { padding: 0; }
        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      }`;

    const doc = iframe.contentDocument;
    doc.open();
    doc.write(`<!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Executive Summary</title>
          <style>${cssText}</style>
          <style>${printStyles}</style>
        </head>
        <body><div class="exec-print-wrap">${root.innerHTML}</div></body>
      </html>`);
    doc.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => {
        iframe.remove();
      }, 1000);
    }, 500);
  };

  const handlePrintReviewTransfer = () => {
    let reviewVerified = false;
    try {
      reviewVerified =
        sessionStorage.getItem("ipauseads-review-transfer-verified") ===
        "true";
    } catch {
      reviewVerified = false;
    }
    if (!reviewVerified) {
      alert("Please complete Access Verification before printing.");
      return;
    }

    const af = loadAdFundsSelection();
    const snap = af.snapshot || {};
    const capturedImage = getCapturedSnapshot();
    const formatDisplayAmount = (v) => {
      if (!v) return "—";
      const clean = String(v).replace(/^\$/, "");
      return `$${clean}${clean.includes(".") ? "" : ".00"}`;
    };
    const fromTitle = snap.fromLabel || "JPMorgan Chase Corporate Account";
    const fromSub = snap.fromText || "—";
    const toTitle = snap.toLabel || "Starbucks iPause Brand Wallet";
    const toSub = snap.toText || "—";
    const amount = formatDisplayAmount(snap.amountText);
    const printDate = new Date().toLocaleString();

    const leftPanel = capturedImage
      ? `<img src="${capturedImage}" alt="Add Funds Snapshot" style="width:100%;height:auto;display:block;border:1px solid #e5e7eb;border-radius:8px;" />`
      : `
        <div style="border-bottom:1px solid #edf2f7;padding:8px 0;display:grid;grid-template-columns:140px 1fr;align-items:flex-start;">
          <div style="font-size:12px;font-weight:700;color:#4a5568;letter-spacing:0.5px;text-transform:uppercase;padding-top:2px;">FROM</div>
          <div style="font-size:12px;color:#2d3748;">
            <div style="font-weight:600;color:#4a5568;margin-bottom:2px;">${fromTitle}</div>
            <div>${fromSub}</div>
          </div>
        </div>
        <div style="border-bottom:1px solid #edf2f7;padding:8px 0;display:grid;grid-template-columns:140px 1fr;align-items:flex-start;">
          <div style="font-size:12px;font-weight:700;color:#4a5568;letter-spacing:0.5px;text-transform:uppercase;padding-top:2px;">TO</div>
          <div style="font-size:12px;color:#2d3748;">
            <div style="font-weight:600;color:#4a5568;margin-bottom:2px;">${toTitle}</div>
            <div>${toSub}</div>
          </div>
        </div>
        <div style="padding:8px 0;display:grid;grid-template-columns:140px 1fr;align-items:flex-start;">
          <div style="font-size:12px;font-weight:700;color:#4a5568;letter-spacing:0.5px;text-transform:uppercase;padding-top:2px;">TRANSFER AMOUNT</div>
          <div style="font-size:12px;color:#2d3748;">${amount}</div>
        </div>
      `;

    const reviewHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Review & Authorize Transfer</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { background: #ffffff; font-family: 'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 20px; }
            @media print { @page { margin: 10mm; size: A4; } body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
            .card { background: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; max-width: 920px; margin: 0 auto; padding: 20px; }
            .topbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
            .timestamp { font-size: 12px; color: #718096; white-space: nowrap; }
            .doc-title { font-size: 22px; font-weight: 700; color: #1a365d; text-align: center; margin-bottom: 6px; }
            .subtitle { color: #718096; font-size: 13.5px; text-align: center; margin-bottom: 16px; }
            .content { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px; }
            .verify { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 24px 16px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
            .verify-title { color: #1a365d; font-size: 12px; font-weight: 600; margin-bottom: 20px; white-space: nowrap; }
            .footer { margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; text-align: center; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="topbar">
              <div class="timestamp">${printDate}</div>
            </div>
            <div class="doc-title">Review &amp; Authorize Transfer</div>
            <div class="subtitle">Confirm the transfer details before funds are moved.</div>
            <div class="content">
              <div>${leftPanel}</div>
              <div class="verify">
                <div class="verify-title">Second Authorized Verification For Transfer</div>
                <div style="display:block;width:fit-content;margin:0 auto;">
                  <div style="display:flex;align-items:center;background-color:#0a192f;width:fit-content;">
                    <div style="display:flex;align-items:center;justify-content:center;background-color:#111;">
                      <img src="${window.location.origin + (reviewVerified ? "/managefunds1.png" : "/managefunds.png")}" alt="Wallet" style="height:60px;object-fit:contain;display:block;" />
                    </div>
                    <div style="display:flex;flex-direction:column;justify-content:center;align-items:center;background-color:#0c2238;padding:0 20px;">
                      ${reviewVerified
                        ? `<div style="color:#63cc27;font-size:12px;font-weight:bold;text-align:center;padding-bottom:4px;">Verification Successful</div>
                      <div style="color:#63cc27;font-size:10px;font-weight:bold;text-align:center;padding-top:4px;">Transfer Funds</div>`
                        : `<div style="color:#ffffff;font-size:10px;font-weight:600;text-align:center;line-height:1.15;"><span style="white-space:nowrap;"><span style="font-size:13px;font-weight:600;">2</span><sup style="font-size:0.55em;font-weight:400;">nd</sup> ACCESS</span><br>VERIFICATION</div>`}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="footer">
              <p>iPause Ads — Review &amp; Authorize Transfer — Generated ${printDate}</p>
            </div>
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
    iframe.contentDocument.write(reviewHTML);
    iframe.contentDocument.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => {
        iframe.remove();
      }, 1000);
    }, 500);
  };

  const handlePrintGuide = () => {
    const sections = [
      {
        title: "Verified QR conversions",
        desc: "View QR code scan data",
      },
      {
        title: "System Health",
        desc: "How the system checks itself",
      },
      {
        title: "Attention Assurance",
        desc: "Monitor attention metrics",
      },
      {
        title: "Wallet Reconciliation",
        desc: "Check your wallet activity",
      },
    ];

    const guideRowsHTML = sections
      .map(
        (sec) => `
        <tr>
          <td style="width: 35%; text-align: left; font-weight: 700;">${sec.title}</td>
          <td style="text-align: left;">${sec.desc}</td>
        </tr>
      `,
      )
      .join("");

    const printDate = new Date().toLocaleString();

    const guideHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Guide &amp; Insights</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { background: white; font-family: 'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 20px; }
            @media print {
              @page { margin: 10mm; size: A4; }
              body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
            .header { margin-bottom: 24px; text-align: center; }
            .header h1 { font-size: 24px; font-weight: 700; color: #0f172a; margin-bottom: 8px; text-align: center; }
            .header p { font-size: 12px; color: #64748b; }
            table { width: 100%; border-collapse: separate; border-spacing: 0 4px; margin-bottom: 24px; font-size: 11px; }
            th { background: #e8e8e8; padding: 10px 14px; text-align: left; font-weight: 700; color: #000000; font-size: 10px; text-transform: uppercase; letter-spacing: 0.05em; }
            td { padding: 10px 14px; color: #1e293b; background: #e8e8e8; text-align: left; font-size: 11px; }
            .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Guide &amp; Insights</h1>
            <p>Generated on ${printDate}</p>
          </div>

          <table>
            <thead>
              <tr>
                <th style="text-align: left;">Feature</th>
                <th style="text-align: left;">Description</th>
              </tr>
            </thead>
            <tbody>
              ${guideRowsHTML}
            </tbody>
          </table>

          <div class="footer">
            <p>iPause Ads — Guide &amp; Insights Report</p>
            <p>Generated ${printDate}</p>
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
    iframe.contentDocument.write(guideHTML);
    iframe.contentDocument.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => {
        iframe.remove();
      }, 1000);
    }, 500);
  };

  const handlePrintAccountProfile = () => {
    let profile = {};
    let notifications = {};
    try {
      profile = JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      profile = {};
    }
    try {
      notifications =
        JSON.parse(localStorage.getItem("notificationSettings")) || {};
    } catch {
      notifications = {};
    }

    const detailRows = [
      { label: "Full Name", value: profile.fullName || profile.name },
      { label: "Email Address", value: profile.email },
      { label: "Company", value: profile.company },
      { label: "Corp Phone", value: profile.corpPhone || profile.phone },
      { label: "Position", value: profile.position },
      { label: "Country", value: profile.country },
      { label: "State", value: profile.state },
    ]
      .map(
        (r) => `
        <tr>
          <td style="width: 35%; text-align: left; font-weight: 700;">${r.label}</td>
          <td style="text-align: left;">${r.value || "—"}</td>
        </tr>
      `,
      )
      .join("");

    const notifRows = [
      { key: "onceADay", label: "Once a day" },
      { key: "onceAWeek", label: "Once a week" },
      { key: "onceAMonth", label: "Once a month" },
      { key: "other", label: "Other" },
    ]
      .map((opt) => {
        const checked = !!notifications[opt.key];
        let extra = "";
        if (opt.key === "other" && checked && notifications.otherText) {
          extra = ` — ${notifications.otherText}`;
        }
        return `
          <tr>
            <td style="width: 35%; text-align: left; font-weight: 700;">${opt.label}${extra}</td>
            <td style="text-align: left;">${checked ? "&#10003; Enabled" : "Not selected"}</td>
          </tr>
        `;
      })
      .join("");

    const printDate = new Date().toLocaleString();

    const profileHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Account Profile</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { background: white; font-family: 'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 20px; }
            @media print {
              @page { margin: 10mm; size: A4; }
              body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
            .header { margin-bottom: 24px; text-align: center; }
            .header h1 { font-size: 24px; font-weight: 700; color: #0f172a; margin-bottom: 8px; text-align: center; }
            .header p { font-size: 12px; color: #64748b; }
            .section-title { font-size: 16px; font-weight: 700; color: #1e293b; margin-bottom: 12px; margin-top: 24px; }
            table { width: 100%; border-collapse: separate; border-spacing: 0 4px; margin-bottom: 24px; font-size: 11px; }
            th { background: #e8e8e8; padding: 10px 14px; text-align: left; font-weight: 700; color: #000000; font-size: 10px; text-transform: uppercase; letter-spacing: 0.05em; }
            td { padding: 10px 14px; color: #1e293b; background: #e8e8e8; text-align: left; font-size: 11px; }
            .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Account Profile</h1>
            <p>Generated on ${printDate}</p>
          </div>

          <div class="section-title">Account Details</div>
          <table>
            <thead>
              <tr>
                <th style="text-align: left;">Field</th>
                <th style="text-align: left;">Value</th>
              </tr>
            </thead>
            <tbody>
              ${detailRows}
            </tbody>
          </table>

          <div class="section-title">Conversion Notification</div>
          <table>
            <thead>
              <tr>
                <th style="text-align: left;">Frequency</th>
                <th style="text-align: left;">Status</th>
              </tr>
            </thead>
            <tbody>
              ${notifRows}
            </tbody>
          </table>

          <div class="footer">
            <p>iPause Ads — Account Profile Report</p>
            <p>Generated ${printDate}</p>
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
    iframe.contentDocument.write(profileHTML);
    iframe.contentDocument.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => {
        iframe.remove();
      }, 1000);
    }, 500);
  };

  const handlePrintLedgerAgenda = () => {
    const agendaDate = (selectedDate || new Date()).toLocaleDateString("en-US");
    const printDate = new Date().toLocaleString();

    const ledgerHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Performance Ledger Agenda</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { background: white; font-family: 'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 20px; }
            @media print {
              @page { margin: 10mm; size: A4; }
              body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
            .header { margin-bottom: 24px; text-align: center; border-bottom: 3px solid #112c4e; padding-bottom: 16px; }
            .header h1 { font-size: 24px; font-weight: 700; color: #112c4e; margin-bottom: 8px; text-align: center; }
            .header p { font-size: 12px; color: #64748b; }
            .agenda-box { border: 2px solid #000000; background: #ffffff; padding: 24px; font-size: 20px; font-weight: 700; color: #000000; text-align: center; max-width: 320px; margin: 32px auto; }
            .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Performance Ledger Agenda</h1>
            <p>Generated on ${printDate}</p>
          </div>

          <div class="agenda-box">${agendaDate}</div>

          <div class="footer">
            <p>iPause Ads — Performance Ledger Agenda</p>
            <p>Generated ${printDate}</p>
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
    iframe.contentDocument.write(ledgerHTML);
    iframe.contentDocument.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => {
        iframe.remove();
      }, 1000);
    }, 500);
  };

  const handlePrintMessages = async () => {
    const READ_KEY = "messageCenterReadIds";
    let readIds = new Set();
    try {
      const local = JSON.parse(localStorage.getItem(READ_KEY));
      if (Array.isArray(local)) readIds = new Set(local);
    } catch {
      readIds = new Set();
    }
    if (readIds.size === 0) {
      try {
        const session = JSON.parse(sessionStorage.getItem(READ_KEY));
        if (Array.isArray(session)) readIds = new Set(session);
      } catch {
        /* ignore */
      }
    }

    let notifications = [];
    try {
      const res = await api.get("/api/notifications", {
        params: { limit: 200, type: "message" },
      });
      notifications = Array.isArray(res.data?.notifications)
        ? res.data.notifications
        : [];
    } catch (err) {
      console.error("Failed to load notifications for print:", err);
    }

    const formatDate = (iso) => {
      if (!iso) return "";
      const d = new Date(iso);
      const pad = (n) => String(n).padStart(2, "0");
      return `${d.getMonth() + 1}/${pad(d.getDate())}/${d.getFullYear()}`;
    };

    const messagesData = notifications
      .map((n) => {
        const isRead = Boolean(n.read) || readIds.has(n._id);
        return {
          id: n._id,
          date: formatDate(n.timestamp),
          status: isRead ? "READ ON" : "NOT READ",
          title: n.title || "Notification",
          isRead,
          timestamp: n.timestamp,
        };
      })
      .sort((a, b) => {
        if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
        return new Date(b.timestamp) - new Date(a.timestamp);
      });

    const now = new Date();
    const dateLabel = `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`;
    const printDate = new Date().toLocaleString();

    const messagesRowsHTML =
      messagesData.length > 0
        ? messagesData
            .map(
              (msg) => `
          <tr>
            <td style="text-align: left;">${msg.date}</td>
            <td style="text-align: center;">${msg.status}</td>
            <td style="text-align: left;">${msg.title}</td>
          </tr>
        `,
            )
            .join("")
        : `
        <tr>
          <td colspan="3" style="text-align: center; color: #64748b;">No notifications</td>
        </tr>
      `;

    const messagesHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Message Center</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { background: white; font-family: 'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 20px; }
            @media print {
              @page { margin: 10mm; size: A4; }
              body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
            .header { margin-bottom: 24px; text-align: center; }
            .header h1 { font-size: 24px; font-weight: 700; color: #0f172a; margin-bottom: 8px; text-align: center; }
            .header p { font-size: 12px; color: #64748b; }
            .section-title { font-size: 14px; font-weight: 700; color: #000000; margin-bottom: 10px; margin-top: 24px; text-transform: uppercase; letter-spacing: 0.05em; }
            table { width: 100%; border-collapse: separate; border-spacing: 0 4px; margin-bottom: 20px; font-size: 11px; }
            th { background: #e8e8e8; padding: 8px 12px; text-align: left; font-weight: 700; color: #000000; font-size: 10px; text-transform: uppercase; letter-spacing: 0.05em; }
            td { padding: 8px 12px; color: #000000; background: #f1f5f9; text-align: left; font-size: 11px; }
            .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Message Center</h1>
            <p>Generated on ${printDate}</p>
          </div>

          <div class="section-title">Your Messages</div>
          <table>
            <thead>
              <tr>
                <th style="width: 20%; text-align: left;">Date</th>
                <th style="width: 20%; text-align: center;">Status</th>
                <th style="text-align: left;">Message</th>
              </tr>
            </thead>
            <tbody>
              ${messagesRowsHTML}
            </tbody>
          </table>

          <p style="font-size: 11px; color: #64748b;">As of ${dateLabel}</p>

          <div class="footer">
            <p>iPause Ads — Message Center Report</p>
            <p>Generated ${printDate}</p>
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
    iframe.contentDocument.write(messagesHTML);
    iframe.contentDocument.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => {
        iframe.remove();
      }, 1000);
    }, 500);
  };

  const handlePrintQueue = () => {
    const printDate = new Date().toLocaleString();
    const now = new Date();
    const dateLabel = `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`;

    const queueRowsHTML =
      queuedItems.length > 0
        ? queuedItems
            .map(
              (item) => `
          <tr>
            <td style="text-align: left;">${item.date || "N/A"}</td>
            <td style="text-align: left;">${item.qrCode || item.qrCodeId || "N/A"}</td>
            <td style="text-align: left;">${item.publisher || "N/A"}</td>
            <td style="text-align: center;"><span style="background: #dcfce7; color: #166534; padding: 4px 8px; border-radius: 4px; font-size: 11px;">Queued</span></td>
          </tr>
        `,
            )
            .join("")
        : `
        <tr>
          <td colspan="4" style="text-align: center; color: #64748b; padding: 40px;">Report is empty</td>
        </tr>
      `;

    const queueHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Report Builder</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { background: white; font-family: 'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 20px; }
            @media print {
              @page { margin: 10mm; size: A4; }
              body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
            .header { margin-bottom: 24px; text-align: center; }
            .header h1 { font-size: 24px; font-weight: 700; color: #0f172a; margin-bottom: 8px; }
            .header p { font-size: 12px; color: #64748b; }
            .section-title { font-size: 14px; font-weight: 700; color: #000000; margin-bottom: 10px; margin-top: 24px; text-transform: uppercase; letter-spacing: 0.05em; }
            table { width: 100%; border-collapse: separate; border-spacing: 0 4px; margin-bottom: 20px; font-size: 11px; }
            th { background: #e8e8e8; padding: 8px 12px; text-align: left; font-weight: 700; color: #000000; font-size: 10px; text-transform: uppercase; letter-spacing: 0.05em; }
            td { padding: 8px 12px; color: #000000; background: #f1f5f9; text-align: left; font-size: 11px; }
            .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Report Builder</h1>
            <p>${queuedItems.length} item${queuedItems.length !== 1 ? "s" : ""} in report &middot; Generated on ${printDate}</p>
          </div>

          <div class="section-title">Queued Reports</div>
          <table>
            <thead>
              <tr>
                <th style="text-align: left;">Date</th>
                <th style="text-align: left;">QR Code</th>
                <th style="text-align: left;">Publisher</th>
                <th style="text-align: center;">Status</th>
              </tr>
            </thead>
            <tbody>
              ${queueRowsHTML}
            </tbody>
          </table>

          <p style="font-size: 11px; color: #64748b;">As of ${dateLabel}</p>

          <div class="footer">
            <p>iPause Ads — Report Builder</p>
            <p>Generated ${printDate}</p>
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
    iframe.contentDocument.write(queueHTML);
    iframe.contentDocument.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => {
        iframe.remove();
      }, 1000);
    }, 500);
  };

  const handleExportAllSaved = () => {
    if (savedItems.length === 0) {
      alert("No saved items to export");
      return;
    }
    // Export logic here - for now just alert
    alert(`Exporting ${savedItems.length} saved items`);
  };

  const handlePrintAddFunds = () => {
    const af = loadAdFundsSelection();
    const snap = af.snapshot || {};

    const summaryRow = (label, sub, value) => `
      <tr>
        <td style="width: 30%; text-align: left; font-weight: 700;">
          ${label}
          ${sub ? `<div style="font-size: 9px; font-weight: normal; color: #64748b;">${sub}</div>` : ""}
        </td>
        <td style="text-align: left;">${value || "—"}</td>
      </tr>
    `;

    const completedTransfers = loadCompletedTransfers();
    const transfersRowsHTML =
      completedTransfers.length === 0
        ? `
        <tr>
          <td colspan="4" style="text-align: center; color: #64748b;">No data</td>
        </tr>
      `
        : completedTransfers
            .map(
              (t) => `
        <tr>
          <td style="text-align: left;">${t.date} ${t.time}</td>
          <td style="text-align: center;">${t.amount}</td>
          <td style="text-align: center;">${t.status}</td>
          <td style="text-align: center;">${t.ref}</td>
        </tr>
      `,
            )
            .join("");

    const addFundsHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Add Funds Report</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { background: white; font-family: 'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 20px; }
            @media print {
              @page { margin: 10mm; size: A4; }
              body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
            .header { margin-bottom: 24px; text-align: center; }
            .header h1 { font-size: 24px; font-weight: 700; color: #0f172a; margin-bottom: 8px; text-align: center; }
            .header p { font-size: 12px; color: #64748b; }
            .section-title { font-size: 16px; font-weight: 700; color: #1e293b; margin-bottom: 12px; margin-top: 24px; }
            table { width: 100%; border-collapse: separate; border-spacing: 0 4px; margin-bottom: 24px; font-size: 11px; }
            th { background: #e8e8e8; padding: 10px 14px; text-align: center; font-weight: 700; color: #000000; font-size: 10px; text-transform: uppercase; letter-spacing: 0.05em; }
            td { padding: 10px 14px; color: #1e293b; background: #e8e8e8; text-align: center; font-size: 11px; }
            .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Add Funds</h1>
            <p>Generated on ${new Date().toLocaleString()}</p>
          </div>

          <div class="section-title">Ad Funds Transfer</div>
          <table>
            <tbody>
              ${summaryRow("From", snap.fromLabel || "", (af.fromChecked || af.fromAccount) ? snap.fromText || af.fromAccount || "" : "")}
              ${summaryRow("To", snap.toLabel || "", (af.toChecked || af.toAccount) ? snap.toText || af.toAccount || "" : "")}
              ${summaryRow("Amount", "", (af.amountChecked || af.amountValue) ? snap.amountText || af.amountValue || "" : "")}
            </tbody>
          </table>

          <div class="section-title">Search Transfers</div>
          <table>
            <thead>
              <tr>
                <th style="width: 28%; text-align: left;">Date &amp; Time</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Reference</th>
              </tr>
            </thead>
            <tbody>
              ${transfersRowsHTML}
            </tbody>
          </table>

          <div class="footer">
            <p>iPause Ads — Add Funds Report</p>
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
    iframe.contentDocument.write(addFundsHTML);
    iframe.contentDocument.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => {
        iframe.remove();
      }, 1000);
    }, 500);
  };


  const closeSidebarOnNavigation = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div
      className={`layout-container ${!isSidebarOpen ? "sidebar-collapsed" : ""}${isExecutiveSummary ? " executive-summary-layout" : ""}`}
    >
      <Sidebar isOpen={isSidebarOpen} onNavClick={closeSidebarOnNavigation} />
      {isSidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={closeSidebarOnNavigation}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: isMobile ? "rgba(0, 0, 0, 0.5)" : "transparent",
            zIndex: 999,
            top: isExecutiveSummary ? "0" : "142px",
            pointerEvents: "auto",
          }}
        />
      )}
      <div className="main-content">
        {!isExecutiveSummary && (
        <TopBar
          onToggleSidebar={toggleSidebar}
          user={user}
          onQueueClick={() => {
            setShowQueueModal(true);
            // If on spotlight page but no specific metric selected, show overview
            if (activeTab === "spotlight" && !selectedMetric) {
              setSpotlightMetricInModal(null);
            }
            // If viewing a specific metric detail, show that metric's detailed table
            else if (selectedMetric && activeTab === "spotlight") {
              setSpotlightMetricInModal(selectedMetric);
            }
          }}
          isSidebarOpen={isSidebarOpen}
          activeTab={activeTab}
          onBack={onBackCallback}
          selectedMetric={selectedMetric}
          currentTime={currentTime}
          selectedDate={selectedDate}
          onDateChange={(d) => setSelectedDate(d)}
        />
        )}
        <main className="page-container" ref={pageContainerRef}>
          {children}
        </main>
        {!isExecutiveSummary && <div className="status-bar"></div>}

        {showQueueModal && (
          <div
            className="modal-overlay"
            onClick={() => setShowQueueModal(false)}
          >
            <div
              className="modal-large"
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth:
                  currentView === "SETTLEMENT_DETAIL"
                    ? "min(1350px, 96vw)"
                    : activeTab === "wallet"
                      ? "min(1250px, 96vw)"
                      : activeTab === "addfunds"
                        ? "min(1250px, 96vw)"
                        : activeTab === "reviewtransfer"
                          ? "min(1250px, 96vw)"
                          : activeTab === "accountprofile"
                            ? "min(1250px, 96vw)"
                            : activeTab === "conversions"
                          ? "min(1250px, 96vw)"
                          : activeTab === "messages"
                            ? "min(1250px, 96vw)"
                            : "1000px",
                display: "flex",
                height: "auto",
                maxHeight: "70vh",
              }}
            >
              {/* Main Content */}
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    minHeight: 0,
                  }}
                >
                <header className="modal-header-simple">
                  <div style={{ width: "100%" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        marginBottom: "8px",
                        position: "relative",
                      }}
                    >
                      <h2
                        style={{
                          margin: 0,
                          fontSize: "20px",
                          fontWeight: "700",
                          color: "#0f172a",
                          textAlign: "center",
                        }}
                      >
                        {activeTab === "pause"
                          ? "Pause Opportunities"
                          : activeTab === "spotlight"
                            ? spotlightMetricInModal === "a2ar"
                              ? "Attention-to-Action Rate (A2AR)"
                              : spotlightMetricInModal === "arv"
                                ? "Attention Response Velocity (ARV)"
                                : spotlightMetricInModal === "aci"
                                  ? "Attention Composite Index (ACI)"
                                  : "Attention Assurance"
                            : activeTab === "wallet"
                              ? "Wallet Reconciliation"
                              : activeTab === "addfunds"
                                ? "Add Funds"
                                : activeTab === "reviewtransfer"
                                  ? "Review & Authorize Transfer"
                                  : activeTab === "guide"
                                    ? "Guide & Insights"
                                    : activeTab === "accountprofile"
                                      ? "Account Profile"
                                      : activeTab === "messages"
                                        ? "Message Center"
                                        : activeTab === "systemhealth"
                                          ? "System Health Analysis"
                                        : activeTab === "queue"
                                          ? "Report Builder"
                                          : activeTab === "conversions"
                                ? "Verified QR Conversions"
                                : currentView === "SETTLEMENT_DETAIL"
                                  ? "Executive Summary"
                                  : isLedgerAgenda
                                    ? "Performance Ledger Agenda"
                                    : "Conversion Logs"}
                      </h2>
                      {currentView === "SETTLEMENT_DETAIL" && (
                        <button
                          className="close-btn"
                          title="Print Executive Summary"
                          onClick={handlePrintExecSummary}
                          style={{ position: "absolute", right: "48px" }}
                        >
                          <Printer size={20} />
                        </button>
                      )}
                      {activeTab === "conversions" && currentView !== "SETTLEMENT_DETAIL" && (
                        <button
                          className="close-btn"
                          title="Print Verified QR Conversions"
                          onClick={handlePrint}
                          style={{ position: "absolute", right: "48px" }}
                        >
                          <Printer size={20} />
                        </button>
                      )}
                      <button
                        className="close-btn"
                        onClick={() => setShowQueueModal(false)}
                        style={{ position: "absolute", right: "0" }}
                      >
                        ✕
                      </button>
                    </div>
                    <div style={{ marginBottom: "4px", textAlign: "center" }}>
                      {activeTab === "pause" ? (
                        null
                      ) : activeTab === "spotlight" ? (
                        <span style={{ fontSize: "13px", color: "#000000", fontWeight: "normal" }}>
                          Aggregate From [{todayScansCount}] Verified Conversions
                        </span>
                      ) : activeTab === "wallet" ? (
                        <span
                          style={{ fontSize: "13px", color: "#64748b" }}
                        ></span>
                      ) : activeTab === "addfunds" ? (
                        null
                      ) : activeTab === "reviewtransfer" ? (
                        null
                      ) : activeTab === "guide" ? (
                        null
                      ) : activeTab === "accountprofile" ? (
                        null
                      ) : activeTab === "messages" ? (
                        null
                      ) : activeTab === "systemhealth" ? (
                        null
                      ) : activeTab === "queue" ? (
                        <span style={{ fontSize: "13px", color: "#64748b" }}>
                          {queuedItems.length} item{queuedItems.length !== 1 ? "s" : ""} in report
                        </span>
                      ) : activeTab === "conversions" ? (
                        <span
                          style={{ fontSize: "13px", color: "#64748b" }}
                        >
                          Aggregate From [{todayScansCount}] Verified Conversions
                        </span>
                      ) : isLedgerAgenda ? (
                        null
                      ) : currentView === "SETTLEMENT_DETAIL" ? (
                        null
                      ) : (
                        <span style={{ fontSize: "13px", color: "#64748b" }}>
                          Details for{" "}
                          {queuedItems.length > 0
                            ? new Date(
                              queuedItems[0]?.timestamp,
                            ).toLocaleString()
                            : "N/A"}
                        </span>
                      )}
                    </div>
                  </div>
                </header>
                <div
                  className="modal-body"
                  style={{
                    flex: 1,
                    overflowY: "auto",
                    position: "relative",
                    overscrollBehavior: "contain",
                  }}
                >
                  <div style={{ padding: "12px" }}>
                    {/* PAUSE OPPORTUNITIES CONTENT */}
                    {activeTab === "pause" ? (
                      <div>
                        <table
                          style={{
                            width: "100%",
                            borderCollapse: "separate",
                            borderSpacing: "0 10px",
                            fontSize: "12px",
                            fontFamily:
                              "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            tableLayout: "auto",
                          }}
                        >
                          <thead>
                            <tr style={{ backgroundColor: "#e8e8e8" }}>
                              <th
                                style={{
                                  padding: "14px 16px",
                                  textAlign: "left",
                                  fontWeight: "bold",
                                  color: "#1e293b",
                                  fontSize: "12px",
                                  textTransform: "uppercase",
                                }}
                              >
                                Publisher
                              </th>
                              <th
                                style={{
                                  padding: "14px 16px",
                                  textAlign: "left",
                                  fontWeight: "bold",
                                  color: "#1e293b",
                                  fontSize: "12px",
                                  textTransform: "uppercase",
                                }}
                              >
                                Program
                              </th>
                              <th
                                style={{
                                  padding: "14px 16px",
                                  textAlign: "center",
                                  fontWeight: "bold",
                                  color: "#1e293b",
                                  fontSize: "12px",
                                  textTransform: "uppercase",
                                }}
                              >
                                Pause Events
                              </th>
                              <th
                                style={{
                                  padding: "14px 16px",
                                  textAlign: "center",
                                  fontWeight: "bold",
                                  color: "#1e293b",
                                  fontSize: "12px",
                                  textTransform: "uppercase",
                                }}
                              >
                                Avg Pause Duration
                              </th>
                              <th
                                style={{
                                  padding: "14px 16px",
                                  textAlign: "center",
                                  fontWeight: "bold",
                                  color: "#1e293b",
                                  fontSize: "12px",
                                  textTransform: "uppercase",
                                }}
                              >
                                QR Conversion Rate
                              </th>
                              <th
                                style={{
                                  padding: "14px 16px",
                                  textAlign: "center",
                                  fontWeight: "bold",
                                  color: "#1e293b",
                                  fontSize: "12px",
                                  textTransform: "uppercase",
                                }}
                              >
                                Verified Conversions
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr style={{ backgroundColor: "#e8e8e8" }}>
                              <td
                                style={{
                                  padding: "6px 16px",
                                  color: "#1e293b",
                                  fontWeight: "normal",
                                  backgroundColor: "#e8e8e8",
                                  textAlign: "left",
                                }}
                              >
                                Tubi/Roku
                              </td>
                              <td
                                style={{
                                  padding: "6px 16px",
                                  color: "#1e293b",
                                  backgroundColor: "#e8e8e8",
                                  textAlign: "left",
                                }}
                              >
                                Program 1
                              </td>
                              <td
                                style={{
                                  padding: "6px 16px",
                                  color: "#1e293b",
                                  backgroundColor: "#e8e8e8",
                                  textAlign: "center",
                                }}
                              >
                                Total Pause Events
                              </td>
                              <td
                                style={{
                                  padding: "6px 16px",
                                  color: "#1e293b",
                                  backgroundColor: "#e8e8e8",
                                  textAlign: "center",
                                }}
                              >
                                Avg Pause Program Duration
                              </td>
                              <td
                                style={{
                                  padding: "6px 16px",
                                  color: "#1e293b",
                                  backgroundColor: "#e8e8e8",
                                  textAlign: "center",
                                }}
                              >
                                Avg QR % Conversion Rate
                              </td>
                              <td
                                style={{
                                  padding: "6px 16px",
                                  color: "#1e293b",
                                  backgroundColor: "#e8e8e8",
                                  textAlign: "center",
                                }}
                              >
                                Total Verified Conversions
                              </td>
                            </tr>
                            <tr style={{ backgroundColor: "#e8e8e8" }}>
                              <td
                                style={{
                                  padding: "6px 16px",
                                  color: "#1e293b",
                                  fontWeight: "normal",
                                  backgroundColor: "#e8e8e8",
                                  textAlign: "left",
                                }}
                              >
                                Tubi/Roku
                              </td>
                              <td
                                style={{
                                  padding: "6px 16px",
                                  color: "#1e293b",
                                  backgroundColor: "#e8e8e8",
                                  textAlign: "left",
                                }}
                              >
                                Program 1
                              </td>
                              <td
                                style={{
                                  padding: "6px 16px",
                                  color: "#1e293b",
                                  backgroundColor: "#e8e8e8",
                                  textAlign: "center",
                                }}
                              >
                                Total Pause Events
                              </td>
                              <td
                                style={{
                                  padding: "6px 16px",
                                  color: "#1e293b",
                                  backgroundColor: "#e8e8e8",
                                  textAlign: "center",
                                }}
                              >
                                Avg Pause Program Duration
                              </td>
                              <td
                                style={{
                                  padding: "6px 16px",
                                  color: "#1e293b",
                                  backgroundColor: "#e8e8e8",
                                  textAlign: "center",
                                }}
                              >
                                Avg QR % Conversion Rate
                              </td>
                              <td
                                style={{
                                  padding: "6px 16px",
                                  color: "#1e293b",
                                  backgroundColor: "#e8e8e8",
                                  textAlign: "center",
                                }}
                              >
                                Total Verified Conversions
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    ) : activeTab === "spotlight" ? (
                      /* ATTENTION SPOTLIGHT CONTENT */
                      <div>
                        {spotlightMetricInModal ? (
                          // Show detailed metric table for the selected metric
                          <div>
                            {spotlightMetricInModal === "a2ar" && (
                              <>
                                <table
                                  style={{
                                    width: "100%",
                                    borderCollapse: "separate",
                                    borderSpacing: "0 8px",
                                    fontSize: "12px",
                                    fontFamily:
                                      "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  }}
                                >
                                  <thead>
                                    <tr style={{ backgroundColor: "#e8e8e8" }}>
                                      <th
                                        style={{
                                          padding: "6px 12px",
                                          textAlign: "left",
                                          fontWeight: "bold",
                                          color: "#000000",
                                          fontSize: "10px",
                                          textTransform: "uppercase",
                                          letterSpacing: "0.05em",
                                        }}
                                      >
                                        Range
                                      </th>
                                      <th
                                        style={{
                                          padding: "6px 12px",
                                          textAlign: "left",
                                          fontWeight: "bold",
                                          color: "#000000",
                                          fontSize: "10px",
                                          textTransform: "uppercase",
                                          letterSpacing: "0.05em",
                                        }}
                                      >
                                        Performance
                                      </th>
                                      <th
                                        style={{
                                          padding: "6px 12px",
                                          textAlign: "left",
                                          fontWeight: "bold",
                                          color: "#000000",
                                          fontSize: "10px",
                                          textTransform: "uppercase",
                                          letterSpacing: "0.05em",
                                        }}
                                      >
                                        Interpretation
                                      </th>
                                      <th
                                        style={{
                                          padding: "6px 12px",
                                          textAlign: "left",
                                          fontWeight: "bold",
                                          color: "#000000",
                                          fontSize: "10px",
                                          textTransform: "uppercase",
                                          letterSpacing: "0.05em",
                                        }}
                                      >
                                        Your Result
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {[
                                      {
                                        range: "2.51 - 3.50%",
                                        performance: "Exceptional",
                                        interpretation:
                                          "Top Tier Performance with viewer engagement",
                                        result: "5.34%",
                                      },
                                      {
                                        range: "1.51 - 2.50%",
                                        performance: "Above Benchmark",
                                        interpretation:
                                          "Strong, above norm viewer engagement",
                                        result: "",
                                      },
                                      {
                                        range: "0.76 - 1.50%",
                                        performance: "At Benchmark",
                                        interpretation:
                                          "Expected Performance of viewer engagement",
                                        result: "",
                                      },
                                      {
                                        range: "0.25 - 0.75%",
                                        performance: "Below Benchmark",
                                        interpretation:
                                          "Limited Engagement, hesitation before action",
                                        result: "",
                                      },
                                      {
                                        range: "0.01 - 0.24%",
                                        performance: "Weak",
                                        interpretation: "Needs optimization",
                                        result: "",
                                      },
                                    ].map((row, idx) => (
                                      <tr
                                        key={idx}
                                        style={{ backgroundColor: "#ffffff" }}
                                      >
                                        <td
                                          style={{
                                            padding: "6px 12px",
                                            color: "#1e293b",
                                            fontWeight: "500",
                                            fontFamily:
                                              "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                            backgroundColor: "#e8e8e8",
                                            fontSize: "11px",
                                          }}
                                        >
                                          {row.range}
                                        </td>
                                        <td
                                          style={{
                                            padding: "6px 12px",
                                            color: "#1e293b",
                                            fontFamily:
                                              "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                            backgroundColor: "#e8e8e8",
                                            fontSize: "11px",
                                          }}
                                        >
                                          {row.performance}
                                        </td>
                                        <td
                                          style={{
                                            padding: "6px 12px",
                                            color: "#1e293b",
                                            fontFamily:
                                              "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                            backgroundColor: "#e8e8e8",
                                            fontSize: "11px",
                                          }}
                                        >
                                          {row.interpretation}
                                        </td>
                                        <td
                                          style={{
                                            padding: "6px 12px",
                                            color: "#1e293b",
                                            fontFamily:
                                              "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                            backgroundColor: "#e8e8e8",
                                            fontSize: "11px",
                                          }}
                                        >
                                          {row.result}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                                <div
                                  style={{
                                    backgroundColor: "#f9fafb",
                                    padding: "12px 12px",
                                    border: "1px solid #e5e7eb",
                                    borderTop: "none",
                                    marginBottom: "0",
                                  }}
                                >
                                  <h3
                                    style={{
                                      margin: "0 0 4px 0",
                                      fontSize: "12px",
                                      fontWeight: "700",
                                      color: "#1f2937",
                                    }}
                                  >
                                    Attention-to-Action Rate (A2AR)
                                  </h3>
                                  <p
                                    style={{
                                      margin: "0",
                                      fontSize: "11px",
                                      color: "#6b7280",
                                    }}
                                  >
                                    Measures the percentage of a QR
                                    opportunities a viewer converts following
                                    exposure to the QR code.
                                  </p>
                                </div>
                              </>
                            )}
                            {spotlightMetricInModal === "arv" && (
                              <>
                                <table
                                  style={{
                                    width: "100%",
                                    borderCollapse: "separate",
                                    borderSpacing: "0 8px",
                                    fontSize: "12px",
                                    fontFamily:
                                      "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  }}
                                >
                                  <thead>
                                    <tr style={{ backgroundColor: "#e8e8e8" }}>
                                      <th
                                        style={{
                                          padding: "6px 12px",
                                          textAlign: "left",
                                          fontWeight: "bold",
                                          color: "#000000",
                                          fontSize: "10px",
                                          textTransform: "uppercase",
                                          letterSpacing: "0.05em",
                                        }}
                                      >
                                        Range
                                      </th>
                                      <th
                                        style={{
                                          padding: "6px 12px",
                                          textAlign: "left",
                                          fontWeight: "bold",
                                          color: "#000000",
                                          fontSize: "10px",
                                          textTransform: "uppercase",
                                          letterSpacing: "0.05em",
                                        }}
                                      >
                                        Performance
                                      </th>
                                      <th
                                        style={{
                                          padding: "6px 12px",
                                          textAlign: "left",
                                          fontWeight: "bold",
                                          color: "#000000",
                                          fontSize: "10px",
                                          textTransform: "uppercase",
                                          letterSpacing: "0.05em",
                                        }}
                                      >
                                        Interpretation
                                      </th>
                                      <th
                                        style={{
                                          padding: "6px 12px",
                                          textAlign: "left",
                                          fontWeight: "bold",
                                          color: "#000000",
                                          fontSize: "10px",
                                          textTransform: "uppercase",
                                          letterSpacing: "0.05em",
                                        }}
                                      >
                                        Your Result
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {[
                                      {
                                        range: "1-4.9 sec",
                                        performance: "Exceptional",
                                        interpretation:
                                          "Immediate Reaction – very strong attention & curiosity",
                                        result: "",
                                      },
                                      {
                                        range: "5-7.4 sec",
                                        performance: "Fast",
                                        interpretation:
                                          "Highly Engaged Viewer – strong intent",
                                        result: "6.2 sec",
                                      },
                                      {
                                        range: "7.5-12.0 sec",
                                        performance: "At Benchmark",
                                        interpretation:
                                          "Average Response Velocity, needed moment to act",
                                        result: "",
                                      },
                                      {
                                        range: "12.1-16.0 sec",
                                        performance: "Delayed",
                                        interpretation:
                                          "Slight hesitation before action",
                                        result: "",
                                      },
                                      {
                                        range: "16.1-20.0 sec",
                                        performance: "Slow",
                                        interpretation:
                                          "Last Second Engagement – as interest was fading",
                                        result: "",
                                      },
                                    ].map((row, idx) => (
                                      <tr
                                        key={idx}
                                        style={{ backgroundColor: "#ffffff" }}
                                      >
                                        <td
                                          style={{
                                            padding: "6px 12px",
                                            color: "#1e293b",
                                            fontWeight: "500",
                                            fontFamily:
                                              "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                            backgroundColor: "#e8e8e8",
                                            fontSize: "11px",
                                          }}
                                        >
                                          {row.range}
                                        </td>
                                        <td
                                          style={{
                                            padding: "6px 12px",
                                            color: "#1e293b",
                                            fontFamily:
                                              "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                            backgroundColor: "#e8e8e8",
                                            fontSize: "11px",
                                          }}
                                        >
                                          {row.performance}
                                        </td>
                                        <td
                                          style={{
                                            padding: "6px 12px",
                                            color: "#1e293b",
                                            fontFamily:
                                              "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                            backgroundColor: "#e8e8e8",
                                            fontSize: "11px",
                                          }}
                                        >
                                          {row.interpretation}
                                        </td>
                                        <td
                                          style={{
                                            padding: "6px 12px",
                                            color: "#1e293b",
                                            fontFamily:
                                              "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                            backgroundColor: "#e8e8e8",
                                            fontSize: "11px",
                                          }}
                                        >
                                          {row.result}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                                <div
                                  style={{
                                    backgroundColor: "#f9fafb",
                                    padding: "12px 12px",
                                    border: "1px solid #e5e7eb",
                                    borderTop: "none",
                                    marginBottom: "0",
                                  }}
                                >
                                  <h3
                                    style={{
                                      margin: "0 0 4px 0",
                                      fontSize: "12px",
                                      fontWeight: "700",
                                      color: "#1f2937",
                                    }}
                                  >
                                    Attention Response Velocity (ARV)
                                  </h3>
                                  <p
                                    style={{
                                      margin: "0",
                                      fontSize: "11px",
                                      color: "#6b7280",
                                    }}
                                  >
                                    Measures the immediacy of viewer response
                                    speed at which attention becomes action
                                  </p>
                                </div>
                              </>
                            )}
                            {spotlightMetricInModal === "aci" && (
                              <>
                                <table
                                  style={{
                                    width: "100%",
                                    borderCollapse: "separate",
                                    borderSpacing: "0 8px",
                                    fontSize: "12px",
                                    fontFamily:
                                      "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  }}
                                >
                                  <thead>
                                    <tr style={{ backgroundColor: "#e8e8e8" }}>
                                      <th
                                        style={{
                                          padding: "6px 12px",
                                          textAlign: "left",
                                          fontWeight: "bold",
                                          color: "#000000",
                                          fontSize: "10px",
                                          textTransform: "uppercase",
                                          letterSpacing: "0.05em",
                                        }}
                                      >
                                        Range
                                      </th>
                                      <th
                                        style={{
                                          padding: "6px 12px",
                                          textAlign: "left",
                                          fontWeight: "bold",
                                          color: "#000000",
                                          fontSize: "10px",
                                          textTransform: "uppercase",
                                          letterSpacing: "0.05em",
                                        }}
                                      >
                                        Performance
                                      </th>
                                      <th
                                        style={{
                                          padding: "6px 12px",
                                          textAlign: "left",
                                          fontWeight: "bold",
                                          color: "#000000",
                                          fontSize: "10px",
                                          textTransform: "uppercase",
                                          letterSpacing: "0.05em",
                                        }}
                                      >
                                        Interpretation
                                      </th>
                                      <th
                                        style={{
                                          padding: "6px 12px",
                                          textAlign: "left",
                                          fontWeight: "bold",
                                          color: "#000000",
                                          fontSize: "10px",
                                          textTransform: "uppercase",
                                          letterSpacing: "0.05em",
                                        }}
                                      >
                                        Your Result
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {[
                                      {
                                        range: "9-10",
                                        performance: "Exceptional",
                                        interpretation:
                                          "Top Tier – composite attention assessment",
                                        result: "",
                                      },
                                      {
                                        range: "7-8",
                                        performance: "Above Benchmark",
                                        interpretation:
                                          "Strong – composite attention assessment",
                                        result: "4.5",
                                      },
                                      {
                                        range: "5-6",
                                        performance: "At Benchmark",
                                        interpretation:
                                          "Expected – composite attention assessment",
                                        result: "",
                                      },
                                      {
                                        range: "3-4",
                                        performance: "Below Benchmark",
                                        interpretation:
                                          "Slightly Below – composite attention assessment",
                                        result: "",
                                      },
                                      {
                                        range: "1-2",
                                        performance: "Low Performance",
                                        interpretation:
                                          "Needs Optimization – to ensure quality of attention",
                                        result: "",
                                      },
                                    ].map((row, idx) => (
                                      <tr
                                        key={idx}
                                        style={{ backgroundColor: "#ffffff" }}
                                      >
                                        <td
                                          style={{
                                            padding: "6px 12px",
                                            color: "#1e293b",
                                            fontWeight: "500",
                                            fontFamily:
                                              "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                            backgroundColor: "#e8e8e8",
                                            fontSize: "11px",
                                          }}
                                        >
                                          {row.range}
                                        </td>
                                        <td
                                          style={{
                                            padding: "6px 12px",
                                            color: "#1e293b",
                                            fontFamily:
                                              "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                            backgroundColor: "#e8e8e8",
                                            fontSize: "11px",
                                          }}
                                        >
                                          {row.performance}
                                        </td>
                                        <td
                                          style={{
                                            padding: "6px 12px",
                                            color: "#1e293b",
                                            fontFamily:
                                              "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                            backgroundColor: "#e8e8e8",
                                            fontSize: "11px",
                                          }}
                                        >
                                          {row.interpretation}
                                        </td>
                                        <td
                                          style={{
                                            padding: "6px 12px",
                                            color: "#1e293b",
                                            fontFamily:
                                              "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                            backgroundColor: "#e8e8e8",
                                            fontSize: "11px",
                                          }}
                                        >
                                          {row.result}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                                <div
                                  style={{
                                    backgroundColor: "#f9fafb",
                                    padding: "12px 12px",
                                    border: "1px solid #e5e7eb",
                                    borderTop: "none",
                                    marginBottom: "0",
                                  }}
                                >
                                  <h3
                                    style={{
                                      margin: "0 0 4px 0",
                                      fontSize: "12px",
                                      fontWeight: "700",
                                      color: "#1f2937",
                                    }}
                                  >
                                    Attention Composite Index (ACI)
                                  </h3>
                                  <p
                                    style={{
                                      margin: "0",
                                      fontSize: "11px",
                                      color: "#6b7280",
                                    }}
                                  >
                                    Combines the results from both the A2AR and
                                    ARV that provides a composite assessment of
                                    the quality of the attention.
                                  </p>
                                </div>
                              </>
                            )}
                          </div>
                        ) : (
                          // Show overview table
                          <div>
                            {/* Metrics Table */}
                            <table
                              style={{
                                width: "100%",
                                borderCollapse: "separate",
                                borderSpacing: "0 8px",
                                fontSize: "14px",
                                fontFamily:
                                  "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                              }}
                            >
                              <thead>
                                <tr style={{ backgroundColor: "#e8e8e8" }}>
                                  <th
                                    style={{
                                      padding: "8px 16px",
                                      textAlign: "left",
                                      fontWeight: "bold",
                                      color: "#000000",
                                      fontSize: "12px",
                                      textTransform: "uppercase",
                                      letterSpacing: "0.05em",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                    }}
                                  >
                                    Metric
                                  </th>
                                  <th
                                    style={{
                                      padding: "8px 16px",
                                      textAlign: "left",
                                      fontWeight: "bold",
                                      color: "#000000",
                                      fontSize: "12px",
                                      textTransform: "uppercase",
                                      letterSpacing: "0.05em",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                    }}
                                  >
                                    Description of Metric
                                  </th>

                                  <th
                                    style={{
                                      padding: "8px 16px",
                                      textAlign: "left",
                                      fontWeight: "bold",
                                      color: "#000000",
                                      fontSize: "12px",
                                      textTransform: "uppercase",
                                      letterSpacing: "0.05em",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                    }}
                                  >
                                    Performance Results
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr style={{ backgroundColor: "#ffffff" }}>
                                  <td
                                    style={{
                                      padding: "8px 16px",
                                      color: "#1e293b",
                                      fontWeight: "500",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                    }}
                                  >
                                    A2AR
                                  </td>
                                  <td
                                    style={{
                                      padding: "8px 16px",
                                      color: "#1e293b",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                    }}
                                  >
                                    Attention to Action Rate
                                  </td>

                                  <td
                                    style={{
                                      padding: "8px 16px",
                                      textAlign: "left",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                    }}
                                  >
                                    <span
                                      style={{
                                        display: "inline-block",
                                        padding: "0",
                                        background: "transparent",
                                        color: "#1f2937",
                                        fontWeight: "600",
                                        fontSize: "12px",
                                        borderRadius: "0",
                                      }}
                                    >
                                      Exceptional
                                    </span>
                                  </td>
                                </tr>
                                <tr style={{ backgroundColor: "#ffffff" }}>
                                  <td
                                    style={{
                                      padding: "8px 16px",
                                      color: "#1e293b",
                                      fontWeight: "500",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                    }}
                                  >
                                    ARV
                                  </td>
                                  <td
                                    style={{
                                      padding: "8px 16px",
                                      color: "#1e293b",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                    }}
                                  >
                                    Attention Response Velocity
                                  </td>

                                  <td
                                    style={{
                                      padding: "8px 16px",
                                      textAlign: "left",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                    }}
                                  >
                                    <span
                                      style={{
                                        display: "inline-block",
                                        padding: "0",
                                        background: "transparent",
                                        color: "#1f2937",
                                        fontWeight: "600",
                                        fontSize: "12px",
                                        borderRadius: "0",
                                      }}
                                    >
                                      Fast
                                    </span>
                                  </td>
                                </tr>
                                <tr style={{ backgroundColor: "#ffffff" }}>
                                  <td
                                    style={{
                                      padding: "8px 16px",
                                      color: "#1e293b",
                                      fontWeight: "500",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                    }}
                                  >
                                    ACI
                                  </td>
                                  <td
                                    style={{
                                      padding: "8px 16px",
                                      color: "#1e293b",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                    }}
                                  >
                                    Attention Composite Index
                                  </td>

                                  <td
                                    style={{
                                      padding: "8px 16px",
                                      textAlign: "left",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                    }}
                                  >
                                    <span
                                      style={{
                                        display: "inline-block",
                                        padding: "0",
                                        background: "transparent",
                                        color: "#1f2937",
                                        fontWeight: "600",
                                        fontSize: "12px",
                                        borderRadius: "0",
                                      }}
                                    >
                                      Above Benchmark
                                    </span>
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                            <div
                              style={{
                                backgroundColor: "#f9fafb",
                                padding: "16px 14px",
                                border: "1px solid #e5e7eb",
                                borderTop: "none",
                                marginBottom: "0",
                              }}
                            >
                              <h3
                                style={{
                                  margin: "0 0 6px 0",
                                  fontSize: "14px",
                                  fontWeight: "700",
                                  color: "#1f2937",
                                }}
                              >
                                Attention Assurance
                              </h3>
                              <p
                                style={{
                                  margin: "0",
                                  fontSize: "12px",
                                  color: "#6b7280",
                                }}
                              >
                                Provides three metrics on attention performance
                                in relation to QR code conversions
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : activeTab === "wallet" ? (
                      /* WALLET CONTENT — mirrors the Wallet Activity page */
                      walletReportData ? (
                        <WalletReconciliationContent
                          walletAccessVerified={
                            walletReportData.walletAccessVerified
                          }
                          transferLocked={walletReportData.transferLocked}
                          inModal={true}
                          beginningBalance={walletReportData.beginningBalance}
                          todayActivity={walletReportData.todayActivity}
                          endBalance={walletReportData.endBalance}
                          tubiStats={walletReportData.tubiStats}
                          editableRates={walletReportData.editableRates}
                          editableCpcv={walletReportData.editableCpcv}
                        />
                      ) : (
                        <div
                          style={{
                            textAlign: "center",
                            padding: "40px 20px",
                            color: "#64748b",
                          }}
                        >
                          No wallet data available
                        </div>
                      )
                    ) : activeTab === "addfunds" ? (
                      /* ADD FUNDS CONTENT — mirrors the Add Funds page form */
                      (() => {
                        const af = loadAdFundsSelection();
                        const snap = af.snapshot || {};
                        const addFundsTransfers = loadCompletedTransfers();
                        const fields = [
                          {
                            key: "from",
                            label: "From",
                            sub: snap.fromLabel || "",
                            checked: !!af.fromChecked || !!af.fromAccount,
                            value: snap.fromText || af.fromAccount || "",
                          },
                          {
                            key: "to",
                            label: "To",
                            sub: snap.toLabel || "",
                            checked: !!af.toChecked || !!af.toAccount,
                            value: snap.toText || af.toAccount || "",
                          },
                          {
                            key: "amount",
                            label: "Amount",
                            sub: "",
                            checked: !!af.amountChecked || !!af.amountValue,
                            value: snap.amountText || af.amountValue || "",
                          },
                        ];
                        return (
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "1fr 1fr",
                              gap: "20px",
                              alignItems: "start",
                            }}
                          >
                            {/* LEFT: Ad Funds form card */}
                            <div
                              style={{
                                border: "1px solid #e2e8f0",
                                borderRadius: "8px",
                                padding: "24px",
                                background: "#ffffff",
                              }}
                            >
                              {/* Section Header */}
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "flex-start",
                                  gap: "12px",
                                  marginBottom: "20px",
                                }}
                              >
                                <img
                                  src={
                                    af.addFundsChecked
                                      ? "/checkmark1.png"
                                      : "/checkmark.png"
                                  }
                                  alt="Checkmark"
                                  style={{
                                    width: "20px",
                                    height: "20px",
                                    marginTop: "2px",
                                  }}
                                />
                                <div>
                                  <div
                                    style={{
                                      fontSize: "18px",
                                      fontWeight: "700",
                                      color: "#0f172a",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                    }}
                                  >
                                    Ad Funds
                                  </div>
                                  {af.addFundsChecked && (
                                    <div
                                      style={{
                                        fontSize: "12px",
                                        color: "#64748b",
                                        fontFamily:
                                          "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      }}
                                    >
                                      Transfer funds from your corporate
                                      account to your iPause Brand Wallet.
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* From / To / Amount fields */}
                              {fields.map((f) => (
                                <div
                                  key={f.key}
                                  style={{ marginBottom: "18px" }}
                                >
                                  <div
                                    style={{
                                      display: "flex",
                                      justifyContent: "space-between",
                                      alignItems: "baseline",
                                      marginBottom: "6px",
                                    }}
                                  >
                                    <span
                                      style={{
                                        fontSize: "12px",
                                        fontWeight: "700",
                                        color: "#1f2937",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.05em",
                                        fontFamily:
                                          "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      }}
                                    >
                                      {f.label}
                                    </span>
                                    {f.sub && (
                                      <span
                                        style={{
                                          fontSize: "11px",
                                          color: "#64748b",
                                          fontFamily:
                                            "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                        }}
                                      >
                                        {f.sub}
                                      </span>
                                    )}
                                  </div>
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: "10px",
                                    }}
                                  >
                                    <img
                                      src={
                                        f.checked
                                          ? "/checkmark1.png"
                                          : "/checkmark.png"
                                      }
                                      alt="Checkmark"
                                      style={{
                                        width: "18px",
                                        height: "18px",
                                      }}
                                    />
                                    <div
                                      style={{
                                        flex: 1,
                                        border: "1px solid #d1d5db",
                                        borderRadius: "6px",
                                        padding: "10px 14px",
                                        backgroundColor: "#ffffff",
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                      }}
                                    >
                                      <span
                                        style={{
                                          fontSize: "13px",
                                          fontWeight: "600",
                                          color: "#111827",
                                          fontFamily:
                                            "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                        }}
                                      >
                                        {f.value || "—"}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              ))}

                              {/* Security & Action */}
                              <div
                                style={{
                                  marginTop: "20px",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "10px",
                                }}
                              >
                                <img
                                  src={
                                    af.secureChecked || af.transferDone
                                      ? "/checkmark1.png"
                                      : "/checkmark.png"
                                  }
                                  alt="Checkmark"
                                  style={{
                                    width: "18px",
                                    height: "18px",
                                  }}
                                />
                                <button
                                  type="button"
                                  style={{
                                    padding: "10px 18px",
                                    borderRadius: "6px",
                                    border: "1px solid #d1d5db",
                                    background: "#ffffff",
                                    fontSize: "12px",
                                    fontWeight: "700",
                                    letterSpacing: "0.03em",
                                    cursor: "default",
                                    color:
                                      af.secureChecked || af.transferDone
                                        ? "#147542"
                                        : "#1f2937",
                                    fontFamily:
                                      "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  }}
                                >
                                  REVIEW &amp; TRANSFER
                                </button>
                              </div>
                            </div>

                            {/* RIGHT: Recent transfers — mirrors the Add Funds page */}
                            <div
                              style={{
                                border: "1px solid #e2e8f0",
                                borderRadius: "8px",
                                padding: "20px",
                                background: "#ffffff",
                              }}
                            >
                                {/* Header & controls */}
                                <h2
                                  style={{
                                    margin: "0 0 16px 0",
                                    fontSize: "18px",
                                    fontWeight: "700",
                                    color: "#0f172a",
                                    fontFamily:
                                      "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  }}
                                >
                                  Search Transfers
                                </h2>
                                <div
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                    border: "1px solid #d1d5db",
                                    borderRadius: "6px",
                                    padding: "8px 12px",
                                    backgroundColor: "#ffffff",
                                    marginBottom: "16px",
                                  }}
                                >
                                  <img
                                    src="/search.png"
                                    alt="Search"
                                    style={{ width: "14px", height: "14px" }}
                                  />
                                  <input
                                    type="text"
                                    placeholder="Search transfers"
                                    style={{
                                      border: "none",
                                      outline: "none",
                                      fontSize: "12px",
                                      color: "#1f2937",
                                      width: "100%",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                    }}
                                  />
                                </div>

                              {/* Transfers table */}
                              <table
                                style={{
                                  width: "100%",
                                  borderCollapse: "separate",
                                  borderSpacing: "0 4px",
                                  fontSize: "12px",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                }}
                              >
                                <thead>
                                  <tr style={{ backgroundColor: "#e8e8e8" }}>
                                    <th
                                      style={{
                                        padding: "10px 12px",
                                        textAlign: "left",
                                        fontWeight: "bold",
                                        color: "#1e293b",
                                        fontSize: "11px",
                                        textTransform: "uppercase",
                                      }}
                                    >
                                      Date &amp; Time
                                    </th>
                                    <th
                                      style={{
                                        padding: "10px 12px",
                                        textAlign: "center",
                                        fontWeight: "bold",
                                        color: "#1e293b",
                                        fontSize: "11px",
                                        textTransform: "uppercase",
                                      }}
                                    >
                                      Amount
                                    </th>
                                    <th
                                      style={{
                                        padding: "10px 12px",
                                        textAlign: "center",
                                        fontWeight: "bold",
                                        color: "#1e293b",
                                        fontSize: "11px",
                                        textTransform: "uppercase",
                                      }}
                                    >
                                      Status
                                    </th>
                                    <th
                                      style={{
                                        padding: "10px 12px",
                                        textAlign: "center",
                                        fontWeight: "bold",
                                        color: "#1e293b",
                                        fontSize: "11px",
                                        textTransform: "uppercase",
                                      }}
                                    >
                                      Reference
                                    </th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {addFundsTransfers.length === 0 ? (
                                    <tr style={{ backgroundColor: "#e8e8e8" }}>
                                      <td
                                        colSpan={4}
                                        style={{
                                          padding: "20px 12px",
                                          textAlign: "center",
                                          color: "#64748b",
                                        }}
                                      >
                                        No data
                                      </td>
                                    </tr>
                                  ) : (
                                    addFundsTransfers.map((t) => (
                                      <tr
                                        key={t.ref}
                                        style={{ backgroundColor: "#e8e8e8" }}
                                      >
                                        <td
                                          style={{
                                            padding: "8px 12px",
                                            color: "#1e293b",
                                            textAlign: "left",
                                          }}
                                        >
                                          <div>{t.date}</div>
                                          <div style={{ fontSize: "11px", color: "#64748b" }}>{t.time}</div>
                                        </td>
                                        <td
                                          style={{
                                            padding: "8px 12px",
                                            color: "#1e293b",
                                            textAlign: "center",
                                            fontWeight: "600",
                                          }}
                                        >
                                          {t.amount}
                                        </td>
                                        <td
                                          style={{
                                            padding: "8px 12px",
                                            color: "#1e293b",
                                            textAlign: "center",
                                          }}
                                        >
                                          {t.status}
                                        </td>
                                        <td
                                          style={{
                                            padding: "8px 12px",
                                            color: "#1e293b",
                                            textAlign: "center",
                                          }}
                                        >
                                          {t.ref}
                                        </td>
                                      </tr>
                                    ))
                                  )}
                                </tbody>
                              </table>

                              {/* Pagination */}
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "center",
                                  alignItems: "center",
                                  gap: "8px",
                                  marginTop: "16px",
                                }}
                              >
                                {["‹", "1", "2", "3", "...", "8", "›"].map(
                                  (p, i) => (
                                    <span
                                      key={i}
                                      style={{
                                        minWidth: "28px",
                                        height: "28px",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        border: p === "1" ? "1px solid #111827" : "none",
                                        borderRadius: "6px",
                                        fontSize: "12px",
                                        fontWeight: p === "1" ? "700" : "500",
                                        color: p === "..." ? "#94a3b8" : "#1f2937",
                                      }}
                                    >
                                      {p}
                                    </span>
                                  ),
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })()
                    ) : activeTab === "reviewtransfer" ? (
                      /* REVIEW TRANSFER CONTENT — mirrors the Review & Authorize Transfer page */
                      (() => {
                        const saved = loadAdFundsSelection();
                        const snap = saved.snapshot || {};
                        let reviewVerified = false;
                        try {
                          reviewVerified =
                            sessionStorage.getItem(
                              "ipauseads-review-transfer-verified",
                            ) === "true";
                        } catch {
                          reviewVerified = false;
                        }
                        const capturedImage = getCapturedSnapshot();
                        const formatDisplayAmount = (v) => {
                          if (!v) return "—";
                          const clean = String(v).replace(/^\$/, "");
                          return `$${clean}${clean.includes(".") ? "" : ".00"}`;
                        };
                        const detailRows = [
                          {
                            label: "FROM",
                            title: snap.fromLabel || "JPMorgan Chase Corporate Account",
                            sub: snap.fromText || "—",
                          },
                          {
                            label: "TO",
                            title: snap.toLabel || "Starbucks iPause Brand Wallet",
                            sub: snap.toText || "—",
                          },
                        ];
                        return (
                          <div>
                            <div
                              style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: "20px",
                                alignItems: "stretch",
                              }}
                            >
                              {/* LEFT: Transfer details */}
                              <div
                                style={{
                                  border: "1px solid #e2e8f0",
                                  borderRadius: "8px",
                                  padding: "20px",
                                  background: "#ffffff",
                                  display: "flex",
                                  flexDirection: "column",
                                }}
                              >
                                {capturedImage ? (
                                  <img
                                    src={capturedImage}
                                    alt="Add Funds Snapshot"
                                    style={{
                                      width: "100%",
                                      height: "auto",
                                      display: "block",
                                      borderRadius: "8px",
                                      border: "1px solid #e5e7eb",
                                    }}
                                  />
                                ) : (
                                  detailRows.map((r) => (
                                    <div
                                      key={r.label}
                                      style={{
                                        borderBottom: "1px solid #edf2f7",
                                        padding: "10px 0",
                                        display: "grid",
                                        gridTemplateColumns: "140px 1fr",
                                        alignItems: "start",
                                      }}
                                    >
                                      <div
                                        style={{
                                          fontSize: "12px",
                                          fontWeight: "700",
                                          color: "#4a5568",
                                          letterSpacing: "0.05em",
                                          textTransform: "uppercase",
                                          paddingTop: "2px",
                                          fontFamily:
                                            "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                        }}
                                      >
                                        {r.label}
                                      </div>
                                      <div
                                        style={{
                                          fontSize: "12px",
                                          color: "#2d3748",
                                          fontFamily:
                                            "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                        }}
                                      >
                                        <div
                                          style={{
                                            fontWeight: "600",
                                            color: "#4a5568",
                                            marginBottom: "2px",
                                          }}
                                        >
                                          {r.title}
                                        </div>
                                        <div>{r.sub}</div>
                                      </div>
                                    </div>
                                  ))
                                )}
                                {!capturedImage && (
                                  <div
                                    style={{
                                      padding: "10px 0 0 0",
                                      display: "grid",
                                      gridTemplateColumns: "140px 1fr",
                                      alignItems: "start",
                                    }}
                                  >
                                    <div
                                      style={{
                                        fontSize: "12px",
                                        fontWeight: "700",
                                        color: "#4a5568",
                                        letterSpacing: "0.05em",
                                        textTransform: "uppercase",
                                        paddingTop: "2px",
                                        fontFamily:
                                          "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      }}
                                    >
                                      TRANSFER AMOUNT
                                    </div>
                                    <div
                                      style={{
                                        fontSize: "14px",
                                        fontWeight: "700",
                                        color: "#2d3748",
                                        fontFamily:
                                          "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      }}
                                    >
                                      {formatDisplayAmount(snap.amountText)}
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* RIGHT: Second Authorized Verification */}
                              <div
                                style={{
                                  border: "1px solid #e2e8f0",
                                  borderRadius: "8px",
                                  padding: "20px",
                                  background: "#ffffff",
                                  display: "flex",
                                  flexDirection: "column",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  gap: "16px",
                                }}
                              >
                                <h3
                                  style={{
                                    margin: 0,
                                    fontSize: "13px",
                                    fontWeight: "600",
                                    color: "#1a365d",
                                    textAlign: "center",
                                    fontFamily:
                                      "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  }}
                                >
                                  Second Authorized Verification For Transfer
                                </h3>
                                <div
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    backgroundColor: "#0a192f",
                                    width: "fit-content",
                                  }}
                                >
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      backgroundColor: "#111111",
                                    }}
                                  >
                                    <img
                                      src={
                                        reviewVerified
                                          ? "/managefunds1.png"
                                          : "/managefunds.png"
                                      }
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
                                    {reviewVerified ? (
                                      <>
                                        <div
                                          style={{
                                            color: "#63cc27",
                                            fontSize: "12px",
                                            fontWeight: "bold",
                                            textAlign: "center",
                                            paddingBottom: "4px",
                                          }}
                                        >
                                          Verification Successful
                                        </div>
                                        <div
                                          style={{
                                            color: "#63cc27",
                                            fontSize: "10px",
                                            fontWeight: "bold",
                                            textAlign: "center",
                                            paddingTop: "4px",
                                          }}
                                        >
                                          Transfer Funds
                                        </div>
                                      </>
                                    ) : (
                                      <div
                                        style={{
                                          color: "#ffffff",
                                          fontSize: "10px",
                                          fontWeight: 600,
                                          textAlign: "center",
                                          lineHeight: 1.15,
                                        }}
                                      >
                                        <span style={{ whiteSpace: "nowrap" }}>
                                          <span
                                            style={{
                                              fontSize: "13px",
                                              fontWeight: 600,
                                            }}
                                          >
                                            2
                                          </span>
                                          <sup
                                            style={{
                                              fontSize: "0.55em",
                                              fontWeight: 400,
                                            }}
                                          >
                                            nd
                                          </sup>{" "}
                                          ACCESS
                                        </span>
                                        <br />
                                        VERIFICATION
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Action buttons */}
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "center",
                                gap: "16px",
                                marginTop: "20px",
                              }}
                            >
                              <button
                                type="button"
                                style={{
                                  padding: "10px 24px",
                                  borderRadius: "6px",
                                  border: "1px solid #d1d5db",
                                  background: "#ffffff",
                                  cursor: "default",
                                  fontSize: "12px",
                                  fontWeight: "700",
                                  letterSpacing: "0.03em",
                                  color: "#6b7280",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                }}
                              >
                                CANCEL
                              </button>
                              <button
                                type="button"
                                style={{
                                  padding: "10px 24px",
                                  borderRadius: "6px",
                                  border: "none",
                                  background: reviewVerified ? "#147542" : "#9ca3af",
                                  cursor: "default",
                                  fontSize: "12px",
                                  fontWeight: "700",
                                  letterSpacing: "0.03em",
                                  color: "#ffffff",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                }}
                              >
                                TRANSFER
                              </button>
                            </div>
                          </div>
                        );
                      })()
                    ) : activeTab === "guide" ? (
                      /* GUIDE & INSIGHTS CONTENT — mirrors the GuideAndInsights page */
                      <div style={{ padding: "8px" }}>
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(2, 1fr)",
                            gap: "14px",
                          }}
                        >
                          {/* Verified QR conversions Card */}
                          <div
                            style={{
                              padding: "16px 16px 14px 16px",
                              background: "white",
                              border: "1px solid #e2e8f0",
                              borderRadius: "8px",
                              position: "relative",
                              textAlign: "center",
                              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                              paddingTop: "24px",
                            }}
                          >
                            <QrCode
                              size={22}
                              style={{ marginBottom: "8px", color: "#10b981" }}
                            />
                            <h3 style={{ margin: "0 0 4px 0", fontSize: "13px" }}>
                              Verified QR conversions
                            </h3>
                            <p style={{ margin: "0", fontSize: "11px", color: "#64748b" }}>
                              View QR code scan data
                            </p>
                            <button
                              onClick={() => setGuideModal("qr")}
                              style={{
                                position: "absolute",
                                top: "8px",
                                right: "8px",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px",
                                padding: "5px 10px",
                                backgroundColor: "#e8e8e8",
                                border: "none",
                                borderRadius: "4px",
                                fontSize: "11px",
                                fontWeight: 600,
                                color: "#1e293b",
                                cursor: "pointer",
                                whiteSpace: "nowrap",
                              }}
                            >
                              <Eye size={12} />
                              View Details
                            </button>
                          </div>

                          {/* System Health Card */}
                          <div
                            style={{
                              padding: "16px 16px 14px 16px",
                              paddingTop: "24px",
                              background: "white",
                              border: "1px solid #e2e8f0",
                              borderRadius: "8px",
                              position: "relative",
                              textAlign: "center",
                              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                            }}
                          >
                            <Activity
                              size={22}
                              style={{ marginBottom: "8px", color: "#3b82f6" }}
                            />
                            <h3 style={{ margin: "0 0 4px 0", fontSize: "13px" }}>
                              System Health
                            </h3>
                            <p style={{ margin: "0", fontSize: "11px", color: "#64748b" }}>
                              How the system checks itself
                            </p>
                            <button
                              onClick={() => setGuideModal("systemhealth")}
                              style={{
                                position: "absolute",
                                top: "8px",
                                right: "8px",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px",
                                padding: "5px 10px",
                                backgroundColor: "#e8e8e8",
                                border: "none",
                                borderRadius: "4px",
                                fontSize: "11px",
                                fontWeight: 600,
                                color: "#1e293b",
                                cursor: "pointer",
                                whiteSpace: "nowrap",
                              }}
                            >
                              <Eye size={12} />
                              View Details
                            </button>
                          </div>

                          {/* Attention Assurance Card */}
                          <div
                            style={{
                              padding: "16px 16px 14px 16px",
                              paddingTop: "24px",
                              background: "white",
                              border: "1px solid #e2e8f0",
                              borderRadius: "8px",
                              position: "relative",
                              textAlign: "center",
                              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                            }}
                          >
                            <Target
                              size={22}
                              style={{ marginBottom: "8px", color: "#f59e0b" }}
                            />
                            <h3 style={{ margin: "0 0 4px 0", fontSize: "13px" }}>
                              Attention Assurance
                            </h3>
                            <p style={{ margin: "0", fontSize: "11px", color: "#64748b" }}>
                              Monitor attention metrics
                            </p>
                            <button
                              onClick={() => setGuideModal("attention")}
                              style={{
                                position: "absolute",
                                top: "8px",
                                right: "8px",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px",
                                padding: "5px 10px",
                                backgroundColor: "#e8e8e8",
                                border: "none",
                                borderRadius: "4px",
                                fontSize: "11px",
                                fontWeight: 600,
                                color: "#1e293b",
                                cursor: "pointer",
                                whiteSpace: "nowrap",
                              }}
                            >
                              <Eye size={12} />
                              View Details
                            </button>
                          </div>

                          {/* Wallet Reconciliation Card */}
                          <div
                            style={{
                              padding: "16px 16px 14px 16px",
                              paddingTop: "24px",
                              background: "white",
                              border: "1px solid #e2e8f0",
                              borderRadius: "8px",
                              position: "relative",
                              textAlign: "center",
                              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                            }}
                          >
                            <Wallet
                              size={22}
                              style={{ marginBottom: "8px", color: "#8b5cf6" }}
                            />
                            <h3 style={{ margin: "0 0 4px 0", fontSize: "13px" }}>
                              Wallet Reconciliation
                            </h3>
                            <p style={{ margin: "0", fontSize: "11px", color: "#64748b" }}>
                              Check your wallet activity
                            </p>
                            <button
                              onClick={() => setGuideModal("revenue")}
                              style={{
                                position: "absolute",
                                top: "8px",
                                right: "8px",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px",
                                padding: "5px 10px",
                                backgroundColor: "#e8e8e8",
                                border: "none",
                                borderRadius: "4px",
                                fontSize: "11px",
                                fontWeight: 600,
                                color: "#1e293b",
                                cursor: "pointer",
                                whiteSpace: "nowrap",
                              }}
                            >
                              <Eye size={12} />
                              View Details
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : activeTab === "accountprofile" ? (
                      /* ACCOUNT PROFILE CONTENT — mirrors the Account Profile page */
                      (() => {
                        let profile = {};
                        let notifications = {};
                        try {
                          profile =
                            JSON.parse(localStorage.getItem("user")) || {};
                        } catch {
                          profile = {};
                        }
                        try {
                          notifications =
                            JSON.parse(
                              localStorage.getItem("notificationSettings"),
                            ) || {};
                        } catch {
                          notifications = {};
                        }
                        const detailRows = [
                          { label: "Full Name", value: profile.fullName || profile.name },
                          { label: "Email Address", value: profile.email },
                          { label: "Company", value: profile.company },
                          { label: "Corp Phone", value: profile.corpPhone || profile.phone },
                          { label: "Position", value: profile.position },
                          { label: "Country", value: profile.country },
                          { label: "State", value: profile.state },
                        ];
                        const notifOptions = [
                          { key: "onceADay", label: "Once a day" },
                          { key: "onceAWeek", label: "Once a week" },
                          { key: "onceAMonth", label: "Once a month" },
                          { key: "other", label: "Other" },
                        ];
                        return (
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "1fr 1fr",
                              gap: "20px",
                              alignItems: "start",
                            }}
                          >
                            {/* LEFT: Account details */}
                            <div
                              style={{
                                border: "1px solid #e2e8f0",
                                borderRadius: "8px",
                                padding: "20px",
                                background: "#ffffff",
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                marginBottom: "0",
                                flexDirection: "column",
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "8px",
                                  alignSelf: "flex-start",
                                  marginBottom: "8px",
                                }}
                              >
                                <UserCircle size={22} color="#112c4e" />
                                <span
                                  style={{
                                    fontSize: "14px",
                                    fontWeight: "700",
                                    color: "#0f172a",
                                    fontFamily:
                                      "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  }}
                                >
                                  Account Profile
                                </span>
                              </div>
                              {detailRows.map((r) => (
                                <div
                                  key={r.label}
                                  style={{
                                    width: "100%",
                                    borderBottom: "1px solid #edf2f7",
                                    padding: "8px 0",
                                    display: "grid",
                                    gridTemplateColumns: "130px 1fr",
                                    alignItems: "start",
                                  }}
                                >
                                  <div
                                    style={{
                                      fontSize: "11px",
                                      fontWeight: "700",
                                      color: "#4a5568",
                                      letterSpacing: "0.04em",
                                      textTransform: "uppercase",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                    }}
                                  >
                                    {r.label}
                                  </div>
                                  <div
                                    style={{
                                      fontSize: "12px",
                                      color: r.value ? "#2d3748" : "#94a3b8",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                    }}
                                  >
                                    {r.value || "—"}
                                  </div>
                                </div>
                              ))}
                            </div>

                            {/* RIGHT: Conversion Notification */}
                            <div
                              style={{
                                border: "1px solid #e2e8f0",
                                borderRadius: "8px",
                                padding: "20px",
                                background: "#ffffff",
                              }}
                            >
                              <h3
                                style={{
                                  margin: "0 0 12px 0",
                                  fontSize: "14px",
                                  fontWeight: "700",
                                  color: "#0f172a",
                                  fontFamily:
                                    "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                }}
                              >
                                Conversion Notification
                              </h3>
                              <div
                                style={{
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "10px",
                                  marginBottom: "12px",
                                }}
                              >
                                {notifOptions.map((opt) => (
                                  <label
                                    key={opt.key}
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: "8px",
                                      fontSize: "12px",
                                      color: "#1e293b",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                    }}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={!!notifications[opt.key]}
                                      disabled
                                    />
                                    {opt.label}
                                  </label>
                                ))}
                              </div>
                              {notifications.other && (
                                <div
                                  style={{
                                    fontSize: "12px",
                                    color: "#4a5568",
                                    fontFamily:
                                      "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                  }}
                                >
                                  Other frequency:{" "}
                                  <strong>{notifications.otherText || "—"}</strong>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })()
                    ) : isLedgerAgenda ? (
                      /* PERFORMANCE LEDGER AGENDA CONTENT — mirrors the dashboard */
                      <div style={{ padding: "8px" }}>
                        <div
                          style={{
                            position: "relative",
                            height: "360px",
                            borderRadius: "8px",
                            overflow: "hidden",
                            border: "1px solid #e2e8f0",
                          }}
                        >
                          <video
                            autoPlay
                            muted
                            loop
                            playsInline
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
                          <div
                            style={{
                              position: "absolute",
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              zIndex: 1,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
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
                              {(selectedDate || new Date()).toLocaleDateString(
                                "en-US",
                              )}
                            </h2>
                          </div>
                        </div>
                      </div>
                    ) : currentView === "SETTLEMENT_DETAIL" ? (
                      <div
                        id="layout-queue-modal-exec-summary"
                        style={{
                          padding: "0 20px",
                          marginLeft: "-12px",
                          marginRight: "-12px",
                        }}
                      ></div>
                    ) : activeTab === "conversions" ? (
                      /* CONVERSIONS CONTENT — mirrors the main conversions table */
                      conversionsReportData ? (
                        <ConversionsMainTable
                          scansData={conversionsReportData}
                          inModal
                        />
                      ) : (
                        <div
                          style={{
                            textAlign: "center",
                            padding: "40px 20px",
                            color: "#64748b",
                          }}
                        >
                          No conversions data available
                        </div>
                      )
                    ) : activeTab === "messages" ? (
                      /* MESSAGE CENTER QUEUE CONTENT — mirrors live message center data */
                      <MessageCenterQueueModal />
                    ) : activeTab === "systemhealth" ? (
                      <div style={{ padding: "8px 12px" }}>
                        <table
                          style={{
                            width: "100%",
                            borderCollapse: "separate",
                            borderSpacing: "0 8px",
                            fontSize: "13px",
                            fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                          }}
                        >
                          <thead>
                            <tr style={{ background: "#e8e8e8" }}>
                              <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: "700", color: "#000000", fontSize: "11px", textTransform: "uppercase" }}>System Operations</th>
                              <th style={{ padding: "10px 14px", textAlign: "center", fontWeight: "700", color: "#000000", fontSize: "11px", textTransform: "uppercase" }}>Issues 24H</th>
                              <th style={{ padding: "10px 14px", textAlign: "center", fontWeight: "700", color: "#000000", fontSize: "11px", textTransform: "uppercase" }}>Resolved</th>
                              <th style={{ padding: "10px 14px", textAlign: "center", fontWeight: "700", color: "#000000", fontSize: "11px", textTransform: "uppercase" }}>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {SYSTEM_HEALTH_OPERATIONS.map((op) => (
                              <tr key={op.id}>
                                <td style={{ padding: "10px 14px", color: "#000000", background: "#f8fafc", fontWeight: "600" }}>{op.name}</td>
                                <td style={{ padding: "10px 14px", textAlign: "center", color: "#000000", background: "#f8fafc" }}>[ {op.issues} ]</td>
                                <td style={{ padding: "10px 14px", textAlign: "center", color: "#000000", background: "#f8fafc" }}>[ {op.resolved} ]</td>
                                <td style={{ padding: "10px 14px", textAlign: "center", color: "#000000", background: "#f8fafc" }}>{op.verified ? "Verified" : "Review"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : activeTab === "queue" ? (
                      /* REPORT BUILDER CONTENT — mirrors the Report Builder page table */
                      <div style={{ padding: "8px" }}>
                        <table
                          style={{
                            width: "100%",
                            borderCollapse: "separate",
                            borderSpacing: "0 6px",
                            fontSize: "12px",
                            fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            tableLayout: "auto",
                          }}
                        >
                          <thead>
                            <tr style={{ background: "#e8e8e8" }}>
                              <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: "700", color: "#000000", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Date</th>
                              <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: "700", color: "#000000", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em" }}>QR Code</th>
                              <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: "700", color: "#000000", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Publisher</th>
                              <th style={{ padding: "10px 14px", textAlign: "left", fontWeight: "700", color: "#000000", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {queuedItems.length === 0 ? (
                              <tr>
                                <td colSpan="4" style={{ textAlign: "center", padding: "40px", color: "#64748b", background: "#f8fafc" }}>
                                  Report is empty
                                </td>
                              </tr>
                            ) : (
                              queuedItems.map((item, idx) => (
                                <tr key={idx}>
                                  <td style={{ padding: "10px 14px", color: "#000000", background: "#f1f5f9", fontSize: "12px" }}>{item.date || "N/A"}</td>
                                  <td style={{ padding: "10px 14px", color: "#000000", background: "#f1f5f9", fontSize: "12px" }}>{item.qrCode || item.qrCodeId || "N/A"}</td>
                                  <td style={{ padding: "10px 14px", color: "#000000", background: "#f1f5f9", fontSize: "12px" }}>{item.publisher || "N/A"}</td>
                                  <td style={{ padding: "10px 14px", background: "#f1f5f9", fontSize: "12px" }}>
                                    <span style={{ background: "#dcfce7", color: "#166534", padding: "4px 8px", borderRadius: "4px", fontSize: "12px" }}>Queued</span>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    ) : /* CONVERSION LOGS CONTENT */
                      queuedItems.length === 0 ? (
                        <div
                          style={{
                            textAlign: "center",
                            padding: "40px 20px",
                            color: "#64748b",
                          }}
                        >
                          No items in queue
                        </div>
                      ) : (
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr",
                            gap: "24px",
                            border: "1px solid #e2e8f0",
                            padding: "20px",
                            borderRadius: "8px",
                          }}
                        >
                          <div>
                            <div
                              style={{
                                marginBottom: "20px",
                                borderLeft: "4px solid #3b82f6",
                                paddingLeft: "12px",
                              }}
                            >
                              <div
                                style={{
                                  fontSize: "12px",
                                  fontWeight: "600",
                                  color: "#64748b",
                                  textTransform: "uppercase",
                                  marginBottom: "4px",
                                }}
                              >
                                TIMESTAMP
                              </div>
                              <div
                                style={{
                                  fontSize: "16px",
                                  fontWeight: "600",
                                  color: "#1e293b",
                                }}
                              >
                                {queuedItems[currentQueueIndex]?.timestamp
                                  ? new Date(
                                    queuedItems[currentQueueIndex].timestamp,
                                  ).toLocaleString()
                                  : "N/A"}
                              </div>
                            </div>
                            <div
                              style={{
                                marginBottom: "20px",
                                borderLeft: "4px solid #ef4444",
                                paddingLeft: "12px",
                              }}
                            >
                              <div
                                style={{
                                  fontSize: "12px",
                                  fontWeight: "600",
                                  color: "#64748b",
                                  textTransform: "uppercase",
                                  marginBottom: "4px",
                                }}
                              >
                                PROGRAM ID
                              </div>
                              <div
                                style={{
                                  fontSize: "16px",
                                  fontWeight: "600",
                                  color: "#1e293b",
                                }}
                              >
                                {queuedItems[currentQueueIndex]?.program || "N/A"}
                              </div>
                            </div>
                            <div
                              style={{
                                marginBottom: "20px",
                                borderLeft: "4px solid #10b981",
                                paddingLeft: "12px",
                              }}
                            >
                              <div
                                style={{
                                  fontSize: "12px",
                                  fontWeight: "600",
                                  color: "#64748b",
                                  textTransform: "uppercase",
                                  marginBottom: "4px",
                                }}
                              >
                                QR CODE ID
                              </div>
                              <button
                                style={{
                                  background: "none",
                                  border: "none",
                                  padding: 0,
                                  font: "inherit",
                                  cursor: "pointer",
                                  fontSize: "16px",
                                  fontWeight: "600",
                                  color:
                                    (queuedItems[currentQueueIndex]?.qrCode ||
                                      queuedItems[currentQueueIndex]
                                        ?.qrCodeId) === "stbks-001(S)"
                                      ? "#1b5e20"
                                      : "#2563eb",
                                  textDecoration: "underline",
                                }}
                                onClick={() => {
                                  setSelectedQRCodeId(
                                    queuedItems[currentQueueIndex]?.qrCode ||
                                    queuedItems[currentQueueIndex]?.qrCodeId,
                                  );
                                  setShowQRCodeVideoModal(true);
                                }}
                              >
                                {queuedItems[currentQueueIndex]?.qrCode || "N/A"}
                              </button>
                            </div>
                            <div
                              style={{
                                marginBottom: "20px",
                                borderLeft: "4px solid #22c55e",
                                paddingLeft: "12px",
                              }}
                            >
                              <div
                                style={{
                                  fontSize: "12px",
                                  fontWeight: "600",
                                  color: "#64748b",
                                  textTransform: "uppercase",
                                  marginBottom: "4px",
                                }}
                              >
                                ENGAGEMENTS STATUS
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
                                  style={{ color: "#000000" }}
                                />
                                <div
                                  style={{
                                    fontSize: "16px",
                                    fontWeight: "600",
                                    color: "#000000",
                                  }}
                                >
                                  Verified
                                </div>
                              </div>
                            </div>
                          </div>
                          <div>
                            <div
                              style={{
                                marginBottom: "20px",
                                borderLeft: "4px solid #3b82f6",
                                paddingLeft: "12px",
                              }}
                            >
                              <div
                                style={{
                                  fontSize: "12px",
                                  fontWeight: "600",
                                  color: "#64748b",
                                  textTransform: "uppercase",
                                  marginBottom: "4px",
                                }}
                              >
                                IP REGION
                              </div>
                              <div
                                style={{
                                  fontSize: "16px",
                                  fontWeight: "600",
                                  color: "#1e293b",
                                }}
                              >
                                {queuedItems[currentQueueIndex]?.city || "N/A"}
                              </div>
                            </div>
                            <div
                              style={{
                                marginBottom: "20px",
                                borderLeft: "4px solid #3b82f6",
                                paddingLeft: "12px",
                              }}
                            >
                              <div
                                style={{
                                  fontSize: "12px",
                                  fontWeight: "600",
                                  color: "#64748b",
                                  textTransform: "uppercase",
                                  marginBottom: "4px",
                                }}
                              >
                                DEVICE
                              </div>
                              <div
                                style={{
                                  fontSize: "16px",
                                  fontWeight: "600",
                                  color: "#1e293b",
                                }}
                              >
                                {queuedItems[currentQueueIndex]?.device
                                  ? queuedItems[currentQueueIndex].device
                                    .split("/")[0]
                                    .toLowerCase() === "mobile"
                                    ? queuedItems[currentQueueIndex].device.split(
                                      "/",
                                    )[1]
                                    : queuedItems[currentQueueIndex].device.split(
                                      "/",
                                    )[0]
                                  : "N/A"}
                              </div>
                            </div>
                            <div
                              style={{
                                marginBottom: "20px",
                                borderLeft: "4px solid #3b82f6",
                                paddingLeft: "12px",
                              }}
                            >
                              <div
                                style={{
                                  fontSize: "12px",
                                  fontWeight: "600",
                                  color: "#64748b",
                                  textTransform: "uppercase",
                                  marginBottom: "4px",
                                }}
                              >
                                PUBLISHER
                              </div>
                              <div
                                style={{
                                  fontSize: "16px",
                                  fontWeight: "600",
                                  color: "#1e293b",
                                }}
                              >
                                {queuedItems[currentQueueIndex]?.publisher ||
                                  "N/A"}
                              </div>
                            </div>
                            <div
                              style={{
                                marginBottom: "20px",
                                borderLeft: "4px solid #3b82f6",
                                paddingLeft: "12px",
                              }}
                            >
                              <div
                                style={{
                                  fontSize: "12px",
                                  fontWeight: "600",
                                  color: "#64748b",
                                  textTransform: "uppercase",
                                  marginBottom: "4px",
                                }}
                              >
                                BROWSER
                              </div>
                              <div
                                style={{
                                  fontSize: "16px",
                                  fontWeight: "600",
                                  color: "#1e293b",
                                }}
                              >
                                {(
                                  queuedItems[currentQueueIndex]?.browser || "N/A"
                                ).replace(/^Mobile\s+/, "")}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              </div>
              {/* Right Sidebar */}
              <div
                style={{
                  width: "280px",
                  flexShrink: 0,
                  backgroundColor: "#112c4e",
                  color: "#1e3a5f",
                  padding: "0px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "stretch",
                  justifyContent: "center",
                  position: "relative",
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
                        value={currentQueueIndex + 1}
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
                        value={queuedItems.length}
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
                        if (
                          activeTab === "pause" ||
                          activeTab === "spotlight" ||
                          activeTab === "wallet"
                        ) {
                          handlePrint();
                        } else if (activeTab === "addfunds") {
                          handlePrintAddFunds();
                        } else if (activeTab === "reviewtransfer") {
                          handlePrintReviewTransfer();
                        } else if (activeTab === "guide") {
                          handlePrintGuide();
                        } else if (activeTab === "accountprofile") {
                          handlePrintAccountProfile();
                        } else if (activeTab === "messages") {
                          handlePrintMessages();
                        } else if (activeTab === "queue") {
                          handlePrintQueue();
                        } else if (isLedgerAgenda) {
                          handlePrintLedgerAgenda();
                        } else {
                          const item = queuedItems[currentQueueIndex];
                          if (item) {
                            // Add to queue logic here if needed
                          }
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
                        onClick={handleRemove}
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
                        onClick={handleNext}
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
                        onClick={handleBack}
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
                        if (currentView === "SETTLEMENT_DETAIL") {
                          handlePrintExecSummary();
                        } else if (activeTab === "addfunds") {
                          handlePrintAddFunds();
                        } else if (activeTab === "reviewtransfer") {
                          handlePrintReviewTransfer();
                        } else if (activeTab === "guide") {
                          handlePrintGuide();
                        } else if (activeTab === "accountprofile") {
                          handlePrintAccountProfile();
                        } else if (activeTab === "messages") {
                          handlePrintMessages();
                        } else if (activeTab === "queue") {
                          handlePrintQueue();
                        } else if (isLedgerAgenda) {
                          handlePrintLedgerAgenda();
                        } else if (
                          activeTab === "pause" ||
                          activeTab === "spotlight" ||
                          activeTab === "wallet" ||
                          activeTab === "conversions"
                        ) {
                          handlePrint();
                        } else {
                          handlePrintExecSummary();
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

        {/* Guide & Insights Modals — opened from the queue modal */}
        <VerifiedQRGuideModal
          show={guideModal === "qr"}
          onClose={() => setGuideModal(null)}
        />
        <SystemHealthGuideModal
          show={guideModal === "systemhealth"}
          onClose={() => setGuideModal(null)}
        />
        <AttentionGuideModal
          show={guideModal === "attention"}
          onClose={() => setGuideModal(null)}
        />
        <RevenueGuideModal
          show={guideModal === "revenue"}
          onClose={() => setGuideModal(null)}
        />

        {/* QR Code Video Modal - handled in Dashboard.jsx */}
      </div>
    </div>
  );
};

export default Layout;
