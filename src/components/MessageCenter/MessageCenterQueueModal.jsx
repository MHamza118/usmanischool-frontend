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

// Static status items — mirrors the "Search Status Reports" panel.
const statusItems = [
  "Timestamps Operations",
  "QR Code Routing Operational",
  "Verified Conversions Operational",
  "Attention Spotlight Operational",
  "Your Wallet Operational",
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

  const messagesData = notifications
    .filter((n) => !readIds.has(n._id))
    .map((n) => ({
      id: n._id,
      date: formatDate(n.timestamp),
      status: readIds.has(n._id) ? "Read" : "Not Read",
      title: n.title,
      content: n.content || "",
    }));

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
        {/* Left Column: Search Status Reports */}
        <div className="panel search-panel">
          <div className="search-header-group">
            <div className="panel-header center-header">
              <div className="calendar-icon">
                <img
                  src="/calendar.png"
                  alt="Calendar"
                  className="calendar-icon-img"
                />
              </div>
              <h2>SEARCH STATUS REPORTS</h2>
            </div>
            <div className="date-display">{dateLabel}</div>
          </div>
          <div className="glass-box search-box">
            <ul
              style={{
                listStyle: "none",
                margin: 0,
                padding: 0,
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              {statusItems.map((item, i) => (
                <li
                  key={i}
                  style={{
                    fontSize: "0.7rem",
                    color: "#ffffff",
                    textShadow: "0 0 5px rgba(255,255,255,0.5)",
                  }}
                >
                  {item}
                </li>
              ))}
            </ul>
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
                      stroke="#ffffff"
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
          <h1 className="messages-title">MESSAGES</h1>
          <div className="glass-box messages-box">
            <div className="messages-header">
              <span className="text-left">DATE</span>
              <span className="text-center">STATUS</span>
              <span className="text-right">OPEN TO READ</span>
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
                  className={`msg-row ${msg.status === "Not Read" ? "unread" : ""}`}
                >
                  <span className="msg-date text-left">{msg.date}</span>
                  <span className="msg-status text-center" title={msg.title}>
                    {msg.status}
                  </span>
                  <span className="msg-action text-right">
                    <img
                      src="/messages.png"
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
