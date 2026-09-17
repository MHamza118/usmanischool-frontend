import React, { useState, useEffect, useRef, useContext } from "react";
import { QueueContext } from "../../context/QueueContext";
import "./SystemHealth.css";

export const SYSTEM_HEALTH_OPERATIONS = [
  { id: 1, name: "Timestamp Operations", apiCount: 120 },
  { id: 2, name: "QR Code Routing Operations", apiCount: 165 },
  { id: 3, name: "Verified Conversions Operations", apiCount: 187 },
  { id: 4, name: "Attention Assurance Operations", apiCount: 152 },
  { id: 5, name: "Wallet Reconciliation Operations", apiCount: 194 },
];

const ShieldIcon = () => (
  <div className="sha-shield">
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
      <polyline points="9 12 11 14 15 10"></polyline>
    </svg>
  </div>
);

const SystemHealth = () => {
  const { setActiveTab } = useContext(QueueContext);
  const [displayCounts, setDisplayCounts] = useState(
    SYSTEM_HEALTH_OPERATIONS.map(() => 0),
  );
  const [revealedRows, setRevealedRows] = useState(
    SYSTEM_HEALTH_OPERATIONS.map(() => false),
  );
  const [visibleRows, setVisibleRows] = useState(
    SYSTEM_HEALTH_OPERATIONS.map(() => false),
  );
  const rafRef = useRef(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    setActiveTab("systemhealth");
    return () => setActiveTab(null);
  }, [setActiveTab]);

  useEffect(() => {
    let canceled = false;
    const duration = 1500;

    const runRow = (index) => {
      if (canceled || index >= SYSTEM_HEALTH_OPERATIONS.length) return;
      setVisibleRows((prev) => {
        const next = [...prev];
        next[index] = true;
        return next;
      });
      const target = SYSTEM_HEALTH_OPERATIONS[index].apiCount;
      const startTime = performance.now();

      const animate = (time) => {
        if (canceled) return;
        const progress = Math.min((time - startTime) / duration, 1);
        setDisplayCounts((prev) => {
          const next = [...prev];
          next[index] = Math.round(progress * target);
          return next;
        });
        if (progress < 1) {
          rafRef.current = requestAnimationFrame(animate);
        } else {
          setRevealedRows((prev) => {
            const next = [...prev];
            next[index] = true;
            return next;
          });
          timeoutRef.current = setTimeout(() => runRow(index + 1), 120);
        }
      };

      rafRef.current = requestAnimationFrame(animate);
    };

    runRow(0);

    return () => {
      canceled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <div className="system-health-container">
      <video className="sha-bg-video" autoPlay loop muted playsInline>
        <source src="/background.mp4" type="video/mp4" />
      </video>
      <div className="sha-bg-overlay"></div>

      <div className="sha-content">
        <h1 className="sha-title">SYSTEM HEALTH ANALYSIS</h1>

        <div className="sha-panel">
          <div className="sha-headers">
            <span className="sha-col-label sha-col-ops">SYSTEM OPERATIONS</span>
            <span className="sha-col-badge">CONTROLS CHECKED</span>
            <span className="sha-col-badge">SYSTEM VERIFIED</span>
          </div>

          <div className="sha-list">
            {SYSTEM_HEALTH_OPERATIONS.map((op, idx) => (
              <div key={op.id} className="sha-row">
                {visibleRows[idx] && (
                  <>
                    <div className="sha-op-name">{op.name}</div>
                    <div className="sha-op-count">
                      <span className="sha-brackets">[ &nbsp; {displayCounts[idx]} &nbsp; ]</span>
                    </div>
                    <div className="sha-op-verified">
                      {revealedRows[idx] && <ShieldIcon />}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemHealth;
