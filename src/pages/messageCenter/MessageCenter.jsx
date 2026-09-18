import React, { useState, useEffect, useContext } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "./MessageCenter.css";
import api from "../../services/api";
import { QueueContext } from "../../context/QueueContext";

const formatDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
};

const MessageCenter = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const isCompose = searchParams.get("compose") === "1";
  const {
    setActiveTab,
    setOnBackCallback,
    messageCenterSelectedMessage,
    setMessageCenterSelectedMessage,
    setHasUnreadNotifications,
    setUnreadNotificationCount,
  } = useContext(QueueContext);

  useEffect(() => {
    setActiveTab("messages");
    setOnBackCallback(() => () => navigate("/dashboard"));
    return () => {
      setActiveTab(null);
      setOnBackCallback(null);
    };
  }, [setActiveTab, setOnBackCallback, navigate]);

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
  const [draft, setDraft] = useState("");
  const [posting, setPosting] = useState(false);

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
      const res = await api.get("/api/notifications", {
        params: { limit: 200, type: "message" },
      });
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
    if (isCompose) return undefined;
    loadNotifications();
    const interval = setInterval(loadNotifications, 5000);
    return () => clearInterval(interval);
  }, [isCompose]);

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
      if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
      return new Date(b.timestamp) - new Date(a.timestamp);
    });

  useEffect(() => {
    if (isCompose || loading) return;
    const unreadCount = notifications.filter((n) => !readIds.has(n._id)).length;
    setHasUnreadNotifications(unreadCount > 0);
    setUnreadNotificationCount(unreadCount);
  }, [
    notifications,
    readIds,
    loading,
    isCompose,
    setHasUnreadNotifications,
    setUnreadNotificationCount,
  ]);

  const handlePost = async () => {
    const content = draft.trim();
    if (!content || posting) return;
    setPosting(true);
    try {
      const token = localStorage.getItem("token");
      const res = await api.post(
        "/api/notifications",
        {
          type: "message",
          title: content.slice(0, 80),
          content,
        },
        token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
      );
      const created = res.data?.notification;
      setDraft("");
      setHasUnreadNotifications(true);
      setUnreadNotificationCount((count) => Math.max(1, (count || 0) + 1));
      if (created) {
        setNotifications((prev) => [created, ...prev.filter((n) => n._id !== created._id)]);
        setLoading(false);
      } else {
        await loadNotifications();
      }
      navigate({ pathname: "/messages", search: "" });
    } catch (err) {
      console.error("Failed to post message:", err.response?.data || err);
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="message-center-container">
      <video className="bg-video" autoPlay loop muted playsInline>
        <source src="/background.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      <div className="bg-overlay"></div>

      <div className="message-center-content">
        <div className="panel messages-panel">
          <h1 className={`messages-title${isCompose ? " is-spacer" : ""}`}>
            YOUR MESSAGES
          </h1>
          {isCompose ? (
            <div className="glass-box messages-box compose-box">
              <div className="compose-toolbar">
                <button
                  type="button"
                  className="compose-post-btn"
                  onClick={handlePost}
                  disabled={posting || !draft.trim()}
                >
                  {posting ? "POSTING..." : "POST"}
                </button>
              </div>
              <textarea
                className="compose-textarea"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Type a message..."
                aria-label="Message"
              />
            </div>
          ) : (
            <div
              className={`glass-box messages-box${messageCenterSelectedMessage ? " is-open" : ""}`}
            >
              <div className="messages-header">
                <span className="text-left">DATE</span>
                <span className="text-center">STATUS</span>
                <span className="text-right">OPEN</span>
              </div>
              <div className="messages-list">
                {loading && (
                  <div className="messages-empty">Loading messages...</div>
                )}
                {!loading && messagesData.length === 0 && (
                  <div className="messages-empty">No messages yet</div>
                )}
                {(messageCenterSelectedMessage
                  ? messagesData.filter(
                      (msg) => msg.id === messageCenterSelectedMessage.id,
                    )
                  : messagesData
                ).map((msg) => {
                  const isOpen = messageCenterSelectedMessage?.id === msg.id;
                  return (
                    <div key={msg.id} className="msg-open-block">
                      <div
                        className={`msg-row ${!msg.isRead && !isOpen ? "unread" : ""}`}
                      >
                        <span className="msg-date text-left">{msg.date}</span>
                        <span className="msg-status text-center" title={msg.title}>
                          {isOpen ? "READ" : msg.status}
                        </span>
                        <span className="msg-action text-right">
                          <button
                            className="mail-btn"
                            title={isOpen ? "Close Message" : "Open Message"}
                            onClick={() => {
                              if (isOpen) {
                                setMessageCenterSelectedMessage(null);
                                return;
                              }
                              if (!msg.isRead) markAsRead(msg.id);
                              setMessageCenterSelectedMessage(msg);
                            }}
                          >
                            <img
                              src={
                                msg.isRead || isOpen
                                  ? "/messages.png"
                                  : "/messages1.png"
                              }
                              alt="Message Icon"
                              className="msg-icon-img"
                            />
                          </button>
                        </span>
                      </div>
                      {isOpen && (
                        <div className="msg-open-body">
                          {msg.content || msg.title}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageCenter;
