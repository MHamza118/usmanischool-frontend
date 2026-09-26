// src/components/Navbar.jsx
import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { FaBell } from "react-icons/fa";
import { QueueContext } from "../context/QueueContext";
import api from "../services/api";

export default function Navbar() {
  const navigate = useNavigate();
  const { showInlineMessages, setShowInlineMessages, hasUnreadNotifications, setHasUnreadNotifications } = useContext(QueueContext);
  const [user, setUser] = useState(null);
  const [wallet, setWallet] = useState(null);

  const handleMessageCenterClick = () => {
    setHasUnreadNotifications(false);
    window.dispatchEvent(new Event("toggle-inline-messages"));
    navigate("/dashboard", { state: { openInlineMessages: true, triggerTs: Date.now() } });
  };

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
    const fetchWallet = async () => {
      try {
        const res = await api.get("/api/wallet");
        setWallet(res.data.wallet || null);
      } catch (err) {
        console.error("Failed to fetch wallet summary", err);
      }
    };

    fetchWallet();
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

  return (
    <>
    <header className="nav">
      <div className="nav-left">
        <img
          className="brand"
          src="/unnamed (3).png"
          alt="iPauseAds"
          style={{ height: '56px', width: 'auto', objectFit: 'contain' }}
        />
        {/* <button
          className="btn ghost"
          onClick={() => navigate("/dashboard")}
          style={{ marginLeft: 12 }}
        >
          📊 Dashboard
        </button>
        <button
          className="btn ghost"
          onClick={() => navigate("/spotlight")}
          style={{ marginLeft: 8 }}
        >
          🎯 Spotlight
        </button>
        <button
          className="btn ghost"
          onClick={() => navigate("/billing")}
          style={{ marginLeft: 8 }}
        >
          💳 Billing Center
        </button>
        <div className="wallet-button-container">
          <button
            className="btn ghost wallet-btn"
            onClick={() => navigate("/wallet-activity")}
            style={{ marginLeft: 8 }}
          >
            💰 Wallet
          </button>
          <div className="wallet-hover-popup">
            <h4>💰 Wallet</h4>
            <p><strong>Brand:</strong> {user?.brand || wallet?.brand || 'N/A'}</p>
            <p><strong>Balance:</strong> ${wallet?.balance != null ? Number(wallet.balance).toLocaleString() : '0.00'}</p>
            <p><strong>Daily Cap:</strong> ${wallet?.dailyCap != null ? Number(wallet.dailyCap).toLocaleString() : '0'}</p>
            <p><strong>Cost/Conv:</strong> ${wallet?.costPerConversion != null ? Number(wallet.costPerConversion).toFixed(2) : '5.00'}</p>
          </div>
        </div>
        {user?.role === 'admin' && (
          <>
            <button 
              className="btn ghost" 
              onClick={() => navigate("/user-management")}
              style={{ marginLeft: 8 }}
            >
              👥 User Management
            </button>
            <button 
              className="btn ghost" 
              onClick={() => navigate("/publisher-onboarding")}
              style={{ marginLeft: 8 }}
            >
              🔗 Publishers
            </button>
          </>
        )}
        */ }
      </div>

      <div className="nav-right">
        <div
          className="user"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '0',
            background: 'transparent',
            border: 'none',
            boxShadow: 'none',
          }}
        >
          <span
            style={{
              color: '#475569',
              fontWeight: 600,
              fontSize: '24px',
              letterSpacing: '0.01em',
            }}
          >
            Welcome,
          </span>
          <span
            style={{
              color: '#2563eb',
              fontWeight: 700,
              fontSize: '24px',
              letterSpacing: '0.01em',
              textShadow: 'none',
            }}
          >
            {(user?.fullName || 'User').split(' ').map((word, i) => 
              i === 0 ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() : word
            ).join(' ')}
          </span>
        </div>
        <button
          className="btn"
          onClick={handleLogout}
          style={{
            marginLeft: 12,
            padding: '10px 18px',
            borderRadius: '999px',
            border: '1px solid #93c5fd',
            background: 'linear-gradient(135deg, #ffffff 0%, #f0f7ff 100%)',
            color: '#0f172a',
            fontWeight: 800,
            letterSpacing: '0.02em',
            boxShadow: '0 6px 16px rgba(37, 99, 235, 0.10)',
          }}
        >
          Logout
        </button>
      </div>
    </header>
    <div 
      className="message-center-label" 
      style={{ 
        position: 'absolute', 
        top: 146,
        right: 76,
        marginTop: 0,
        marginBottom: 0,
        zIndex: 20,
        cursor: 'pointer'
      }}
    >
      <span className="message-text">MESSAGE CENTER</span>
      <span className="message-count" style={{ position: 'relative' }} onClick={handleMessageCenterClick}>
        <FaBell style={{ fontSize: '21px', color: showInlineMessages ? '#2563eb' : '#dc2626' }} />
        {hasUnreadNotifications && (
          <span style={{
            position: 'absolute',
            top: '-7px',
            right: '5px',
            background: '#ef4444',
            color: 'white',
            borderRadius: '50%',
            width: '20px',
            height: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '11px',
            fontWeight: 'bold'
          }}>
            1
          </span>
        )}
      </span>
    </div>
    
    </>
  );
}
