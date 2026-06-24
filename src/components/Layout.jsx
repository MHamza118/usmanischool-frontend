import React, { useState, useEffect, useContext, useRef } from "react";
import Sidebar from "./Sidebar/Sidebar";
import TopBar from "./TopBar/TopBar";
import "../styles/Layout.css";
import { QueueContext } from "../context/QueueContext";
import { useLocation } from "react-router-dom";
import { CheckCircle, Printer } from "lucide-react";
import qrCodeIdVideo from "../assets/qrcodeid.mp4";
import stbks001SVideo from "../assets/stbsk-001(S).mp4";

const DEFAULT_WALLET_PUBLISHERS = [
  { name: "Tubi", img: "/tubi.jpg" },
  { name: "Roku Channel", img: "/roku.png" },
  { name: "" },
  { name: "" },
  { name: "" },
];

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
  const queueContext = useContext(QueueContext);
  const queuedItems = queueContext?.queuedItems || [];
  const showQueueModal = queueContext?.showQueueModal || false;
  const setShowQueueModal = queueContext?.setShowQueueModal || (() => { });
  const activeTab = queueContext?.activeTab || null;
  const pauseReportData = queueContext?.pauseReportData || null;
  const spotlightReportData = queueContext?.spotlightReportData || null;
  const walletReportData = queueContext?.walletReportData || null;
  const walletSummaryData = queueContext?.walletSummaryData || null;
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
  const selectedDate = queueContext?.selectedDate || new Date();
  const setSelectedDate = queueContext?.setSelectedDate || (() => { });
  const pageContainerRef = useRef(null);
  const location = useLocation();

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
              .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; background: #e8e8e8; padding: 16px; border-radius: 6px; }
              .stat-card { text-align: center; }
              .stat-label { font-size: 12px; font-weight: 600; color: #000000; text-transform: uppercase; margin-bottom: 8px; }
              .stat-value { font-size: 18px; font-weight: 700; color: #000000; }
              .section-title { font-size: 16px; font-weight: 700; color: #1e293b; margin-bottom: 12px; margin-top: 24px; }
              table { width: 100%; border-collapse: separate; border-spacing: 0 8px; margin-bottom: 24px; }
              th { background: #e8e8e8; padding: 12px 16px; text-align: left; font-weight: 700; color: #000000; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; }
              td { padding: 12px 16px; color: #1e293b; background: #e8e8e8; }
              .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; text-align: center; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Pause Opportunities Report</h1>
              <p>Generated on ${new Date().toLocaleString()}</p>
            </div>

            <div class="stats-grid">
              <div class="stat-card">
                <div class="stat-label">Total Opportunities</div>
                <div class="stat-value">(—)</div>
              </div>
              <div class="stat-card">
                <div class="stat-label">Average Duration</div>
                <div class="stat-value">(—)</div>
              </div>
              <div class="stat-card">
                <div class="stat-label">Total Conversions</div>
                <div class="stat-value">(—)</div>
              </div>
              <div class="stat-card">
                <div class="stat-label">Average Conversion Rate</div>
                <div class="stat-value">(—)</div>
              </div>
            </div>

            <div class="section-title">Publishers</div>
            <table>
              <thead>
                <tr>
                  <th style="width: 30%;">Publisher</th>
                  <th style="width: 17.5%; text-align: center;">Opportunities</th>
                  <th style="width: 17.5%; text-align: center;">Duration</th>
                  <th style="width: 17.5%; text-align: center;">Conversions</th>
                  <th style="width: 17.5%; text-align: center;">CTR</th>
                </tr>
              </thead>
              <tbody>
                ${(pauseReportData?.publishers || [])
          .map(
            (pub) => `
                  <tr>
                    <td style="width: 30%; text-align: left;">${pub.name}</td>
                    <td style="width: 17.5%; text-align: center;">(—)</td>
                    <td style="width: 17.5%; text-align: center;">(—)</td>
                    <td style="width: 17.5%; text-align: center;">(—)</td>
                    <td style="width: 17.5%; text-align: center;">(—)</td>
                  </tr>
                `,
          )
          .join("")}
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
      // Print Attention Spotlight
      let metricTableHTML = "";

      // Add detailed metric table if a specific metric is selected
      if (spotlightMetricInModal === "a2ar") {
        metricTableHTML = `
          <div class="section-title">A2AR Attention to Action Rate</div>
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
          <div class="section-title">ARV Attention Response Velocity</div>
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
                <td>1-2 sec</td>
                <td>Exceptional</td>
                <td>Immediate Reaction – very strong attention & curiosity</td>
                <td></td>
              </tr>
              <tr>
                <td>2.1-2.5 sec</td>
                <td>Fast</td>
                <td>Highly Engaged Viewer – strong intent</td>
                <td>2.3 sec</td>
              </tr>
              <tr>
                <td>4.6-6 sec</td>
                <td>At Benchmark</td>
                <td>Average Response Velocity, needed moment to act</td>
                <td></td>
              </tr>
              <tr>
                <td>6.1-8 sec</td>
                <td>Delayed</td>
                <td>Limited Engagement - hesitation before action</td>
                <td></td>
              </tr>
              <tr>
                <td>8.1 - 10 sec</td>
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
          <div class="section-title">ACI Attention Composite Index</div>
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
            <title>Attention Spotlight Report</title>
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
              <h1>Attention Spotlight Report</h1>
              <p>Generated on ${new Date().toLocaleString()}</p>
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
                    <th style="width: 25%;">Total Converted QR</th>
                    <th style="width: 25%;">Performance Results</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>A2AR</td>
                    <td>Attention to Action Rate</td>
                    <td>10 Past 7 Days</td>
                    <td><span class="performance-badge">Exceptional</span></td>
                  </tr>
                  <tr>
                    <td>ARV</td>
                    <td>Attention Response Velocity</td>
                    <td>10 Past 7 Days</td>
                    <td><span class="performance-badge">Fast</span></td>
                  </tr>
                  <tr>
                    <td>ACI</td>
                    <td>Attention Composite Index</td>
                    <td>10 Past 7 Days</td>
                    <td><span class="performance-badge">Above Benchmark</span></td>
                  </tr>
                </tbody>
              </table>

              <div class="info-box">
                <h3>Attention Spotlight</h3>
                <p>Provides three metrics on attention performance in relation to QR code conversions</p>
              </div>
            `
        }

            <div class="footer">
              <p>iPause Ads — Attention Spotlight Report</p>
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
      const walletPublishers =
        walletSummaryData?.publishers || DEFAULT_WALLET_PUBLISHERS;

      // Print Your Wallet
      const walletHTML = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>Your Wallet Report</title>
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
              .summary-section { display: flex; gap: 80px; margin-bottom: 24px; }
              .summary-category { flex: 1; }
              .category-header { font-size: 14px; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 12px; text-align: center; display: flex; justify-content: center; }
              .items-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
              .summary-category:nth-child(2) .items-grid { grid-template-columns: repeat(3, 1fr); }
              .item { text-align: center; }
              .item-label { font-size: 11px; font-weight: 600; color: #000000; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px; }
              .item-value { font-size: 14px; color: #64748b; font-weight: 500; }
              .section-title { font-size: 16px; font-weight: 700; color: #1e293b; margin-bottom: 12px; margin-top: 24px; }
              table { width: 100%; border-collapse: separate; border-spacing: 0 4px; margin-bottom: 24px; font-size: 11px; }
              th { background: #e8e8e8; padding: 6px 2px; text-align: center; font-weight: 700; color: #000000; font-size: 6.5px; text-transform: uppercase; letter-spacing: 0.01em; }
              th:first-child { text-align: left; width: 13%; }
              td { padding: 6px 2px; color: #1e293b; background: #e8e8e8; text-align: center; font-size: 9px; }
              td:first-child { text-align: left; width: 13%; }
              tr td:not(:first-child) { letter-spacing: 0.5em; }
              .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; text-align: center; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Your Wallet Report</h1>
              <p>Generated on ${new Date().toLocaleString()}</p>
            </div>

            <div class="summary-section">
              <div class="summary-category">
                <div class="category-header">TOTAL</div>
                <div class="items-grid">
                  <div class="item">
                    <div class="item-label">Pause Opportunities</div>
                    <div class="item-value">${walletSummaryData?.totalPauseOpportunities || "[ ]"}</div>
                  </div>
                  <div class="item">
                    <div class="item-label">Verified QR Conversions</div>
                    <div class="item-value">${walletSummaryData?.totalVerifiedConversions || "[ ]"}</div>
                  </div>
                </div>
              </div>
              <div class="summary-category">
                <div class="category-header">AVERAGE</div>
                <div class="items-grid">
                  <div class="item">
                    <div class="item-label">Conversion Rate</div>
                    <div class="item-value">${walletSummaryData?.averageConversionRate || "[ ]"}</div>
                  </div>
                  <div class="item">
                    <div class="item-label">Range Spend</div>
                    <div class="item-value">${walletSummaryData?.averageRangeSpend || "[ ]"}</div>
                  </div>
                  <div class="item">
                    <div class="item-label">CPVC</div>
                    <div class="item-value">${walletSummaryData?.averageCPVC || "[ ]"}</div>
                  </div>
                </div>
              </div>
            </div>

            <div class="section-title">Publishers</div>
            <table>
              <thead>
                <tr>
                  <th style="width: 13%; padding-left: 6px;">Publisher</th>
                  <th style="width: 10.875%;">Pause Opportunities</th>
                  <th style="width: 10.875%;">Verified QR Conversions</th>
                  <th style="width: 10.875%;">Conversion Rate</th>
                  <th style="width: 10.875%;">Range Spend</th>
                  <th style="width: 10.875%;">CPVC</th>
                  <th style="width: 10.875%;">Pending</th>
                  <th style="width: 10.875%;">Last Reconciled</th>
                </tr>
              </thead>
              <tbody>
                ${walletPublishers
          .map(
            (pub) => `
                  <tr>
                    <td style="width: 13%; text-align: left; padding-left: 6px;">${pub.name || ""}</td>
                    <td style="width: 10.875%;">${pub.name ? "[ ]" : ""}</td>
                    <td style="width: 10.875%;">${pub.name ? "[ ]" : ""}</td>
                    <td style="width: 10.875%;">${pub.name ? "[ ]" : ""}</td>
                    <td style="width: 10.875%;">${pub.name ? "[ ]" : ""}</td>
                    <td style="width: 10.875%;">${pub.name ? "[ ]" : ""}</td>
                    <td style="width: 10.875%;">${pub.name ? "[ ]" : ""}</td>
                    <td style="width: 10.875%;">${pub.name ? "[ ]" : ""}</td>
                  </tr>
                `,
          )
          .join("")}
              </tbody>
            </table>

            <div class="footer">
              <p>iPause Ads — Your Wallet Report</p>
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
                    <img src="/logo.png" alt="iPause Ads" style="height: 40px; width: auto;" onerror="this.style.display='none'" />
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

  const handleExportAllSaved = () => {
    if (savedItems.length === 0) {
      alert("No saved items to export");
      return;
    }
    // Export logic here - for now just alert
    alert(`Exporting ${savedItems.length} saved items`);
  };

  const closeSidebarOnNavigation = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div
      className={`layout-container ${!isSidebarOpen ? "sidebar-collapsed" : ""}`}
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
            top: "72px",
            pointerEvents: "auto",
          }}
        />
      )}
      <div className="main-content">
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
        <main className="page-container" ref={pageContainerRef}>
          {children}
        </main>
        <div className="status-bar"></div>

        {showQueueModal && (
          <div
            className="modal-overlay"
            onClick={() => setShowQueueModal(false)}
          >
            <div
              className="modal-large"
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: "1000px",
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
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "8px",
                      }}
                    >
                      <h2
                        style={{
                          margin: 0,
                          fontSize: "20px",
                          fontWeight: "700",
                          color: "#0f172a",
                        }}
                      >
                        {activeTab === "pause"
                          ? "Pause Opportunities"
                          : activeTab === "spotlight"
                            ? "Attention Spotlight"
                            : activeTab === "wallet"
                              ? "Your Wallet"
                              : "Conversion Logs"}
                      </h2>
                      <button
                        className="close-btn"
                        onClick={() => setShowQueueModal(false)}
                      >
                        ✕
                      </button>
                    </div>
                    <div
                      style={{
                        borderBottom: "3px solid #3b82f6",
                        width: "100%",
                        marginBottom: "8px",
                      }}
                    ></div>
                    <div style={{ marginBottom: "8px" }}>
                      {activeTab === "pause" ? (
                        <div style={{ display: "flex", gap: "16px" }}>
                          <label
                            style={{
                              fontSize: "13px",
                              color: "#1e293b",
                              display: "flex",
                              alignItems: "center",
                              gap: "6px",
                              cursor: "pointer",
                            }}
                          >
                            <input
                              type="radio"
                              readOnly
                              checked={pauseReportData?.timePeriod === "past30"}
                            />{" "}
                            Past 7 Days
                          </label>
                          <label
                            style={{
                              fontSize: "13px",
                              color: "#1e293b",
                              display: "flex",
                              alignItems: "center",
                              gap: "6px",
                              cursor: "pointer",
                            }}
                          >
                            <input
                              type="radio"
                              readOnly
                              checked={pauseReportData?.timePeriod === "past30"}
                            />{" "}
                            Past 30 Days
                          </label>
                        </div>
                      ) : activeTab === "spotlight" ? (
                        <span style={{ fontSize: "13px", color: "#64748b" }}>
                          Learnings are AGGREGATED from VERIFIED TIMESTAMP
                          EVENTS and UPDATED in REAL TIME
                        </span>
                      ) : activeTab === "wallet" ? (
                        <span
                          style={{ fontSize: "13px", color: "#64748b" }}
                        ></span>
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
                  style={{ flex: 1, overflowY: "auto" }}
                >
                  <div style={{ padding: "12px" }}>
                    {/* PAUSE OPPORTUNITIES CONTENT */}
                    {activeTab === "pause" ? (
                      <div>
                        {/* Stats Cards */}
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
                            {[
                              { label: "Total Opportunities" },
                              { label: "Average Duration" },
                              { label: "Total Conversions" },
                              { label: "Average Conversion Rate" },
                            ].map((stat) => (
                              <div
                                key={stat.label}
                                style={{ textAlign: "center" }}
                              >
                                <div
                                  style={{
                                    fontSize: "14px",
                                    color: "#000000",
                                    fontWeight: "bold",
                                  }}
                                >
                                  {stat.label}
                                </div>
                              </div>
                            ))}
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
                            {[
                              { label: "Total Opportunities" },
                              { label: "Average Duration" },
                              { label: "Total Conversions" },
                              { label: "Average Conversion Rate" },
                            ].map((stat) => (
                              <div
                                key={stat.label}
                                style={{ textAlign: "center" }}
                              >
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
                            ))}
                          </div>
                        </div>
                        {/* Publishers Table */}
                        <div
                          style={{
                            fontWeight: "700",
                            fontSize: "16px",
                            marginBottom: "12px",
                            color: "#1e293b",
                          }}
                        >
                          Publishers
                        </div>
                        <table
                          style={{
                            width: "100%",
                            borderCollapse: "separate",
                            borderSpacing: "0 8px",
                            fontSize: "14px",
                            fontFamily:
                              "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                            tableLayout: "fixed",
                          }}
                        >
                          <thead>
                            <tr style={{ backgroundColor: "#e8e8e8" }}>
                              <th
                                style={{
                                  padding: "12px 16px",
                                  textAlign: "left",
                                  fontWeight: "bold",
                                  color: "#000000",
                                  fontSize: "14px",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.05em",
                                  width: "30%",
                                }}
                              >
                                Publisher
                              </th>
                              <th
                                style={{
                                  padding: "12px 16px",
                                  textAlign: "center",
                                  fontWeight: "bold",
                                  color: "#000000",
                                  fontSize: "14px",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.05em",
                                  width: "17.5%",
                                }}
                              >
                                Opportunities
                              </th>
                              <th
                                style={{
                                  padding: "12px 16px",
                                  textAlign: "center",
                                  fontWeight: "bold",
                                  color: "#000000",
                                  fontSize: "14px",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.05em",
                                  width: "17.5%",
                                }}
                              >
                                Duration
                              </th>
                              <th
                                style={{
                                  padding: "12px 16px",
                                  textAlign: "center",
                                  fontWeight: "bold",
                                  color: "#000000",
                                  fontSize: "14px",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.05em",
                                  width: "17.5%",
                                }}
                              >
                                Conversions
                              </th>
                              <th
                                style={{
                                  padding: "12px 16px",
                                  textAlign: "center",
                                  fontWeight: "bold",
                                  color: "#000000",
                                  fontSize: "14px",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.05em",
                                  width: "17.5%",
                                }}
                              >
                                CTR
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {(pauseReportData?.publishers || []).length > 0 ? (
                              pauseReportData.publishers.map((pub, idx) => (
                                <tr
                                  key={idx}
                                  style={{ backgroundColor: "#e8e8e8" }}
                                >
                                  <td
                                    style={{
                                      padding: "12px 16px",
                                      color: "#1e293b",
                                      fontWeight: "500",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                      width: "30%",
                                      textAlign: "left",
                                      fontSize: "16px",
                                    }}
                                  >
                                    {pub.name}
                                  </td>
                                  <td
                                    style={{
                                      padding: "12px 16px",
                                      color: "#1e293b",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                      width: "17.5%",
                                      fontSize: "20px",
                                      textAlign: "center",
                                    }}
                                  >
                                    (—)
                                  </td>
                                  <td
                                    style={{
                                      padding: "12px 16px",
                                      color: "#1e293b",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                      width: "17.5%",
                                      fontSize: "20px",
                                      textAlign: "center",
                                    }}
                                  >
                                    (—)
                                  </td>
                                  <td
                                    style={{
                                      padding: "12px 16px",
                                      color: "#1e293b",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                      width: "17.5%",
                                      fontSize: "20px",
                                      textAlign: "center",
                                    }}
                                  >
                                    (—)
                                  </td>
                                  <td
                                    style={{
                                      padding: "12px 16px",
                                      color: "#1e293b",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                      width: "17.5%",
                                      fontSize: "20px",
                                      textAlign: "center",
                                    }}
                                  >
                                    (—)
                                  </td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td
                                  colSpan="5"
                                  style={{
                                    padding: "20px",
                                    textAlign: "center",
                                    color: "#64748b",
                                    backgroundColor: "#e8e8e8",
                                  }}
                                >
                                  No publisher data available
                                </td>
                              </tr>
                            )}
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
                                        range: "1-2 sec",
                                        performance: "Exceptional",
                                        interpretation:
                                          "Immediate Reaction – very strong attention & curiosity",
                                        result: "",
                                      },
                                      {
                                        range: "2.1-2.5 sec",
                                        performance: "Fast",
                                        interpretation:
                                          "Highly Engaged Viewer – strong intent",
                                        result: "2.3 sec",
                                      },
                                      {
                                        range: "4.6-6 sec",
                                        performance: "At Benchmark",
                                        interpretation:
                                          "Average Response Velocity, needed moment to act",
                                        result: "",
                                      },
                                      {
                                        range: "6.1-8 sec",
                                        performance: "Delayed",
                                        interpretation:
                                          "Limited Engagement - hesitation before action",
                                        result: "",
                                      },
                                      {
                                        range: "8.1 - 10 sec",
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
                                      fontSize: "10px",
                                      textTransform: "uppercase",
                                      letterSpacing: "0.05em",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                    }}
                                  >
                                    Total Converted QR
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
                                      color: "#1e293b",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                      whiteSpace: "nowrap",
                                    }}
                                  >
                                    10 Past 7 Days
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
                                      color: "#1e293b",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                      whiteSpace: "nowrap",
                                    }}
                                  >
                                    10 Past 7 Days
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
                                      color: "#1e293b",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                      whiteSpace: "nowrap",
                                    }}
                                  >
                                    10 Past 7 Days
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
                                Attention Spotlight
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
                      /* WALLET CONTENT */
                      <div>
                        {/* 7 Day Wallet Summary and Secured Wallet Access */}
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "1fr auto",
                            gap: "40px",
                            marginBottom: "24px",
                            alignItems: "flex-start",
                          }}
                        >
                          {/* 7 Day Wallet Summary */}
                          <div>
                            <div
                              style={{
                                display: "flex",
                                flexDirection: "row",
                                width: "100%",
                                gap: "80px",
                              }}
                            >
                              {/* TOTAL SECTION */}
                              <div
                                style={{
                                  flex: 1,
                                  display: "flex",
                                  flexDirection: "column",
                                  alignItems: "center",
                                  gap: "8px",
                                }}
                              >
                                <div
                                  style={{
                                    fontSize: "14px",
                                    fontWeight: "700",
                                    color: "#0f172a",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.05em",
                                  }}
                                >
                                  TOTAL
                                </div>
                                <div
                                  style={{
                                    display: "flex",
                                    flexDirection: "row",
                                    gap: "16px",
                                    width: "100%",
                                    justifyContent: "space-between",
                                  }}
                                >
                                  {[
                                    {
                                      label: "Pause Opportunities",
                                      value:
                                        walletSummaryData?.totalPauseOpportunities ||
                                        "[ ]",
                                    },
                                    {
                                      label: "Verified QR Conversions",
                                      value:
                                        walletSummaryData?.totalVerifiedConversions ||
                                        "[ ]",
                                    },
                                  ].map((item) => (
                                    <div
                                      key={item.label}
                                      style={{
                                        textAlign: "center",
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        gap: "2px",
                                        flex: 1,
                                      }}
                                    >
                                      <div
                                        style={{
                                          fontSize: "11px",
                                          fontWeight: "600",
                                          color: "#000000",
                                          marginBottom: "0px",
                                          textTransform: "uppercase",
                                          letterSpacing: "0.05em",
                                        }}
                                      >
                                        {item.label}
                                      </div>
                                      <div
                                        style={{
                                          fontSize: "14px",
                                          color: "#64748b",
                                          fontWeight: "500",
                                        }}
                                      >
                                        {item.value}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* AVERAGE SECTION */}
                              <div
                                style={{
                                  flex: 1,
                                  display: "flex",
                                  flexDirection: "column",
                                  alignItems: "center",
                                  gap: "8px",
                                }}
                              >
                                <div
                                  style={{
                                    fontSize: "14px",
                                    fontWeight: "700",
                                    color: "#0f172a",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.05em",
                                  }}
                                >
                                  AVERAGE
                                </div>
                                <div
                                  style={{
                                    display: "flex",
                                    flexDirection: "row",
                                    gap: "16px",
                                    width: "100%",
                                    justifyContent: "space-between",
                                  }}
                                >
                                  {[
                                    {
                                      label: "Conversion Rate",
                                      value:
                                        walletSummaryData?.averageConversionRate ||
                                        "[ ]",
                                    },
                                    {
                                      label: "Range Spend",
                                      value:
                                        walletSummaryData?.averageRangeSpend ||
                                        "[ ]",
                                    },
                                    {
                                      label: "CPVC",
                                      value:
                                        walletSummaryData?.averageCPVC || "[ ]",
                                    },
                                  ].map((item) => (
                                    <div
                                      key={item.label}
                                      style={{
                                        textAlign: "center",
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        gap: "2px",
                                        flex: 1,
                                      }}
                                    >
                                      <div
                                        style={{
                                          fontSize: "11px",
                                          fontWeight: "600",
                                          color: "#000000",
                                          marginBottom: "0px",
                                          textTransform: "uppercase",
                                          letterSpacing: "0.05em",
                                        }}
                                      >
                                        {item.label}
                                      </div>
                                      <div
                                        style={{
                                          fontSize: "14px",
                                          color: "#64748b",
                                          fontWeight: "500",
                                        }}
                                      >
                                        {item.value}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Secured Wallet Access */}
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "12px",
                            }}
                          >
                            <img
                              src="/wallet.png"
                              alt="wallet"
                              style={{
                                width: "48px",
                                height: "48px",
                                objectFit: "contain",
                                flexShrink: 0,
                              }}
                            />
                            <div>
                              <div
                                style={{
                                  fontSize: "12px",
                                  fontWeight: "800",
                                  color: "#64748b",
                                  marginBottom: "4px",
                                }}
                              >
                                Secured Wallet Access
                              </div>
                              <button
                                style={{
                                  backgroundColor: "#1e3a5f",
                                  color: "#ffffff",
                                  padding: "8px 12px",
                                  borderRadius: "4px",
                                  fontSize: "12px",
                                  fontWeight: "600",
                                  textAlign: "center",
                                  whiteSpace: "nowrap",
                                  border: "none",
                                  cursor: "pointer",
                                }}
                              >
                                Verified Access Required
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Publisher Table */}
                        <div style={{ marginTop: "20px" }}>
                          <table
                            style={{
                              width: "100%",
                              borderCollapse: "separate",
                              borderSpacing: "0 4px",
                              fontSize: "11px",
                              fontFamily:
                                "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                              tableLayout: "fixed",
                            }}
                          >
                            <thead>
                              <tr style={{ backgroundColor: "#e8e8e8" }}>
                                <th
                                  style={{
                                    padding: "6px 2px",
                                    textAlign: "left",
                                    fontWeight: "700",
                                    color: "#000000",
                                    fontSize: "6.5px",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.01em",
                                    width: "13%",
                                    paddingLeft: "6px",
                                  }}
                                >
                                  Publisher
                                </th>
                                <th
                                  style={{
                                    padding: "6px 2px",
                                    textAlign: "center",
                                    fontWeight: "700",
                                    color: "#000000",
                                    fontSize: "6.5px",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.01em",
                                    width: "10.875%",
                                  }}
                                >
                                  Pause Opportunities
                                </th>
                                <th
                                  style={{
                                    padding: "6px 2px",
                                    textAlign: "center",
                                    fontWeight: "700",
                                    color: "#000000",
                                    fontSize: "6.5px",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.01em",
                                    width: "10.875%",
                                  }}
                                >
                                  Verified QR Conversions
                                </th>
                                <th
                                  style={{
                                    padding: "6px 2px",
                                    textAlign: "center",
                                    fontWeight: "700",
                                    color: "#000000",
                                    fontSize: "6.5px",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.01em",
                                    width: "10.875%",
                                  }}
                                >
                                  Conversion Rate
                                </th>
                                <th
                                  style={{
                                    padding: "6px 2px",
                                    textAlign: "center",
                                    fontWeight: "700",
                                    color: "#000000",
                                    fontSize: "6.5px",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.01em",
                                    width: "10.875%",
                                  }}
                                >
                                  Range Spend
                                </th>
                                <th
                                  style={{
                                    padding: "6px 2px",
                                    textAlign: "center",
                                    fontWeight: "700",
                                    color: "#000000",
                                    fontSize: "6.5px",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.01em",
                                    width: "10.875%",
                                  }}
                                >
                                  CPVC
                                </th>
                                <th
                                  style={{
                                    padding: "6px 2px",
                                    textAlign: "center",
                                    fontWeight: "700",
                                    color: "#000000",
                                    fontSize: "6.5px",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.01em",
                                    width: "10.875%",
                                  }}
                                >
                                  Pending
                                </th>
                                <th
                                  style={{
                                    padding: "6px 2px",
                                    textAlign: "center",
                                    fontWeight: "700",
                                    color: "#000000",
                                    fontSize: "6.5px",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.01em",
                                    width: "10.875%",
                                  }}
                                >
                                  Last Reconciled
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {(
                                walletSummaryData?.publishers ||
                                DEFAULT_WALLET_PUBLISHERS
                              ).map((pub, idx) => (
                                <tr
                                  key={idx}
                                  style={{ backgroundColor: "#e8e8e8" }}
                                >
                                  <td
                                    style={{
                                      padding: "6px 2px",
                                      color: "#1e293b",
                                      fontWeight: "500",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                      width: "13%",
                                      paddingLeft: "6px",
                                      textAlign: "left",
                                      fontSize: "9px",
                                      display: "flex",
                                      alignItems: "center",
                                      gap: "8px",
                                    }}
                                  >
                                    {pub.name ? (
                                      <>
                                        <img
                                          src={pub.img || "/logo.png"}
                                          alt={pub.name}
                                          style={{
                                            width: "28px",
                                            height: "28px",
                                            objectFit: "contain",
                                            borderRadius: "4px",
                                            flexShrink: 0,
                                          }}
                                        />{" "}
                                        {pub.name}
                                      </>
                                    ) : null}
                                  </td>
                                  <td
                                    style={{
                                      padding: "6px 2px",
                                      color: "#1e293b",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                      width: "10.875%",
                                      fontSize: "9px",
                                      textAlign: "center",
                                      letterSpacing: "0.5em",
                                    }}
                                  >
                                    {pub.name ? "[ ]" : ""}
                                  </td>
                                  <td
                                    style={{
                                      padding: "6px 2px",
                                      color: "#1e293b",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                      width: "10.875%",
                                      fontSize: "9px",
                                      textAlign: "center",
                                      letterSpacing: "0.5em",
                                    }}
                                  >
                                    {pub.name ? "[ ]" : ""}
                                  </td>
                                  <td
                                    style={{
                                      padding: "6px 2px",
                                      color: "#1e293b",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                      width: "10.875%",
                                      fontSize: "9px",
                                      textAlign: "center",
                                      letterSpacing: "0.5em",
                                    }}
                                  >
                                    {pub.name ? "[ ]" : ""}
                                  </td>
                                  <td
                                    style={{
                                      padding: "6px 2px",
                                      color: "#1e293b",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                      width: "10.875%",
                                      fontSize: "9px",
                                      textAlign: "center",
                                      letterSpacing: "0.5em",
                                    }}
                                  >
                                    {pub.name ? "[ ]" : ""}
                                  </td>
                                  <td
                                    style={{
                                      padding: "6px 2px",
                                      color: "#1e293b",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                      width: "10.875%",
                                      fontSize: "9px",
                                      textAlign: "center",
                                      letterSpacing: "0.5em",
                                    }}
                                  >
                                    {pub.name ? "[ ]" : ""}
                                  </td>
                                  <td
                                    style={{
                                      padding: "6px 2px",
                                      color: "#1e293b",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                      width: "10.875%",
                                      fontSize: "9px",
                                      textAlign: "center",
                                      letterSpacing: "0.5em",
                                    }}
                                  >
                                    {pub.name ? "[ ]" : ""}
                                  </td>
                                  <td
                                    style={{
                                      padding: "6px 2px",
                                      color: "#1e293b",
                                      fontFamily:
                                        "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                                      backgroundColor: "#e8e8e8",
                                      width: "10.875%",
                                      fontSize: "9px",
                                      textAlign: "center",
                                      letterSpacing: "0.5em",
                                      height: "35px",
                                    }}
                                  >
                                    {pub.name ? "[ ]" : ""}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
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
                      onClick={handlePrint}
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

        {/* QR Code Video Modal */}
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
                <video
                  controls
                  autoPlay
                  style={{ maxWidth: "100%", maxHeight: "70vh" }}
                >
                  <source
                    src={
                      selectedQRCodeId === "stbks-001(S)"
                        ? stbks001SVideo
                        : qrCodeIdVideo
                    }
                    type="video/mp4"
                  />
                  Your browser does not support the video tag.
                </video>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Layout;
