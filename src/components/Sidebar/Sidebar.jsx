import React from "react";
import { createPortal } from "react-dom";
import { NavLink } from "react-router-dom";
import { useContext, useState, useEffect, useLayoutEffect, useRef } from "react";
import { QueueContext } from "../../context/QueueContext";
import {
  PauseCircle,
  QrCode,
  Target,
  Wallet,
  UserCircle,
} from "lucide-react";
import { clampFixedTooltip } from "../../utils/tooltipPosition";
import "./Sidebar.css";

const Sidebar = ({ isOpen, onNavClick }) => {
  const { showLedger } = useContext(QueueContext);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [isFirstTime, setIsFirstTime] = useState(true);
  const [activeTip, setActiveTip] = useState(null);
  const tipRef = useRef(null);

  useEffect(() => {
    const firstTimeFlag = localStorage.getItem("isFirstTimeUser");
    setIsFirstTime(firstTimeFlag === null || firstTimeFlag === "true");
  }, []);

  useLayoutEffect(() => {
    if (!activeTip || activeTip._clamped || !tipRef.current) return;
    const next = clampFixedTooltip(tipRef.current, activeTip, {
      placement: "right",
    });
    setActiveTip((prev) =>
      prev
        ? { ...prev, left: next.left, top: next.top, _clamped: true }
        : prev
    );
  }, [activeTip]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!isOpen) setActiveTip(null);
  }, [isOpen]);

  const handleNavClick = () => {
    if (isMobile && onNavClick) {
      onNavClick();
    }
  };

  const handleFirstTimeItemClick = () => {
    localStorage.setItem("isFirstTimeUser", "false");
    setIsFirstTime(false);
  };

  const navItems = [
    {
      name: "Performance Ledger Agenda",
      path: "/dashboard",
      icon: (
        <img
          src="/lodger.svg"
          alt="Performance Ledger Agenda"
          style={{ width: 20, height: 20 }}
        />
      ),
    },
    {
      name: "Executive Summary",
      path: "/executive-summary",
      variant: "executive",
      tipTitle: "EXECUTIVE SUMMARY",
      tipBody:
        "Shows Verified Conversions, Attention Performance, and Wallet Activity at-a-glance",
    },
    { name: "divider", type: "divider" },
    {
      name: "Verified Conversions",
      path: "/verified-engagements",
      icon: <QrCode size={20} />,
      number: !isFirstTime ? 1 : null,
      tipTitle: "VERIFIED CONVERSIONS",
      tipBody: "Are valid QR scans matched to a publisher's timestamp",
    },
    {
      name: "Attention Assurance",
      path: "/spotlight",
      icon: <Target size={20} />,
      number: !isFirstTime ? 2 : null,
      tipTitle: "ATTENTION ASSURANCE",
      tipBody:
        "Provides three metrics on attention performance relation to QR code conversion",
    },
    {
      name: "Wallet Reconciliation",
      path: "/wallet-activity",
      icon: <Wallet size={20} />,
      number: !isFirstTime ? 3 : null,
      tipTitle: "WALLET RECONCILIATION",
      tipBody:
        "Matches verified QR scans to charges, wallet balances and publisher payments.",
    },
    { name: "divider", type: "divider" },
    {
      name: "Account Profile",
      path: "/account-profile",
      icon: <UserCircle size={20} />,
      variant: "account",
      number: isFirstTime ? 1 : null,
      tipTitle: "ACCOUNT PROFILE",
      tipBody:
        "Allows users to update their profile details for access clearance and iPause messaging.",
    },
  ];

  return (
    <aside
      className={`sidebar ${!isOpen ? "collapsed" : ""}`}
    >
      <div className="sidebar-wrapper">
        <nav className="sidebar-nav">
          {navItems.map((item, index) => {
            if (item.type === "divider") {
              return (
                <div key={`divider-${index}`} className="sidebar-divider" />
              );
            }
            return (
              <div
                key={item.name}
                className="sidebar-nav-item"
                onMouseEnter={(e) => {
                  if (!item.tipTitle || !item.tipBody || !isOpen) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  setActiveTip({
                    title: item.tipTitle,
                    body: item.tipBody,
                    top: rect.top + rect.height / 2,
                    left: rect.right + 12,
                    triggerLeft: rect.left,
                    _clamped: false,
                  });
                }}
                onMouseLeave={() => setActiveTip(null)}
              >
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `nav-item${item.variant === "executive" ? " nav-item-executive" : ""}${item.variant === "account" ? " nav-item-account" : ""}${isActive ? " active" : ""}`
                  }
                  onClick={() => {
                    handleNavClick();
                    setActiveTip(null);
                    if (item.firstTimeNumber) {
                      handleFirstTimeItemClick();
                    }
                  }}
                >
                  {item.variant === "executive" ? (
                    <>
                      <span className="nav-text">{item.name}</span>
                      <img
                        src="/executivesummary.png"
                        alt="Executive Summary"
                        className="nav-exec-img"
                      />
                    </>
                  ) : item.variant === "account" ? (
                    <>
                      <span className="nav-account-row">
                        <span className="nav-icon">{item.icon}</span>
                        <span className="nav-text">{item.name}</span>
                        <img
                          src="/current.png"
                          alt="Current"
                          className="nav-account-btn"
                        />
                      </span>
                      <img
                        src="/update.png"
                        alt="Update"
                        className="nav-account-btn nav-account-update"
                      />
                    </>
                  ) : (
                    <>
                      <span className="nav-icon">{item.icon}</span>
                      <span className="nav-text">{item.name}</span>
                      {item.badge && (
                        <span className="nav-badge">{item.badge}</span>
                      )}
                    </>
                  )}
                </NavLink>
                {item.number !== null && item.number !== undefined && (
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      `nav-number-chevron ${isActive ? "active" : ""}`
                    }
                  >
                    <img
                      src={`/arrow${item.number}.png`}
                      alt="arrow"
                      className="nav-arrow-img"
                    />
                  </NavLink>
                )}
              </div>
            );
          })}
        </nav>
        {showLedger && (
          <div className="sidebar-ledger-section">
            <div className="ledger-bracket"></div>
            <div className="ledger-text">Select a Ledger</div>
          </div>
        )}
      </div>
      <div className="sidebar-bottom-divider"></div>
      {activeTip &&
        createPortal(
          <div
            ref={tipRef}
            className="sidebar-tooltip sidebar-tooltip-fixed"
            role="tooltip"
            style={{
              top: activeTip.top,
              left: activeTip.left,
              border: "1px solid #000000",
            }}
          >
            <div className="sidebar-tooltip-title">{activeTip.title}</div>
            <div className="sidebar-tooltip-body">{activeTip.body}</div>
          </div>,
          document.body
        )}
    </aside>
  );
};

export default Sidebar;
