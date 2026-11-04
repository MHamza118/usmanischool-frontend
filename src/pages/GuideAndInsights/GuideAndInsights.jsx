import { useState } from "react";
import {
  Activity,
  Eye,
  QrCode,
  Target,
  Wallet,
} from "lucide-react";
import VerifiedQRGuideModal from "./VerifiedQRGuideModal";
import AttentionGuideModal from "./AttentionGuideModal";
import RevenueGuideModal from "./RevenueGuideModal";
import SystemHealthGuideModal from "./SystemHealthGuideModal";

const cardBtnStyle = {
  position: "absolute",
  top: "12px",
  right: "12px",
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
  padding: "8px 16px",
  backgroundColor: "#e8e8e8",
  border: "none",
  borderRadius: "4px",
  fontSize: "13px",
  fontWeight: 600,
  color: "#1e293b",
  cursor: "pointer",
  transition: "all 0.2s",
};

const cardBase = {
  padding: "30px",
  background: "white",
  border: "1px solid #e2e8f0",
  borderRadius: "8px",
  position: "relative",
  textAlign: "center",
  transition: "all 0.2s",
  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
};

const hoverIn = (e) => {
  e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
  e.currentTarget.style.transform = "translateY(-2px)";
};

const hoverOut = (e) => {
  e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
  e.currentTarget.style.transform = "translateY(0)";
};

const btnHoverIn = (e) => {
  e.currentTarget.style.backgroundColor = "#112c4e";
  e.currentTarget.style.color = "#ffffff";
};

const btnHoverOut = (e) => {
  e.currentTarget.style.backgroundColor = "#e8e8e8";
  e.currentTarget.style.color = "#1e293b";
};

const GuideAndInsights = ({ activeTab }) => {
  const [showVerifiedQRGuideModal, setShowVerifiedQRGuideModal] = useState(false);
  const [showAttentionGuideModal, setShowAttentionGuideModal] = useState(false);
  const [showRevenueGuideModal, setShowRevenueGuideModal] = useState(false);
  const [showSystemHealthGuideModal, setShowSystemHealthGuideModal] = useState(false);

  if (activeTab !== "guide") return null;

  return (
    <>
      <div className="view-container animate-fade-in">
        <div style={{ padding: "20px" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "20px",
            }}
          >
            {/* Verified QR conversions Card */}
            <div
              style={cardBase}
              onMouseEnter={hoverIn}
              onMouseLeave={hoverOut}
            >
              <QrCode
                size={32}
                style={{ marginBottom: "12px", color: "#10b981" }}
              />
              <h3 style={{ margin: "0 0 8px 0", fontSize: "18px" }}>
                Verified QR conversions
              </h3>
              <p style={{ margin: "0", fontSize: "14px", color: "#64748b" }}>
                View QR code scan data
              </p>
              <button
                onClick={() => setShowVerifiedQRGuideModal(true)}
                style={cardBtnStyle}
                onMouseEnter={btnHoverIn}
                onMouseLeave={btnHoverOut}
              >
                <Eye size={16} />
                View Details
              </button>
            </div>

            {/* System Health Card */}
            <div
              style={cardBase}
              onMouseEnter={hoverIn}
              onMouseLeave={hoverOut}
            >
              <Activity
                size={32}
                style={{ marginBottom: "12px", color: "#3b82f6" }}
              />
              <h3 style={{ margin: "0 0 8px 0", fontSize: "18px" }}>
                System Health
              </h3>
              <p style={{ margin: "0", fontSize: "14px", color: "#64748b" }}>
                How the system checks itself
              </p>
              <button
                onClick={() => setShowSystemHealthGuideModal(true)}
                style={cardBtnStyle}
                onMouseEnter={btnHoverIn}
                onMouseLeave={btnHoverOut}
              >
                <Eye size={16} />
                View Details
              </button>
            </div>

            {/* Attention Assurance Card */}
            <div
              style={cardBase}
              onMouseEnter={hoverIn}
              onMouseLeave={hoverOut}
            >
              <Target
                size={32}
                style={{ marginBottom: "12px", color: "#f59e0b" }}
              />
              <h3 style={{ margin: "0 0 8px 0", fontSize: "18px" }}>
                Attention Assurance
              </h3>
              <p style={{ margin: "0", fontSize: "14px", color: "#64748b" }}>
                Monitor attention metrics
              </p>
              <button
                onClick={() => setShowAttentionGuideModal(true)}
                style={cardBtnStyle}
                onMouseEnter={btnHoverIn}
                onMouseLeave={btnHoverOut}
              >
                <Eye size={16} />
                View Details
              </button>
            </div>

            {/* Wallet Reconciliation Card */}
            <div
              style={cardBase}
              onMouseEnter={hoverIn}
              onMouseLeave={hoverOut}
            >
              <Wallet
                size={32}
                style={{ marginBottom: "12px", color: "#8b5cf6" }}
              />
              <h3 style={{ margin: "0 0 8px 0", fontSize: "18px" }}>
                Wallet Reconciliation
              </h3>
              <p style={{ margin: "0", fontSize: "14px", color: "#64748b" }}>
                Check your wallet activity
              </p>
              <button
                onClick={() => setShowRevenueGuideModal(true)}
                style={cardBtnStyle}
                onMouseEnter={btnHoverIn}
                onMouseLeave={btnHoverOut}
              >
                <Eye size={16} />
                View Details
              </button>
            </div>
          </div>
        </div>
      </div>

      <VerifiedQRGuideModal
        show={showVerifiedQRGuideModal}
        onClose={() => setShowVerifiedQRGuideModal(false)}
      />
      <SystemHealthGuideModal
        show={showSystemHealthGuideModal}
        onClose={() => setShowSystemHealthGuideModal(false)}
      />
      <AttentionGuideModal
        show={showAttentionGuideModal}
        onClose={() => setShowAttentionGuideModal(false)}
      />
      <RevenueGuideModal
        show={showRevenueGuideModal}
        onClose={() => setShowRevenueGuideModal(false)}
      />
    </>
  );
};

export default GuideAndInsights;
