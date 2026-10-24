import React, { useState, useEffect, useLayoutEffect, useRef, useContext } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../../services/api";
import { QueueContext } from "../../context/QueueContext";
import { hasUnreadAccountNotification } from "../../utils/accountProfileUpdate";
import ConversionsToolbar from "./ConversionsToolbar";
import StandardToolbar from "./StandardToolbar";
import "./TopBar.css";

const TopBar = ({
  onToggleSidebar,
  user,
  onQueueClick,
  isSidebarOpen,
  activeTab,
  onBack,
  selectedMetric,
  currentTime,
  selectedDate,
  onDateChange,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setSelectedMetric, setOnBackCallback, setSelectedDate, breadcrumbOverride, unreadNotificationCount, setUnreadNotificationCount, setHasUnreadNotifications, setShowAccountProfileUpdate, conversionsPage, setConversionsPage, conversionsTotalPages, conversionsPageCount, totalScansCount, todayScansCount, conversionsTotalCount, setCurrentView, currentView } = useContext(QueueContext);
  const today = new Date();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [hoverTip, setHoverTip] = useState(null);
  const calendarRef = useRef(null);
  const hoverTipRef = useRef(null);
  const READ_KEY = "messageCenterReadIds";

  const showDetailTip = (e, title, body, placement = "above") => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHoverTip({
      title,
      body,
      placement,
      top: placement === "below" ? rect.bottom + 10 : rect.top - 14,
      anchorX: rect.left + rect.width / 2,
    });
  };

  useLayoutEffect(() => {
    const el = hoverTipRef.current;
    if (!hoverTip || !el) return;
    const pad = 16;
    const vw = document.documentElement.clientWidth;
    const width = el.offsetWidth;
    let left = hoverTip.anchorX - width / 2;
    if (left + width > vw - pad) left = vw - pad - width;
    if (left < pad) left = pad;
    el.style.left = `${Math.round(left)}px`;
    el.style.right = "auto";
    el.style.transform =
      hoverTip.placement === "below" ? "translateY(0)" : "translateY(-100%)";
  }, [hoverTip]);

  useEffect(() => {
    setHoverTip(null);
  }, [currentView, activeTab, location.pathname, breadcrumbOverride, selectedMetric]);

  useEffect(() => {
    const loadUnreadCount = async () => {
      try {
        const res = await api.get("/api/notifications", { params: { limit: 200, type: "message" } });
        const items = Array.isArray(res.data?.notifications) ? res.data.notifications : [];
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
        const count = items.filter((n) => {
          const id = n._id || n.id;
          return !n.read && !readIds.has(id) && !readIds.has(String(id));
        }).length;
        setUnreadNotificationCount(count);
        setHasUnreadNotifications(count > 0);
        setShowAccountProfileUpdate(hasUnreadAccountNotification(items, readIds));
      } catch (err) {
        console.error("Failed to load unread notification count:", err);
      }
    };

    loadUnreadCount();
    const interval = setInterval(loadUnreadCount, 5000);
    return () => clearInterval(interval);
  }, [setUnreadNotificationCount, setHasUnreadNotifications, setShowAccountProfileUpdate]);

  const formatDate = (d) => {
    const mm = d.getMonth() + 1;
    const dd = d.getDate();
    const yyyy = d.getFullYear();
    return `${mm}/${dd}/${yyyy}`;
  };

  const currentDate = formatDate(selectedDate || today);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!calendarOpen) return;
    const handleCalClickOutside = (e) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target)) {
        setCalendarOpen(false);
      }
    };
    document.addEventListener("mousedown", handleCalClickOutside);
    return () => document.removeEventListener("mousedown", handleCalClickOutside);
  }, [calendarOpen]);

  const [viewMonth, setViewMonth] = useState(
    (selectedDate || today).getMonth(),
  );
  const [viewYear, setViewYear] = useState(
    (selectedDate || today).getFullYear(),
  );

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
    if (onDateChange) {
      onDateChange(d);
    }
    setCalendarOpen(false);
  };

  const isSameDay = (day) =>
    day &&
    viewYear === (selectedDate || today).getFullYear() &&
    viewMonth === (selectedDate || today).getMonth() &&
    day === (selectedDate || today).getDate();

  const isToday = (day) => {
    const t = new Date();
    return (
      day &&
      viewYear === t.getFullYear() &&
      viewMonth === t.getMonth() &&
      day === t.getDate()
    );
  };

  const handleLogout = () => {
    if (setSelectedDate) setSelectedDate(new Date());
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
      return;
    }
    if (selectedMetric) {
      setSelectedMetric(null);
      setOnBackCallback(null);
      return;
    }
    // Explicit fallbacks — avoid brittle history(-1) on wallet/funds flow
    const path = location.pathname;
    if (path === "/review-transfer") {
      navigate("/add-funds");
    } else if (path === "/add-funds") {
      navigate("/wallet-activity");
    } else if (path === "/wallet-activity") {
      navigate("/dashboard");
    } else {
      navigate(-1);
    }
  };

  const getBreadcrumbText = () => {
    if (breadcrumbOverride) return breadcrumbOverride;

    if (selectedMetric && activeTab === "spotlight") {
      const metricNames = {
        a2ar: "A2AR Attention to Action Rate",
        arv: "ARV Attention Response Velocity",
        aci: "ACI Attention Composite Index",
      };
      return metricNames[selectedMetric] || "Attention Assurance";
    }

    if (!activeTab && location.pathname === "/dashboard") {
      return "Ledger Overview";
    }

    const tabMap = {
      pause: "Pause Opportunities",
      queue: "Report Builder",
      conversions: "Verified QR Conversions",
      spotlight: "Attention Assurance",
      wallet: "Wallet Reconciliation",
      addfunds: "Ad Funds",
      reviewtransfer: "Review Transfer",
      guide: "Guide & Insights",
      settings: "Settings",
      systemhealth: "System Health Analysis",
    };
    return tabMap[activeTab] || null;
  };

  const breadcrumbText = getBreadcrumbText();
  const isPlainBlueTitle =
    breadcrumbOverride === "Verification Overview" ||
    activeTab === "spotlight" ||
    activeTab === "wallet" ||
    breadcrumbText === "Ledger Overview";

  const isDashboardPage = location.pathname === "/dashboard";

  return (
    <>
      <header className={`topbar${isDashboardPage ? " topbar-dashboard" : ""}`}>
        {!isDashboardPage && (
          <video className="topbar-bg-video" autoPlay loop muted playsInline>
            <source src="/background.mp4" type="video/mp4" />
          </video>
        )}
        <div className="topbar-left">
          <div className="topbar-logo-text">
            <img
              src="/logo.png"
              alt="iPause Ads"
              style={{ height: "80px", width: "auto" }}
            />
          </div>
        </div>

        <div
          className="topbar-center"
          style={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
          }}
        >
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
      <div
        className={`breadcrumb-bar breadcrumb-bar-coded${activeTab === "conversions" && !breadcrumbOverride ? " breadcrumb-bar-conversions" : ""}`}
        style={{
          left: "0",
          right: "0",
          display: "flex",
          justifyContent: "center",
        }}
      >
        {activeTab === "conversions" && !breadcrumbOverride ? (
          <div className="breadcrumb-bar-inner breadcrumb-bar-inner-conversions cnv-toolbar-wrap">
            <ConversionsToolbar
              currentDate={currentDate}
              calendarOpen={calendarOpen}
              setCalendarOpen={setCalendarOpen}
              calendarRef={calendarRef}
              calendarDays={calendarDays}
              monthNames={monthNames}
              viewMonth={viewMonth}
              viewYear={viewYear}
              prevMonth={prevMonth}
              nextMonth={nextMonth}
              isSameDay={isSameDay}
              isToday={isToday}
              pickDate={pickDate}
              shown={Math.max(
                conversionsPageCount || 0,
                Math.min((conversionsPage || 1) * 10, conversionsTotalCount || todayScansCount || 0),
              )}
              total={(conversionsTotalCount || todayScansCount || 0).toLocaleString()}
              step={10}
              fontSize={13}
              unreadNotificationCount={unreadNotificationCount}
              onMenu={onToggleSidebar}
              onBack={handleBack}
              onNext={() => {
                if (!setConversionsPage) return;
                setConversionsPage((prev) => {
                  const current = prev || 1;
                  const totalPages = Math.max(1, conversionsTotalPages || 1);
                  return current >= totalPages ? 1 : current + 1;
                });
              }}
              onViewAll={() => setCurrentView("SETTLEMENT_DETAIL")}
              onAddToReport={(e) => {
                if (onQueueClick) onQueueClick(e);
              }}
              onNotifications={() => navigate({ pathname: "/messages", search: "" })}
              onMonitor={() => navigate("/system-health")}
              onHelp={() => navigate("/guide")}
              showDetailTip={showDetailTip}
              setHoverTip={setHoverTip}
            />
          </div>
        ) : (
          <div className="breadcrumb-bar-inner std-toolbar-wrap">
            <StandardToolbar
              currentDate={currentDate}
              calendarOpen={calendarOpen}
              setCalendarOpen={setCalendarOpen}
              calendarRef={calendarRef}
              calendarDays={calendarDays}
              monthNames={monthNames}
              viewMonth={viewMonth}
              viewYear={viewYear}
              prevMonth={prevMonth}
              nextMonth={nextMonth}
              isSameDay={isSameDay}
              isToday={isToday}
              pickDate={pickDate}
              breadcrumbText={breadcrumbText}
              isPlainBlueTitle={isPlainBlueTitle}
              showDetailTip={showDetailTip}
              setHoverTip={setHoverTip}
              fontSize={13}
              unreadNotificationCount={unreadNotificationCount}
              showBackAndReport={location.pathname !== "/dashboard"}
              showComposeAsterisk={location.pathname === "/dashboard"}
              onMenu={onToggleSidebar}
              onBack={handleBack}
              onAddToReport={(e) => {
                if (onQueueClick) onQueueClick(e);
              }}
              onNotifications={() => navigate({ pathname: "/messages", search: "" })}
              onMonitor={() => navigate("/system-health")}
              onHelp={() => navigate("/guide")}
              onCompose={() => {
                try {
                  sessionStorage.removeItem("messageCenterComposeIdle");
                } catch {
                  /* ignore */
                }
                navigate(
                  { pathname: "/messages", search: "?compose=1" },
                  { state: { composeNonce: Date.now() } },
                );
              }}
            />
          </div>
        )}
      </div>
      {hoverTip &&
        createPortal(
          <div
            ref={hoverTipRef}
            className="breadcrumb-tooltip-portal"
            role="tooltip"
            style={{
              top: hoverTip.top,
              left: 0,
              border: "2px solid #000000",
              maxWidth: "calc(100vw - 32px)",
            }}
          >
            <div className="breadcrumb-tooltip-portal-title">{hoverTip.title}</div>
            <div className="breadcrumb-tooltip-portal-body">{hoverTip.body}</div>
          </div>,
          document.body
        )}
    </>
  );
};

export default TopBar;
