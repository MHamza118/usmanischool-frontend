import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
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
  LayoutDashboard
} from "lucide-react";
import './Sidebar.css';

const Sidebar = ({ isOpen, onNavClick }) => {
  const { queueCount, showLedger } = useContext(QueueContext);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const navigate = useNavigate();

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleNavClick = () => {
    // Close sidebar on mobile after navigation
    if (isMobile && onNavClick) {
      onNavClick();
    }
  };
  const navItems = [
    { name: "Performance Ledger", path: "/dashboard", icon: <img src="/lodger.svg" alt="Performance Ledger" style={{ width: 20, height: 20 }} /> },
    { name: "Report Builder", path: "/queue", icon: <img src="/reportbuilder.svg" alt="Report Builder" style={{ width: 20, height: 20 }} />, badge: queueCount.toString() },
    { name: "Message Center", path: "/messages", icon: <MessageSquare size={20} />, badge: "1" },
    { name: "divider", type: "divider" },
    { name: "Pause Opportunities", path: "/pause-opportunities", icon: <PauseCircle size={20} /> },
    { name: "Verified QR Engagements", path: "/verified-engagements", icon: <QrCode size={20} /> },
    { name: "Attention Spotlight", path: "/spotlight", icon: <Target size={20} /> },
    { name: "Your Wallet", path: "/wallet-activity", icon: <Wallet size={20} /> },
    { name: "divider", type: "divider" },
    { name: "Guide & Insights", path: "/guide", icon: <HelpCircle size={20} /> },
    { name: "Account Profile", path: "/account-profile", icon: <UserCircle size={20} /> },
  ];

  return (
    <aside className={`sidebar ${!isOpen ? "collapsed" : ""}`}>
      <div className="sidebar-wrapper">
        <nav className="sidebar-nav">
          {navItems.map((item, index) => {
            if (item.type === "divider") {
              return <div key={`divider-${index}`} className="sidebar-divider" />;
            }
            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
                onClick={handleNavClick}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-text">{item.name}</span>
                {item.badge && <span className="nav-badge">{item.badge}</span>}
              </NavLink>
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
