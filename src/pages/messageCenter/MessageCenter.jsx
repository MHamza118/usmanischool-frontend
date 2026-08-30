import React, { useState } from "react";
import "./MessageCenter.css";
import MessageDetail from "./MessageDetail";

const MessageCenter = () => {
  const [searchDate, setSearchDate] = useState("8/28/2026");
  const [selectedMessage, setSelectedMessage] = useState(null);

  const READ_KEY = "messageCenterReadIds";

  const [readIds, setReadIds] = useState(() => {
    try {
      return new Set(JSON.parse(sessionStorage.getItem(READ_KEY)) || []);
    } catch {
      return new Set();
    }
  });

  const markAsRead = (id) => {
    setReadIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      sessionStorage.setItem(READ_KEY, JSON.stringify([...next]));
      return next;
    });
  };

  const operationsData = [
    { id: 1, name: "Timestamp Operations", implemented: true, apiCount: 3 },
    { id: 2, name: "QR Code Routing Operations", implemented: true, apiCount: 2 },
    { id: 3, name: "Verified Conversions Operations", implemented: true, apiCount: 3 },
    { id: 4, name: "Attention Assurance Operations", implemented: true, apiCount: 3 },
    { id: 5, name: "Wallet Reconciliation Operations", implemented: true, apiCount: 4 },
  ];

  const messagesData = [
    { id: 1, date: "8/28/2026" },
    { id: 2, date: "8/19/2026" },
    { id: 3, date: "8/12/2026" },
  ]
    .filter((m) => !readIds.has(m.id))
    .map((m) => ({ ...m, status: "Not Read" }));

  if (selectedMessage) {
    return <MessageDetail onBack={() => setSelectedMessage(null)} />;
  }

  return (
    <div className="message-center-container">
      {/* Background Video */}
      <video className="bg-video" autoPlay loop muted playsInline>
        <source src="/background.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {/* Dark Overlay for visual contrast */}
      <div className="bg-overlay"></div>

      {/* Main Content Layout */}
      <div className="message-center-content">
        
        {/* Left Column: Search Status Reports */}
        <div className="panel search-panel">
          <div className="search-header-group">
            <div className="panel-header center-header">
              <div className="calendar-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                  <circle cx="18" cy="18" r="3" />
                  <line x1="20" y1="20" x2="22" y2="22" />
                </svg>
              </div>
              <h2>SEARCH STATUS REPORTS</h2>
            </div>
            <div className="date-display">{searchDate}</div>
          </div>
          <div className="glass-box search-box"></div>
        </div>

        {/* Center Column: System Operations */}
        <div className="panel operations-panel">
          <div className="table-header">
            <span className="col-title flex-2">SYSTEM OPERATIONS</span>
            <span className="col-title flex-1 text-center">CONTROLS<br />IMPLEMENTED</span>
            <span className="col-title flex-1 text-center">SYSTEM<br />VERIFIED</span>
          </div>

          <div className="operations-list">
            {operationsData.map((op) => (
              <div key={op.id} className="op-row">
                <div className="op-name flex-2">{op.name}</div>
                <div className="op-control flex-1 text-center">
                  <span className="bracket-box">[ &nbsp; {op.apiCount} &nbsp; ]</span>
                </div>
                <div className="op-verified flex-1 text-center">
                  <div className="shield-icon">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                      <polyline points="9 12 11 14 15 10"></polyline>
                    </svg>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Message Center Header & Messages */}
        <div className="panel messages-panel">
          <h1 className="messages-title">MESSAGES</h1>
          <div className="glass-box messages-box">
            <div className="messages-header">
              <span className="text-left">DATE</span>
              <span className="text-center">STATUS</span>
              <span className="text-right">OPEN TO READ</span>
            </div>
            <div className="messages-list">
              {messagesData.map((msg) => (
                <div key={msg.id} className="msg-row">
                  <span className="msg-date text-left">{msg.date}</span>
                  <span className="msg-status text-center">{msg.status}</span>
                   <span className="msg-action text-right">
                     <button
                       className="mail-btn"
                       title="Open Message"
                       onClick={() => {
                         markAsRead(msg.id);
                         setSelectedMessage(msg);
                       }}
                     >
                       <img src="/messages.png" alt="Message Icon" className="msg-icon-img" />
                     </button>
                   </span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default MessageCenter;