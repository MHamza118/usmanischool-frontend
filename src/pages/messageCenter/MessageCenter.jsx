import React, { useState, useEffect, useContext } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import "./MessageCenter.css";
import api from "../../services/api";
import { QueueContext } from "../../context/QueueContext";
import {
  hasUnreadAccountNotification,
  notificationMentionsAccount,
} from "../../utils/accountProfileUpdate";

const formatDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
};

const MessageCenter = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const composeMode = searchParams.get("compose");
  const isCompose = composeMode === "1";
  const isIdle = composeMode === "idle";
  const composeNonce = location.state?.composeNonce;
  const {
    setActiveTab,
    setOnBackCallback,
    messageCenterSelectedMessage,
    setMessageCenterSelectedMessage,
    setHasUnreadNotifications,
    setUnreadNotificationCount,
    setShowAccountProfileUpdate,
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

  const loadStoredReadIds = () => {
    try {
      const local = JSON.parse(localStorage.getItem(READ_KEY));
      if (Array.isArray(local)) return new Set(local);
    } catch {
      /* ignore */
    }
    try {
      const session = JSON.parse(sessionStorage.getItem(READ_KEY));
      if (Array.isArray(session)) {
        localStorage.setItem(READ_KEY, JSON.stringify(session));
        return new Set(session);
      }
    } catch {
      /* ignore */
    }
    return new Set();
  };

  const [readIds, setReadIds] = useState(loadStoredReadIds);

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState("");
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    if (!isCompose) return;
    try {
      if (
        !composeNonce &&
        sessionStorage.getItem("messageCenterComposeIdle") === "1"
      ) {
        navigate(
          { pathname: "/messages", search: "?compose=idle" },
          { replace: true },
        );
        return;
      }
      sessionStorage.removeItem("messageCenterComposeIdle");
    } catch {
      /* ignore */
    }
  }, [isCompose, composeNonce, navigate]);

  const persistReadIds = (next) => {
    const ids = [...next];
    try {
      localStorage.setItem(READ_KEY, JSON.stringify(ids));
    } catch {
      /* ignore */
    }
    try {
      sessionStorage.setItem(READ_KEY, JSON.stringify(ids));
    } catch {
      /* ignore */
    }
  };

  const markAsRead = (id) => {
    setReadIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      persistReadIds(next);
      return next;
    });
    api.patch(`/api/notifications/${id}/read`).catch((err) => {
      console.error("Failed to mark message as read:", err);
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
      setMessageCenterSelectedMessage((prev) => {
        if (!prev) return prev;
        const stillThere = items.some(
          (n) => String(n._id || n.id) === String(prev.id),
        );
        return stillThere ? prev : null;
      });
      setReadIds((prev) => {
        const next = new Set(prev);
        let changed = false;
        items.forEach((n) => {
          const id = n._id || n.id;
          const key = String(id);
          if (n.read) {
            if (!next.has(key) && !next.has(id)) {
              next.add(key);
              changed = true;
            }
          } else if (next.has(key) || next.has(id)) {
            next.delete(key);
            next.delete(id);
            changed = true;
          }
        });
        if (!changed) return prev;
        persistReadIds(next);
        return next;
      });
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

  const messagesData = notifications
    .map((n) => {
      const id = n._id || n.id;
      const isRead = Boolean(n.read) || readIds.has(id) || readIds.has(String(id));
      return {
        id,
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
    .filter((msg) => msg.id)
    .sort((a, b) => {
      if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
      return new Date(b.timestamp) - new Date(a.timestamp);
    });

  const openId = messageCenterSelectedMessage?.id;
  const openStillExists =
    openId &&
    messagesData.some((msg) => String(msg.id) === String(openId));
  const visibleMessages = openStillExists
    ? messagesData.filter((msg) => String(msg.id) === String(openId))
    : messagesData;

  useEffect(() => {
    if (isCompose || isIdle || loading) return;
    const unreadCount = notifications.filter((n) => {
      const id = n._id || n.id;
      return !n.read && !readIds.has(id) && !readIds.has(String(id));
    }).length;
    setHasUnreadNotifications(unreadCount > 0);
    setUnreadNotificationCount(unreadCount);
    setShowAccountProfileUpdate(
      hasUnreadAccountNotification(notifications, readIds),
    );
  }, [
    notifications,
    readIds,
    loading,
    isCompose,
    isIdle,
    setHasUnreadNotifications,
    setUnreadNotificationCount,
    setShowAccountProfileUpdate,
  ]);

  const handlePost = async () => {
    const content = draft.trim();
    if (!content || posting) return;
    setPosting(true);
    try {
      const res = await api.post("/api/notifications", {
        type: "message",
        title: content.slice(0, 80),
        content,
      });
      const created = res.data?.notification;
      setDraft("");
      setMessageCenterSelectedMessage(null);
      setHasUnreadNotifications(true);
      setUnreadNotificationCount((c) => c + 1);
      if (notificationMentionsAccount({ title: content.slice(0, 80), content })) {
        setShowAccountProfileUpdate(true);
      }
      if (created) {
        const createdId = created._id || created.id;
        setReadIds((prev) => {
          const next = new Set(prev);
          next.delete(createdId);
          next.delete(String(createdId));
          persistReadIds(next);
          return next;
        });
        setNotifications((prev) => {
          const exists = prev.some(
            (n) => String(n._id || n.id) === String(createdId),
          );
          if (exists) return prev;
          return [{ ...created, read: false }, ...prev];
        });
        setLoading(false);
      }
      await loadNotifications();
      try {
        sessionStorage.setItem("messageCenterComposeIdle", "1");
      } catch {
        /* ignore */
      }
      navigate(
        { pathname: "/messages", search: "?compose=idle" },
        { replace: true },
      );
    } catch (err) {
      console.error("Failed to post message:", err);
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
        {isIdle ? null : (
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
                {visibleMessages.map((msg) => {
                  const isOpen = String(messageCenterSelectedMessage?.id || "") === String(msg.id);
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
        )}
      </div>
    </div>
  );
};

export default MessageCenter;
