import React from "react";
import "./MessageDetail.css";

const MessageDetail = ({ onBack }) => {
  const messageData = {
    date: "8/28/2026",
    status: "Read",
    opened: "8/29/2026",
    content: "This message was delivered on 8/28/2026 and was opened on 8/29/206",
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
          
          {/* Header Row: Metadata Table & Compact Back Button */}
          <div className="header-row">
            <div className="meta-group">
              <div className="meta-row meta-header">
                <span className="col-msg">MESSAGE</span>
                <span className="col-status">STATUS</span>
                <span className="col-opened">OPENED</span>
              </div>
              <div className="meta-row meta-body">
                <span className="col-msg">{messageData.date}</span>
                <span className="col-status">{messageData.status}</span>
                <span className="col-opened">{messageData.opened}</span>
              </div>
            </div>

            <button className="back-btn" onClick={onBack}>
              <svg 
                className="back-icon" 
                width="16" 
                height="16" 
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

          {/* Inner Message Body Card */}
          <div className="inner-body-card">
            <p className="message-text">{messageData.content}</p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default MessageDetail;