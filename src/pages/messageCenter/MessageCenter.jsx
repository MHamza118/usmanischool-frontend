import React, { useState, useEffect, useRef, useContext } from "react";
import "./MessageCenter.css";
import api from "../../services/api";
import { QueueContext } from "../../context/QueueContext";

const formatDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
};

// Hardcoded weekly system update data
const weeklyUpdates = [
  {
    id: "week-8-23-26",
    weekOf: "8/23/26 – 8/29/26",
    status: "COMPLETED",
    updatesCompleted: 3,
    issuesDetected: 2,
    issues: [
      { issue: "Bot Detection Repair", action: "Corrected" },
      { issue: "Report Display", action: "Corrected" },
    ],
  },
];

const WEEKLY_READ_KEY = "weeklyUpdateReadIds";
const WEEKLY_OPEN_DATES_KEY = "weeklyUpdateOpenDates";

const MessageCenter = () => {
  const { setActiveTab, messageCenterSelectedMessage, setMessageCenterSelectedMessage, setHasUnreadNotifications } = useContext(QueueContext);
  const [searchDate, setSearchDate] = useState("8/28/2026");

  // Weekly update read state (session storage)
  const [weeklyReadIds, setWeeklyReadIds] = useState(() => {
    try {
      return new Set(JSON.parse(sessionStorage.getItem(WEEKLY_READ_KEY)) || []);
    } catch {
      return new Set();
    }
  });
  const [weeklyOpenDates, setWeeklyOpenDates] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(WEEKLY_OPEN_DATES_KEY)) || {};
    } catch {
      return {};
    }
  });
  const [expandedWeeklyId, setExpandedWeeklyId] = useState(null);

  const markWeeklyRead = (id) => {
    setWeeklyReadIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      sessionStorage.setItem(WEEKLY_READ_KEY, JSON.stringify([...next]));
      return next;
    });
    setWeeklyOpenDates((prev) => {
      const next = { ...prev, [id]: formatDate(new Date().toISOString()) };
      sessionStorage.setItem(WEEKLY_OPEN_DATES_KEY, JSON.stringify(next));
      return next;
    });
  };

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
    .map((n) => {
      const isRead = readIds.has(n._id);
      return {
        id: n._id,
        date: formatDate(n.timestamp),
        status: isRead ? "READ ON" : "NOT READ",
        isRead,
        title: n.title,
        content: n.content || "",
        type: n.type,
        details: n.details || {},
        timestamp: n.timestamp,
      };
    })
    .sort((a, b) => {
      // Unread messages always at the top
      if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
      // Within the same read status, newest first
      return new Date(b.timestamp) - new Date(a.timestamp);
    });

  // Update the bell icon state based on whether there are unread messages
  useEffect(() => {
    if (loading) return;
    const hasUnread = notifications.some((n) => !readIds.has(n._id));
    setHasUnreadNotifications(hasUnread);
  }, [notifications, readIds, loading, setHasUnreadNotifications]);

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
        
        {/* Left Column: Weekly System Update */}
        <div className="panel search-panel">
          <div className="search-header-group">
            <div className="panel-header center-header">
              <h2>WEEKLY SYSTEM UPDATE</h2>
            </div>
          </div>
          <div className="glass-box search-box">
            <div className="weekly-update-list">
              <div className="weekly-update-col-headers">
                <span className="wuch-week">WEEK OF</span>
                <span className="wuch-status">STATUS</span>
                <span className="wuch-open">OPEN</span>
              </div>
              {weeklyUpdates.map((w) => {
                const isRead = weeklyReadIds.has(w.id);
                const openDate = weeklyOpenDates[w.id] || "";
                const isExpanded = expandedWeeklyId === w.id;
                return (
                  <div key={w.id} className={`weekly-update-item ${!isRead ? "unread" : ""}`}>
                    {/* Header row */}
                    <div className="weekly-update-header">
                      <span className="wu-col wu-week">{w.weekOf}</span>
                      <span className="wu-col wu-status">{w.status}</span>
                      <span className="wu-col wu-open">
                        {!isRead ? (
                          <button
                            className="mail-btn"
                            title="Open Update"
                            onClick={() => {
                              markWeeklyRead(w.id);
                              setExpandedWeeklyId(w.id);
                            }}
                          >
                            <img src="/messages1.png" alt="Open" className="msg-icon-img" />
                          </button>
                        ) : isExpanded ? (
                          <button
                            className="mail-btn"
                            title="Close"
                            onClick={() => setExpandedWeeklyId(null)}
                          >
                            <img src="/messages.png" alt="Close" className="msg-icon-img" />
                          </button>
                        ) : (
                          <span
                            className="wu-open-date"
                            onClick={() => setExpandedWeeklyId(w.id)}
                            style={{ cursor: "pointer" }}
                          >
                            {openDate}
                          </span>
                        )}
                      </span>
                    </div>

                    {/* Expanded detail */}
                    {isExpanded && (
                      <div className="weekly-activity">
                        <div className="weekly-activity-title">WEEKLY ACTIVITY</div>
                        <div className="weekly-activity-stats">
                          <div className="wa-stat">
                            <span className="wa-stat-label">Updates Completed</span>
                            <span className="wa-stat-value">{w.updatesCompleted}</span>
                          </div>
                          <div className="wa-stat">
                            <span className="wa-stat-label">Issues Detected</span>
                            <span className="wa-stat-value">{w.issuesDetected}</span>
                          </div>
                        </div>
                        <table className="weekly-issues-table">
                          <thead>
                            <tr>
                              <th>ISSUE</th>
                              <th>ACTION</th>
                            </tr>
                          </thead>
                          <tbody>
                            {w.issues.map((item, i) => (
                              <tr key={i}>
                                <td>{item.issue}</td>
                                <td>{item.action}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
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
          <h1 className="messages-title">YOUR MESSAGES</h1>
          <div className="glass-box messages-box">
            {messageCenterSelectedMessage ? (
              /* Inline message detail — expands within the same messages box */
              <div className="msg-inline-detail">
                <div className="msg-inline-header">
                  <span className="msg-inline-status">READ ON</span>
                </div>
                <div className="msg-inline-body">
                  <div className="msg-inline-title">{messageCenterSelectedMessage.title}</div>
                  <div className="msg-inline-content">{messageCenterSelectedMessage.content || messageCenterSelectedMessage.title}</div>
                </div>
                <button
                  className="msg-inline-back"
                  onClick={() => setMessageCenterSelectedMessage(null)}
                >
                  Back
                </button>
              </div>
            ) : (
              <>
                <div className="messages-header">
                  <span className="text-left">DATE</span>
                  <span className="text-center">STATUS</span>
                  <span className="text-right">OPEN</span>
                </div>
                <div className="messages-list">
                  {loading && <div className="messages-empty">Loading notifications...</div>}
                  {!loading && messagesData.length === 0 && (
                    <div className="messages-empty">No notifications yet</div>
                  )}
                  {messagesData.map((msg) => (
                    <div key={msg.id} className={`msg-row ${!msg.isRead ? "unread" : ""}`}>
                      <span className="msg-date text-left">{msg.date}</span>
                      <span className="msg-status text-center" title={msg.title}>
                        {msg.status}
                      </span>
                       <span className="msg-action text-right">
                         <button
                           className="mail-btn"
                           title="Open Message"
                           onClick={() => {
                              if (!msg.isRead) markAsRead(msg.id);
                              setMessageCenterSelectedMessage(msg);
                            }}
                         >
                           <img src={msg.isRead ? "/messages.png" : "/messages1.png"} alt="Message Icon" className="msg-icon-img" />
                         </button>
                       </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default MessageCenter;