// FILE: src/components/MessageCenter/MessageCenterQueueModal.jsx
// Reusable queue-modal content for the Message Center page.
// It mirrors the full Message Center page layout (Search Status Reports box,
// System Operations table, and Messages box) but as a STATIC report snapshot:
// no count-up animations, no opening messages, no page interactivity.
// The Messages box reads live data from /api/notifications (the same source
// as the Message Center page), so it always shows whatever is in the message
// center. Fully responsive across all screen sizes.
import React, { useState, useEffect, useContext } from "react";
import api from "../../services/api";
import { QueueContext } from "../../context/QueueContext";
import "../../pages/messageCenter/MessageCenter.css";

const READ_KEY = "messageCenterReadIds";

// Hardcoded weekly system update data (same as MessageCenter page)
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

const formatDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getMonth() + 1}/${pad(d.getDate())}/${d.getFullYear()}`;
};

// Static operations table — mirrors the values shown on the Message Center page.
const operationsData = [
  { name: "Timestamp Operations", apiCount: 120 },
  { name: "QR Code Routing Operations", apiCount: 165 },
  { name: "Verified Conversions Operations", apiCount: 187 },
  { name: "Attention Assurance Operations", apiCount: 152 },
  { name: "Wallet Reconciliation Operations", apiCount: 194 },
];

const MessageCenterQueueModal = () => {
  const { messageCenterSelectedMessage, setMessageCenterSelectedMessage } =
    useContext(QueueContext);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get("/api/notifications", {
          params: { limit: 200 },
        });
        const items = Array.isArray(res.data?.notifications)
          ? res.data.notifications
          : [];
        if (active) setNotifications(items);
      } catch (err) {
        console.error("Failed to load notifications:", err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const readIds = (() => {
    try {
      return new Set(JSON.parse(sessionStorage.getItem(READ_KEY)) || []);
    } catch {
      return new Set();
    }
  })();

  // Weekly update read state (session storage — static snapshot)
  const weeklyReadIds = (() => {
    try {
      return new Set(JSON.parse(sessionStorage.getItem(WEEKLY_READ_KEY)) || []);
    } catch {
      return new Set();
    }
  })();
  const weeklyOpenDates = (() => {
    try {
      return JSON.parse(sessionStorage.getItem(WEEKLY_OPEN_DATES_KEY)) || {};
    } catch {
      return {};
    }
  })();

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
        timestamp: n.timestamp,
      };
    })
    .sort((a, b) => {
      if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
      return new Date(b.timestamp) - new Date(a.timestamp);
    });

  const now = new Date();
  const dateLabel = `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`;

  // When a single message is open on the Message Center page, the queue modal
  // reflects that same detail view (static, no video/background).
  if (messageCenterSelectedMessage) {
    const dmsg = messageCenterSelectedMessage || {};
    const detail = {
      title: dmsg.title || "Notification",
      status: dmsg.status || "Read",
      date: dmsg.date || formatDate(dmsg.timestamp) || "",
      content:
        dmsg.content || dmsg.title || "No additional details for this notification.",
    };
    return (
      <div className="mc-queue-detail">
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
          <button
            className="back-btn"
            onClick={() => setMessageCenterSelectedMessage(null)}
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            Back
          </button>
        </div>
        <div className="outer-card">
          <div className="header-row">
            <div className="meta-group-centered">
              <div className="meta-row meta-header">
                <span>MESSAGE</span>
                <span>STATUS</span>
                <span>OPENED</span>
              </div>
              <div className="meta-row meta-body">
                <span>{detail.title}</span>
                <span>{detail.status}</span>
                <span>{detail.date}</span>
              </div>
            </div>
          </div>
          <div className="inner-body-card">
            <span className="message-text">{detail.content}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="message-center-queue">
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
                return (
                  <div key={w.id} className={`weekly-update-item ${!isRead ? "unread" : ""}`}>
                    <div className="weekly-update-header">
                      <span className="wu-col wu-week">{w.weekOf}</span>
                      <span className="wu-col wu-status">{w.status}</span>
                      <span className="wu-col wu-open">
                        {!isRead ? (
                          <img src="/messages1.png" alt="Open" className="msg-icon-img" />
                        ) : (
                          <span className="wu-open-date">{openDate}</span>
                        )}
                      </span>
                    </div>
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
            <span className="col-title flex-1 text-center">
              CONTROLS
              <br />
              IMPLEMENTED
            </span>
            <span className="col-title flex-1 text-center">
              SYSTEM
              <br />
              VERIFIED
            </span>
          </div>

          <div className="operations-list">
            {operationsData.map((op, idx) => (
              <div key={idx} className="op-row">
                <div className="op-name flex-2">{op.name}</div>
                <div className="op-control flex-1 text-center">
                  <span className="bracket-box">
                    [ &nbsp; {op.apiCount} &nbsp; ]
                  </span>
                </div>
                <div className="op-verified flex-1 text-center">
                  <div className="shield-icon">
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#16a34a"
                      strokeWidth="2"
                    >
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                      <polyline points="9 12 11 14 15 10"></polyline>
                    </svg>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Messages */}
        <div className="panel messages-panel">
          <h1 className="messages-title">YOUR MESSAGES</h1>
          <div className="glass-box messages-box">
            <div className="messages-header">
              <span className="text-left">DATE</span>
              <span className="text-center">STATUS</span>
              <span className="text-right">OPEN</span>
            </div>
            <div className="messages-list">
              {loading && (
                <div className="messages-empty">Loading notifications...</div>
              )}
              {!loading && messagesData.length === 0 && (
                <div className="messages-empty">No notifications yet</div>
              )}
              {messagesData.map((msg) => (
                <div
                  key={msg.id}
                  className={`msg-row ${!msg.isRead ? "unread" : ""}`}
                >
                  <span className="msg-date text-left">{msg.date}</span>
                  <span className="msg-status text-center" title={msg.title}>
                    {msg.status}
                  </span>
                  <span className="msg-action text-right">
                    <img
                      src={msg.isRead ? "/messages.png" : "/messages1.png"}
                      alt="Message Icon"
                      className="msg-icon-img"
                    />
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

export default MessageCenterQueueModal;
