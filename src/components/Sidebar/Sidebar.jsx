import React from "react";
import { NavLink } from "react-router-dom";
import { useContext, useState, useEffect } from "react";
import { QueueContext } from "../../context/QueueContext";
import {
  PauseCircle,
  QrCode,
  Target,
  Wallet,
  UserCircle,
} from "lucide-react";
import "./Sidebar.css";

const Sidebar = ({ isOpen, onNavClick }) => {
  const { showLedger } = useContext(QueueContext);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [isFirstTime, setIsFirstTime] = useState(true);

  useEffect(() => {
    const firstTimeFlag = localStorage.getItem("isFirstTimeUser");
    setIsFirstTime(firstTimeFlag === null || firstTimeFlag === "true");
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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
    },
    { name: "divider", type: "divider" },
    // {
    //   name: "Pause Opportunities",
    //   path: "/pause-opportunities",
    //   icon: <PauseCircle size={20} />,
    //   number: !isFirstTime ? 1 : null,
    // },
    {
      name: "Verified Conversions",
      path: "/verified-engagements",
      icon: <QrCode size={20} />,
      number: !isFirstTime ? 1 : null,
    },
    {
      name: "Attention Assurance",
      path: "/spotlight",
      icon: <Target size={20} />,
      number: !isFirstTime ? 2 : null,
    },
    {
      name: "Wallet Reconciliation",
      path: "/wallet-activity",
      icon: <Wallet size={20} />,
      number: !isFirstTime ? 3 : null,
    },
    { name: "divider", type: "divider" },
    {
      name: "Account Profile",
      path: "/account-profile",
      icon: <UserCircle size={20} />,
      variant: "account",
      number: isFirstTime ? 1 : null,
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
              >
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `nav-item${item.variant === "executive" ? " nav-item-executive" : ""}${item.variant === "account" ? " nav-item-account" : ""}${isActive ? " active" : ""}`
                  }
                  onClick={() => {
                    handleNavClick();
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
    </aside>
  );
};

export default Sidebar;
