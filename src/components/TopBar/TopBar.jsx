import React, { useState, useEffect, useLayoutEffect, useRef, useContext } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../../services/api";
import { QueueContext } from "../../context/QueueContext";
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
  const { setSelectedMetric, setOnBackCallback, setSelectedDate, breadcrumbOverride, unreadNotificationCount, setUnreadNotificationCount, setHasUnreadNotifications, conversionsPage, setConversionsPage, conversionsTotalPages, conversionsPageCount, totalScansCount, todayScansCount, conversionsTotalCount, setCurrentView, currentView } = useContext(QueueContext);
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
      } catch (err) {
        console.error("Failed to load unread notification count:", err);
      }
    };

    loadUnreadCount();
    const interval = setInterval(loadUnreadCount, 5000);
    return () => clearInterval(interval);
  }, [setUnreadNotificationCount, setHasUnreadNotifications]);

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
    } else if (selectedMetric) {
      setSelectedMetric(null);
      setOnBackCallback(null);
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
        className={`breadcrumb-bar${activeTab === "conversions" && !breadcrumbOverride ? " breadcrumb-bar-conversions" : ""}`}
        style={{
          left: "0",
          right: "0",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          className={`breadcrumb-bar-inner${activeTab === "conversions" && !breadcrumbOverride ? " breadcrumb-bar-inner-conversions" : ""}`}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            gap: "12px",
            position: "relative",
          }}
        >
          <div className="breadcrumb-left-controls">
            <button
              type="button"
              className="breadcrumb-toggle-btn breadcrumb-tip"
              onClick={onToggleSidebar}
            >
              <img src="/menu.png" alt="Menu" className="breadcrumb-toggle-img" />
              <span className="breadcrumb-tooltip">LEDGER MENU</span>
            </button>
            <div className="breadcrumb-date-wrapper" ref={calendarRef}>
              <button
                type="button"
                className="breadcrumb-date-btn"
                onClick={() => setCalendarOpen(!calendarOpen)}
              >
                <span className="breadcrumb-tip breadcrumb-search-tip">
                  <img
                    src="/calendar.png"
                    alt="Calendar"
                    className="breadcrumb-calendar-img"
                  />
                  <span className="breadcrumb-tooltip">SEARCH</span>
                </span>
                <span className="breadcrumb-date-text">{currentDate}</span>
              </button>
              {calendarOpen && (
                <div className="calendar-dropdown">
                  <div className="calendar-header">
                    <button className="calendar-nav" onClick={prevMonth}>
                      ‹
                    </button>
                    <span className="calendar-month-year">
                      {monthNames[viewMonth]} {viewYear}
                    </span>
                    <button className="calendar-nav" onClick={nextMonth}>
                      ›
                    </button>
                  </div>
                  <div className="calendar-weekdays">
                    {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                      <div key={d} className="calendar-weekday">
                        {d}
                      </div>
                    ))}
                  </div>
                  <div className="calendar-grid">
                    {calendarDays.map((day, i) => (
                      <button
                        key={i}
                        className={`calendar-day${isSameDay(day) ? " selected" : ""}${isToday(day) ? " today" : ""}`}
                        disabled={!day}
                        onClick={() => day && pickDate(day)}
                      >
                        {day || ""}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          {activeTab === "conversions" && !breadcrumbOverride ? (
            <div className="breadcrumb-text breadcrumb-conversions">
              {/* Screenshot order: Back → Last N of M → Next 10 → View All → Add to Report */}
              <button
                type="button"
                className="breadcrumb-btn back-btn"
                onClick={handleBack}
                aria-label="Back"
              >
                <img src="/back.png" alt="Back" className="breadcrumb-btn-img" />
              </button>
              <div
                className="breadcrumb-verified-banner"
                aria-label={`Last ${conversionsPageCount} of ${(conversionsTotalCount || todayScansCount).toLocaleString()} Verified Conversions`}
              >
                <img
                  src="/verifiedconversions.png"
                  alt=""
                  className="breadcrumb-verified-banner-img"
                />
                <span className="breadcrumb-verified-n">
                  {conversionsPageCount}
                </span>
                <span className="breadcrumb-verified-m">
                  {(conversionsTotalCount || todayScansCount).toLocaleString()}
                </span>
              </div>
              <button
                type="button"
                className="breadcrumb-next"
                onClick={() => {
                  if (!setConversionsPage) return;
                  setConversionsPage((prev) => {
                    const current = prev || 1;
                    const total = Math.max(1, conversionsTotalPages || 1);
                    return current >= total ? 1 : current + 1;
                  });
                }}
                aria-label="Next page"
              >
                <img src="/next.png" alt="Next 10" />
              </button>
              <button
                type="button"
                className="breadcrumb-search1"
                onClick={() => {
                  setHoverTip(null);
                  setCurrentView("SETTLEMENT_DETAIL");
                }}
                onMouseEnter={(e) =>
                  showDetailTip(
                    e,
                    "View All Verified Conversions",
                    "View all verified conversions beyond the past 10 for the day",
                    "below"
                  )
                }
                onMouseLeave={() => setHoverTip(null)}
                aria-label="View All Verified Conversions"
              >
                <img src="/search1.png" alt="View All Verified Conversions" />
              </button>
              <button
                type="button"
                className="breadcrumb-btn queue-btn"
                onClick={(e) => {
                  setHoverTip(null);
                  if (onQueueClick) onQueueClick(e);
                }}
                onMouseEnter={(e) =>
                  showDetailTip(
                    e,
                    "ADD TO REPORT",
                    "Captures this screen as a printable image for your custom report",
                    "below"
                  )
                }
                onMouseLeave={() => setHoverTip(null)}
                aria-label="Add to Report"
              >
                <img src="/addtoreport.png" alt="Add to Report" className="breadcrumb-btn-img" />
              </button>
            </div>
          ) : (
            <div
              className="breadcrumb-text"
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                transform: "translate(-50%, -50%)",
              }}
            >
              {breadcrumbText && (
                <span
                  style={{
                    fontSize: (breadcrumbOverride || activeTab !== "conversions") ? "clamp(16px, 2.5vw, 20px)" : "clamp(11px, 1.8vw, 13px)",
                    fontWeight: "700",
                    color: isPlainBlueTitle ? "#1b4e7e" : "#ffffff",
                    letterSpacing: breadcrumbText === "Ledger Overview" ? "0.3px" : "0.5px",
                    lineHeight: 1.2,
                    backgroundColor: isPlainBlueTitle ? "transparent" : "#a0a6ad",
                    padding: isPlainBlueTitle ? "0" : "10px 22px",
                    cursor:
                      breadcrumbText === "Attention Assurance" ? "help" : "default",
                  }}
                  onMouseEnter={
                    breadcrumbText === "Attention Assurance"
                      ? (e) =>
                          showDetailTip(
                            e,
                            "Attention Assurance",
                            "Provides three metrics on attention performance in relation to QR code conversions"
                          )
                      : undefined
                  }
                  onMouseLeave={
                    breadcrumbText === "Attention Assurance"
                      ? () => setHoverTip(null)
                      : undefined
                  }
                >
                  {breadcrumbText}
                </span>
              )}
            </div>
          )}
          <div
            className="breadcrumb-actions"
            style={{
              display: "flex",
              gap: "12px",
              alignItems: "center",
              marginLeft: "auto",
              marginRight: "24px",
            }}
          >
            {location.pathname !== "/dashboard" &&
              !(activeTab === "conversions" && !breadcrumbOverride) && (
            <div className="breadcrumb-actions-main">
            <button className="breadcrumb-btn back-btn" onClick={handleBack} aria-label="Back">
              <img src="/back.png" alt="Back" className="breadcrumb-btn-img" />
            </button>
            <button
              className="breadcrumb-btn queue-btn"
              onClick={(e) => {
                setHoverTip(null);
                if (onQueueClick) onQueueClick(e);
              }}
              aria-label="Add to Report"
            >
              <img src="/addtoreport.png" alt="Add to Report" className="breadcrumb-btn-img" />
            </button>
            </div>
            )}
            <div
              className="breadcrumb-bell breadcrumb-tip"
              onClick={() => navigate({ pathname: "/messages", search: "" })}
            >
              <img
                src="/bell.png"
                alt="Messages"
                className="breadcrumb-icon"
              />
              {unreadNotificationCount > 0 && (
                <span className="breadcrumb-bell-badge">
                  {unreadNotificationCount}
                </span>
              )}
              <span className="breadcrumb-tooltip">MESSAGES</span>
            </div>
            <div
              className="breadcrumb-tip"
              onClick={() => navigate("/system-health")}
            >
              <img
                src="/syshealth.png"
                alt="System Health"
                className="breadcrumb-icon"
              />
              <span className="breadcrumb-tooltip">SYSTEM HEALTH</span>
            </div>
            <div
              className="breadcrumb-tip"
              onClick={() => navigate("/guide")}
            >
              <img
                src="/guideinsight.png"
                alt="Guide & Insights"
                className="breadcrumb-icon"
              />
              <span className="breadcrumb-tooltip breadcrumb-tooltip-end">GUIDE & INSIGHTS</span>
            </div>
            {location.pathname === "/dashboard" && (
            <button
              type="button"
              className="breadcrumb-asterisk"
              onClick={() => {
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
              aria-label="Post a message"
            >
              <span className="breadcrumb-dot" />
            </button>
            )}
          </div>
        </div>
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
