import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, Bell } from "lucide-react";
import api from "../services/api";

const TopBar = ({
  onToggleSidebar,
  user,
  onQueueClick,
  isSidebarOpen,
  activeTab,
  onBack,
  selectedMetric,
  currentTime,
}) => {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState("");
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const options = { year: "numeric", month: "short", day: "numeric" };
    setCurrentDate(new Date().toLocaleDateString("en-US", options));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("ipauseads-wallet-access-verified");
    sessionStorage.removeItem("ipauseads-review-transfer-verified");
    sessionStorage.removeItem("ipauseads-addfunds-verified");
    sessionStorage.removeItem("ipauseads-transfer-locked");
    navigate("/login");
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  // Map activeTab to breadcrumb text
  const getBreadcrumbText = () => {
    // If viewing a metric detail, show the metric name
    if (selectedMetric) {
      const metricNames = {
        a2ar: "A2AR Attention to Action Rate",
        arv: "ARV Attention Response Velocity",
        aci: "ACI Attention Composite Index",
      };
      return metricNames[selectedMetric] || "Attention Assurance";
    }

    const tabMap = {
      pause: "Pause Opportunities",
      queue: "Report Builder",
      conversions: "Verified QR Conversions",
      spotlight: "Attention Assurance",
      wallet: "Wallet Reconciliation",
      guide: "Guide & Insights",
      settings: "Settings",
    };
    return tabMap[activeTab] || null;
  };

  return (
    <>
      <header className="topbar">
        <div className="topbar-left">
          <button className="toggle-btn" onClick={onToggleSidebar}>
            <Menu size={24} />
          </button>
          <div className="topbar-logo-text">
            <img
              src="/logo.png"
              alt="iPause Ads"
              style={{ height: "80px", width: "auto" }}
            />
          </div>
        </div>

        <div className="topbar-center" style={{ paddingLeft: "220px" }}>
          <div className="topbar-title-wrapper">
            {currentTime && (
              <div className="topbar-last-updated">
                <span className="topbar-last-updated-label">LIVE UPDATES</span>
                <span className="topbar-last-updated-time">
                  {currentTime} EST
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="topbar-right">
          <span className="user-greeting">
            Welcome,{" "}
            <span style={{ fontWeight: 700 }}>
              {(user?.fullName || "User").split(" ")[0]}
            </span>
          </span>
          <div className="notification-bell">
            <Bell size={20} />
            <span className="bell-badge">1</span>
          </div>
          <button
            onClick={handleLogout}
            className="logout-link"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
            }}
          >
            [ Log Out ]
          </button>
        </div>
      </header>
      <div className="yellow-accent-bar"></div>
      <div className="breadcrumb-bar" style={{ left: isSidebarOpen ? '260px' : '0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', position: 'relative', gap: 'clamp(4px, 2vw, 24px)' }}>
          <div style={{ fontSize: 'clamp(12px, 2.2vw, 15px)', fontWeight: '700', color: '#ffffff', letterSpacing: '0.5px', textAlign: 'center', flex: 1 }}>
            {getBreadcrumbText()}
          </div>
          <div
            className="breadcrumb-actions"
            style={{
              display: "flex",
              gap: "3px",
              alignItems: "center",
              flexShrink: 0,
            }}
          >
            <button className="breadcrumb-btn back-btn" onClick={handleBack}>
              <span>⇦</span> Back
            </button>
            <button className="breadcrumb-btn queue-btn" onClick={onQueueClick}>
              Add to Report
            </button>
            <button
              className="breadcrumb-btn help-btn"
              onClick={() => navigate("/guide")}
            >
              <span>?</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default TopBar;
