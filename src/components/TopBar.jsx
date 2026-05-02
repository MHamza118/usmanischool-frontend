import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, Bell } from "lucide-react";
import api from "../services/api";

const TopBar = ({ onToggleSidebar, user, onQueueClick, isSidebarOpen, activeTab }) => {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState("");

  useEffect(() => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    setCurrentDate(new Date().toLocaleDateString('en-US', options));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleBack = () => {
    navigate(-1);
  };

  // Map activeTab to breadcrumb text
  const getBreadcrumbText = () => {
    const tabMap = {
      'pause': 'Pause Opportunities',
      'queue': 'Report Builder',
      'conversions': 'Verified QR Engagement',
      'spotlight': 'Attention Spotlight',
      'wallet': 'Your Wallet',
      'guide': 'Guide & Insights',
      'settings': 'Settings'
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
            <span className="logo-icon">ii</span>
            <span className="logo-text">iPause Ads</span>
          </div>
        </div>

        <div className="topbar-center">
          <div className="topbar-title-wrapper">
            <h1 className="topbar-title">Performance Ledger</h1>
            <span className="topbar-date">{currentDate}</span>
          </div>
        </div>

        <div className="topbar-right">
          <span className="user-greeting">
            Welcome, <span style={{ fontWeight: 700 }}>{(user?.fullName || 'User').split(' ')[0]}</span>
          </span>
          <div className="notification-bell">
            <Bell size={20} />
            <span className="bell-badge">1</span>
          </div>
          <button 
            onClick={handleLogout} 
            className="logout-link"
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
          >
            [ Log Out ]
          </button>
        </div>
      </header>
      <div className="yellow-accent-bar"></div>
      <div className="breadcrumb-bar" style={{ left: isSidebarOpen ? '260px' : '0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', position: 'relative' }}>
          <div style={{ fontSize: '16px', fontWeight: '600', color: '#ffffff' }}>
            {getBreadcrumbText()}
          </div>
          <div className="breadcrumb-actions" style={{ position: 'absolute', right: '20px' }}>
            <button className="breadcrumb-btn back-btn" onClick={handleBack}>
              <span>⇨</span> Back
            </button>
            <button className="breadcrumb-btn queue-btn" onClick={onQueueClick}>
              Add to Report
            </button>
            <button className="breadcrumb-btn help-btn" onClick={() => navigate('/guide')}>
              <span>?</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default TopBar;
