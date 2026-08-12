import React, { useEffect, useState } from "react";
import "./TransparencyHeader.css";

const CARDS = [
  {
    titleLine1: "BEGINNING",
    titleLine2: "BALANCE",
    value: "",
    image: "/balance.png",
  },
  {
    titleLine1: "VERRIFIED",
    titleLine2: "CONVERSIONS",
    value: "",
    image: "/vc.png",
  },
  {
    titleLine1: "FRAUD",
    titleLine2: "DETECTED",
    value: "",
    image: "/frauddetected.png",
  },
  {
    titleLine1: "CLEARED FOR",
    titleLine2: "PAYMENT",
    value: "",
    image: "/cfp.png",
  },
  {
    titleLine1: "TODAY 'S",
    titleLine2: "ACTIVITY",
    value: "",
    image: "/todayactivity.png",
  },
  {
    titleLine1: "END",
    titleLine2: "BALANCE",
    value: "",
    image: "/endbalance.png",
  },
];

export default function TransparencyHeader({ showDivider = true }) {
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

  return (
    <>
      <div
        className="afd-transparency-section"
        style={{ "--afd-hs": headingScale }}
      >
        <div className="afd-transparency-outer">
          <img
            src="/starbucks.png"
            alt="Starbucks"
            className="afd-brand-img"
          />
          <div className="afd-transparency-inner">
            {CARDS.map((card, index) => (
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
      {showDivider && <div className="yellow-divider"></div>}
    </>
  );
}