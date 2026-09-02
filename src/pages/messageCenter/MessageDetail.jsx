import React from "react";
import "./MessageDetail.css";

const formatDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
};

const MessageDetail = ({ message, onBack }) => {
  const msg = message || {};
  const messageData = {
    date: msg.date || formatDate(msg.timestamp) || "",
    status: msg.status || "Read",
    opened: msg.opened || formatDate(new Date().toISOString()),
    content:
      msg.content || msg.title || "No additional details for this notification.",
    title: msg.title || "Notification",
  };

  return (
    <div className="message-detail-container">
      {/* Background Video */}
      <video className="bg-video" autoPlay loop muted playsInline>
        <source src="/background.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {/* Dark Overlay */}
      <div className="bg-overlay"></div>

      {/* Main Content Area */}
      <div className="message-detail-content">
        <div className="outer-card">
          
          {/* Header Row: Centered Metadata & Right-Aligned Back Button */}
          <div className="header-row">
            <div className="meta-group-centered">
              <div className="meta-row meta-header">
                <span>MESSAGE</span>
                <span>STATUS</span>
                <span>OPENED</span>
              </div>
              <div className="meta-row meta-body">
                <span>{messageData.title}</span>
                <span>{messageData.status}</span>
                <span>{messageData.date}</span>
              </div>
            </div>

            <div className="back-btn-wrapper">
              <button className="back-btn" onClick={onBack}>
                <svg 
                  className="back-icon" 
                  width="14" 
                  height="14" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="#ffffff" 
                  strokeWidth="2.5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                >
                  <line x1="19" y1="12" x2="5" y2="12"></line>
                  <polyline points="12 19 5 12 12 5"></polyline>
                </svg>
                <span>Back</span>
              </button>
            </div>
          </div>

          {/* Inner Message Body Container (Border Preserved, Text Unbordered & Centered) */}
          <div className="inner-body-card">
            <span className="message-text">{messageData.content}</span>
          </div>

        </div>
      </div>
    </div>
  );
};

export default MessageDetail;