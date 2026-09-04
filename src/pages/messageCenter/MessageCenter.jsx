import React, { useState, useEffect, useRef, useContext } from "react";
import "./MessageCenter.css";
import MessageDetail from "./MessageDetail";
import api from "../../services/api";
import { QueueContext } from "../../context/QueueContext";

const formatDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
};

const MessageCenter = () => {
  const { setActiveTab, messageCenterSelectedMessage, setMessageCenterSelectedMessage } = useContext(QueueContext);
  const [searchDate, setSearchDate] = useState("8/28/2026");

  useEffect(() => {
    setActiveTab("messages");
    return () => setActiveTab(null);
  }, [setActiveTab]);

  const READ_KEY = "messageCenterReadIds";

  const [readIds, setReadIds] = useState(() => {
    try {
      return new Set(JSON.parse(sessionStorage.getItem(READ_KEY)) || []);
    } catch {
      return new Set();
    }
  });

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const markAsRead = (id) => {
    setReadIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      sessionStorage.setItem(READ_KEY, JSON.stringify([...next]));
      return next;
    });
  };

  const loadNotifications = async () => {
    try {
      const res = await api.get("/api/notifications", { params: { limit: 200 } });
      const items = Array.isArray(res.data?.notifications)
        ? res.data.notifications
        : [];
      setNotifications(items);
    } catch (err) {
      console.error("Failed to load notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 5000);
    return () => clearInterval(interval);
  }, []);

  const operationsData = [
    { id: 1, name: "Timestamp Operations", implemented: true, apiCount: 120 },
    { id: 2, name: "QR Code Routing Operations", implemented: true, apiCount: 165 },
    { id: 3, name: "Verified Conversions Operations", implemented: true, apiCount: 187 },
    { id: 4, name: "Attention Assurance Operations", implemented: true, apiCount: 152 },
    { id: 5, name: "Wallet Reconciliation Operations", implemented: true, apiCount: 194 },
  ];

  const [displayCounts, setDisplayCounts] = useState(operationsData.map(() => 0));
  const [revealedRows, setRevealedRows] = useState(operationsData.map(() => false));
  const rafRef = useRef(null);

  useEffect(() => {
    let canceled = false;
    let rafId;
    const duration = 1500;
    const delays = operationsData.map((_, i) => i * duration);

    operationsData.forEach((_, index) => {
      const startDelay = delays[index];
      setTimeout(() => {
        if (canceled) return;
        const startTime = performance.now();
        const animate = (time) => {
          if (canceled) return;
          const progress = Math.min((time - startTime) / duration, 1);
          setDisplayCounts((prev) => {
            const next = [...prev];
            next[index] = Math.round(progress * operationsData[index].apiCount);
            return next;
          });
          if (progress < 1) {
            rafRef.current = requestAnimationFrame(animate);
          } else {
            setRevealedRows((prev) => {
              const next = [...prev];
              next[index] = true;
              return next;
            });
          }
        };
        rafId = requestAnimationFrame(animate);
      }, startDelay);
    });

    return () => {
      canceled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const messagesData = notifications
    .filter((n) => !readIds.has(n._id))
    .map((n) => ({
      id: n._id,
      date: formatDate(n.timestamp),
      status: readIds.has(n._id) ? "Read" : "Not Read",
      title: n.title,
      content: n.content || "",
      type: n.type,
      details: n.details || {},
    }));

  if (messageCenterSelectedMessage) {
    return (
      <MessageDetail
        message={messageCenterSelectedMessage}
        onBack={() => setMessageCenterSelectedMessage(null)}
      />
    );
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
                <img src="/calendar.png" alt="Calendar" className="calendar-icon-img" />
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
            {operationsData.map((op, idx) => (
              <div key={op.id} className="op-row">
                <div className="op-name flex-2">{op.name}</div>
                <div className="op-control flex-1 text-center">
                  <span className="bracket-box">[ &nbsp; {displayCounts[idx]} &nbsp; ]</span>
                </div>
                <div className="op-verified flex-1 text-center">
                  {revealedRows[idx] && (
                    <div className="shield-icon">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                        <polyline points="9 12 11 14 15 10"></polyline>
                      </svg>
                    </div>
                  )}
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
              {loading && <div className="messages-empty">Loading notifications...</div>}
              {!loading && messagesData.length === 0 && (
                <div className="messages-empty">No notifications yet</div>
              )}
              {messagesData.map((msg) => (
                <div key={msg.id} className={`msg-row ${msg.status === "Not Read" ? "unread" : ""}`}>
                  <span className="msg-date text-left">{msg.date}</span>
                  <span className="msg-status text-center" title={msg.title}>
                    {msg.status}
                  </span>
                   <span className="msg-action text-right">
                     <button
                       className="mail-btn"
                       title="Open Message"
                       onClick={() => {
                          markAsRead(msg.id);
                          setMessageCenterSelectedMessage(msg);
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