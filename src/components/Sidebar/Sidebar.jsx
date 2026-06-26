import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useContext, useState, useEffect } from "react";
import { QueueContext } from "../../context/QueueContext";
import {
  MessageSquare,
  PauseCircle,
  QrCode,
  Target,
  Wallet,
  HelpCircle,
  UserCircle,
  ArrowBigLeft,
} from "lucide-react";
import "./Sidebar.css";

const Sidebar = ({ isOpen, onNavClick }) => {
  const { queueCount, showLedger } = useContext(QueueContext);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [isFirstTime, setIsFirstTime] = useState(true);
  const location = useLocation();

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
      name: "Report Builder",
      path: "/queue",
      icon: (
        <img
          src="/reportbuilder.svg"
          alt="Report Builder"
          style={{ width: 20, height: 20 }}
        />
      ),
      badge: queueCount.toString(),
    },
    {
      name: "Message Center",
      path: "/messages",
      icon: <MessageSquare size={20} />,
      badge: "1",
    },
    { name: "divider", type: "divider" },
    {
      name: "Pause Opportunities",
      path: "/pause-opportunities",
      icon: <PauseCircle size={20} />,
      number: !isFirstTime ? 1 : null,
    },
    {
      name: "Verified Conversions",
      path: "/verified-engagements",
      icon: <QrCode size={20} />,
      number: !isFirstTime ? 2 : null,
    },
    {
      name: "Attention Spotlight",
      path: "/spotlight",
      icon: <Target size={20} />,
      number: !isFirstTime ? 3 : null,
    },
    {
      name: "Your Wallet",
      path: "/wallet-activity",
      icon: <Wallet size={20} />,
      number: !isFirstTime ? 4 : null,
    },
    { name: "divider", type: "divider" },
    {
      name: "Guide & Insights",
      path: "/guide",
      icon: <HelpCircle size={20} />,
      number: isFirstTime ? 2 : null,
    },
    {
      name: "Account Profile",
      path: "/account-profile",
      icon: <UserCircle size={20} />,
      number: isFirstTime ? 1 : null,
    },
  ];

  return (
    <aside
      className={`sidebar ${!isOpen ? "collapsed" : ""}`}
      style={{ overflow: "visible" }}
    >
      <div className="sidebar-wrapper" style={{ overflow: "visible" }}>
        <nav
          className="sidebar-nav"
          style={{ position: "relative", overflow: "visible" }}
        >
          {navItems.map((item, index) => {
            if (item.type === "divider") {
              return (
                <div key={`divider-${index}`} className="sidebar-divider" />
              );
            }
            return (
              <div
                key={item.name}
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  width: "100%",
                  overflow: "visible",
                }}
              >
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `nav-item ${isActive ? "active" : ""}`
                  }
                  onClick={() => {
                    handleNavClick();
                    if (item.firstTimeNumber) {
                      handleFirstTimeItemClick();
                    }
                  }}
                  style={{ flex: 1 }}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-text">{item.name}</span>
                  {item.badge && (
                    <span className="nav-badge">{item.badge}</span>
                  )}
                </NavLink>
                {item.number !== null && item.number !== undefined && (
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      `nav-number-chevron ${isActive ? "active" : ""}`
                    }
                  >
                    <ArrowBigLeft size={32} strokeWidth={1.5} />
                    <span className="chevron-number">{item.number}</span>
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
