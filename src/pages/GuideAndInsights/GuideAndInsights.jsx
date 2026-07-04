import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  PauseCircle,
  QrCode,
  Target,
  Wallet,
} from "lucide-react";
import PauseGuideModal from "./PauseGuideModal";
import VerifiedQRGuideModal from "./VerifiedQRGuideModal";
import AttentionGuideModal from "./AttentionGuideModal";
import RevenueGuideModal from "./RevenueGuideModal";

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

const topBtnStyle = {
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

const GuideAndInsights = ({ activeTab }) => {
  const navigate = useNavigate();
  const [showPauseGuideModal, setShowPauseGuideModal] = useState(false);
  const [showVerifiedQRGuideModal, setShowVerifiedQRGuideModal] = useState(false);
  const [showAttentionGuideModal, setShowAttentionGuideModal] = useState(false);
  const [showRevenueGuideModal, setShowRevenueGuideModal] = useState(false);

  if (activeTab !== "guide") return null;

  return (
    <>
      <div className="view-container animate-fade-in">
        <div style={{ padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: "20px" }}>
            <button
              onClick={() => navigate("/guide")}
              style={topBtnStyle}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#112c4e";
                e.currentTarget.style.color = "#ffffff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#e8e8e8";
                e.currentTarget.style.color = "#1e293b";
              }}
            >
              <Eye size={16} />
              View Details
            </button>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "20px",
            }}
          >
            {/* Pause Opportunities Card */}
            <div
              style={cardBase}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <PauseCircle
                size={32}
                style={{ marginBottom: "12px", color: "#3b82f6" }}
              />
              <h3 style={{ margin: "0 0 8px 0", fontSize: "18px" }}>
                Pause Opportunities
              </h3>
              <p style={{ margin: "0", fontSize: "14px", color: "#64748b" }}>
                Track pause moments and conversions
              </p>
              <button
                onClick={() => setShowPauseGuideModal(true)}
                style={cardBtnStyle}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#112c4e";
                  e.currentTarget.style.color = "#ffffff";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#e8e8e8";
                  e.currentTarget.style.color = "#1e293b";
                }}
              >
                <Eye size={16} />
                View Details
              </button>
            </div>

            {/* Verified QR conversions Card */}
            <div
              style={cardBase}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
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
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#112c4e";
                  e.currentTarget.style.color = "#ffffff";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#e8e8e8";
                  e.currentTarget.style.color = "#1e293b";
                }}
              >
                <Eye size={16} />
                View Details
              </button>
            </div>

            {/* Attention Spotlight Card */}
            <div
              style={cardBase}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <Target
                size={32}
                style={{ marginBottom: "12px", color: "#f59e0b" }}
              />
              <h3 style={{ margin: "0 0 8px 0", fontSize: "18px" }}>
                Attention Spotlight
              </h3>
              <p style={{ margin: "0", fontSize: "14px", color: "#64748b" }}>
                Monitor attention metrics
              </p>
              <button
                onClick={() => setShowAttentionGuideModal(true)}
                style={cardBtnStyle}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#112c4e";
                  e.currentTarget.style.color = "#ffffff";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#e8e8e8";
                  e.currentTarget.style.color = "#1e293b";
                }}
              >
                <Eye size={16} />
                View Details
              </button>
            </div>

            {/* Your Wallet Card */}
            <div
              style={cardBase}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <Wallet
                size={32}
                style={{ marginBottom: "12px", color: "#8b5cf6" }}
              />
              <h3 style={{ margin: "0 0 8px 0", fontSize: "18px" }}>
                Your Wallet
              </h3>
              <p style={{ margin: "0", fontSize: "14px", color: "#64748b" }}>
                Check your wallet activity
              </p>
              <button
                onClick={() => setShowRevenueGuideModal(true)}
                style={cardBtnStyle}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#112c4e";
                  e.currentTarget.style.color = "#ffffff";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#e8e8e8";
                  e.currentTarget.style.color = "#1e293b";
                }}
              >
                <Eye size={16} />
                View Details
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Guide Modals */}
      <PauseGuideModal
        show={showPauseGuideModal}
        onClose={() => setShowPauseGuideModal(false)}
      />
      <VerifiedQRGuideModal
        show={showVerifiedQRGuideModal}
        onClose={() => setShowVerifiedQRGuideModal(false)}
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
