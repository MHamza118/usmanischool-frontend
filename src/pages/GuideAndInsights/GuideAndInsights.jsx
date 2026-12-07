import { useState } from "react";
import {
  QrCode,
  Target,
  Wallet,
} from "lucide-react";
import VerifiedQRGuideModal from "./VerifiedQRGuideModal";
import AttentionGuideModal from "./AttentionGuideModal";
import RevenueGuideModal from "./RevenueGuideModal";

const cardBase = {
  padding: "30px",
  background: "white",
  border: "1px solid #e2e8f0",
  borderRadius: "8px",
  position: "relative",
  textAlign: "center",
  transition: "all 0.2s",
  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  cursor: "pointer",
};

const hoverIn = (e) => {
  e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
  e.currentTarget.style.transform = "translateY(-2px)";
};

const hoverOut = (e) => {
  e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.1)";
  e.currentTarget.style.transform = "translateY(0)";
};

const GuideAndInsights = ({ activeTab }) => {
  const [guideModal, setGuideModal] = useState(null);

  if (activeTab !== "guide") return null;

  return (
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
            role="button"
            tabIndex={0}
            style={{
              ...cardBase,
              gridColumn: "1 / -1",
              maxWidth: "700px",
              justifySelf: "center",
              width: "100%",
            }}
            onMouseEnter={hoverIn}
            onMouseLeave={hoverOut}
            onClick={() => setGuideModal("qr")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setGuideModal("qr");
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
          </div>

          {/* Attention Assurance Card */}
          <div
            role="button"
            tabIndex={0}
            style={cardBase}
            onMouseEnter={hoverIn}
            onMouseLeave={hoverOut}
            onClick={() => setGuideModal("attention")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setGuideModal("attention");
            }}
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
          </div>

          {/* Wallet Reconciliation Card */}
          <div
            role="button"
            tabIndex={0}
            style={cardBase}
            onMouseEnter={hoverIn}
            onMouseLeave={hoverOut}
            onClick={() => setGuideModal("revenue")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setGuideModal("revenue");
            }}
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
          </div>
        </div>
      </div>

      <VerifiedQRGuideModal
        show={guideModal === "qr"}
        onClose={() => setGuideModal(null)}
      />
      <AttentionGuideModal
        show={guideModal === "attention"}
        onClose={() => setGuideModal(null)}
      />
      <RevenueGuideModal
        show={guideModal === "revenue"}
        onClose={() => setGuideModal(null)}
      />
    </div>
  );
};

export default GuideAndInsights;
