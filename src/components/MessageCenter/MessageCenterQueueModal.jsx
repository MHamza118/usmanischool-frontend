// FILE: src/components/MessageCenter/MessageCenterQueueModal.jsx
// Queue-modal snapshot of the Message Center page: Your Messages box only.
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
          params: { limit: 200, type: "message" },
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
      const local = JSON.parse(localStorage.getItem(READ_KEY));
      if (Array.isArray(local)) return new Set(local);
    } catch {
      /* ignore */
    }
    try {
      return new Set(JSON.parse(sessionStorage.getItem(READ_KEY)) || []);
    } catch {
      return new Set();
    }
  })();

  const messagesData = notifications
    .map((n) => {
      const isRead = Boolean(n.read) || readIds.has(n._id);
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
      <div className="message-center-content">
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
