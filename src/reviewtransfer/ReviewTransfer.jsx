import React, { useEffect, useState } from 'react';
import './ReviewTransfer.css';

export default function ReviewTransfer() {
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const headingScale = Math.max(
    0.5,
    Math.min(1, (windowWidth - 800) / 400),
  );

  const cards = [
    { titleLine1: "BEGINNING", titleLine2: "BALANCE", value: "", image: "/balance.png" },
    { titleLine1: "VERRIFIED", titleLine2: "CONVERSIONS", value: "", image: "/vc.png" },
    { titleLine1: "FRAUD", titleLine2: "DETECTED", value: "", image: "/frauddetected.png" },
    { titleLine1: "CLEARED FOR", titleLine2: "PAYMENT", value: "", image: "/cfp.png" },
    { titleLine1: "TODAY 'S", titleLine2: "ACTIVITY", value: "", image: "/todayactivity.png" },
    { titleLine1: "END", titleLine2: "BALANCE", value: "", image: "/endbalance.png" },
  ];

  return (
    <div>
      {/* Transparency Section */}
      <div className="afd-transparency-section" style={{ "--afd-hs": headingScale }}>
        <div className="afd-transparency-outer">
          <img src="/starbucks.png" alt="Starbucks" className="afd-brand-img" />
          <div className="afd-transparency-inner">
            {cards.map((card, index) => (
              <div key={index} className="afd-card">
                <div className="afd-card-heading-row">
                  <div className="afd-card-heading">
                    <div className="afd-card-title">{card.titleLine1}</div>
                    <div className="afd-card-title">{card.titleLine2}</div>
                  </div>
                </div>
                <div className="afd-card-body">
                  <div className="afd-card-img-wrap">
                    <img
                      src={card.image}
                      alt={card.titleLine2}
                      className="afd-card-img"
                    />
                  </div>
                  <div className="afd-card-value">{card.value}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="afd-cmo-block">
            <div className="afd-cmo-box"></div>
            <div className="afd-cmo-label">Procurement</div>
            <div className="afd-cmo-box"></div>
            <div className="afd-cmo-label">CMO</div>
          </div>
        </div>
      </div>

      {/* Yellow Divider */}
      <div className="yellow-divider"></div>

      <div className="review-container">
        <div className="review-card">
          {/* Header Section */}
          <div className="review-header">
            <h2 className="review-title">Review & Authorize Transfer</h2>
            <p className="review-subtitle">
              Confirm the transfer details before funds are moved.
            </p>
          </div>

          {/* Content Layout */}
          <div className="review-content">
            {/* Left Details Panel */}
            <div className="details-panel">
              <div className="detail-row">
                <div className="detail-label">FROM</div>
                <div className="detail-value">
                  <span className="account-title">JPMorgan Chase Corporate Account</span>
                  <span className="account-sub">110-37-69428 HOLDING 001</span>
                </div>
              </div>

              <div className="detail-row">
                <div className="detail-label">TO</div>
                <div className="detail-value">
                  <span className="account-title">Starbucks iPause Brand Wallet</span>
                  <span className="account-sub">110-37-7569 STBKS HOLDING 01</span>
                </div>
              </div>

              <div className="detail-row">
                <div className="detail-label">TRANSFER AMOUNT</div>
                <div className="detail-value amount">$300,000.00</div>
              </div>

              <div className="detail-row">
                <div className="detail-label">TRANSFER REASON</div>
                <div className="detail-value reason">
                  Recommended replenishment based on verified conversions activity
                </div>
              </div>
            </div>

            {/* Right Verification Card */}
            <div className="verification-card">
              <h3 className="verification-title">
                Second Authorized Verification For Transfer
              </h3>

              <button className="verification-btn">
                <img
                  src="/managefunds.png"
                  alt="Manage Funds"
                  className="verification-img"
                />
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="action-buttons">
            <button className="btn btn-cancel">CANCEL</button>
            <button className="btn btn-transfer">TRANSFER</button>
          </div>
        </div>
      </div>
    </div>
  );
}
