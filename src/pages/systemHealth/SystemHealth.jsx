import React, { useState, useEffect, useContext } from "react";
import { QueueContext } from "../../context/QueueContext";
import { operations, isVerified, SYSTEM_HEALTH_OPERATIONS } from "./systemHealthData";
import { ShieldIcon } from "./Icons";
import "./SystemHealth.css";

export { SYSTEM_HEALTH_OPERATIONS };

export default function SystemHealth() {
  const { setActiveTab } = useContext(QueueContext);
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    setActiveTab("systemhealth");
    return () => setActiveTab(null);
  }, [setActiveTab]);

  const toggle = (id) => setOpenId(openId === id ? null : id);

  return (
    <div className="system-health-container">
      <video className="sha-bg-video" autoPlay loop muted playsInline>
        <source src="/background.mp4" type="video/mp4" />
      </video>
      <div className="sha-bg-overlay" />

      <div className="sha-content">
        <section className="sh-panel" aria-label="System operations">
          <div className="sh-grid sh-head">
            <div className="sh-title">SYSTEM OPERATIONS</div>
            <div className="sh-label">SEARCHED</div>
            <div className="sh-label">DETECTED</div>
            <div className="sh-label">RESOLVED</div>
            <div className="sh-label">STATUS</div>
          </div>

          <div className="sh-list">
            {operations.map((op) => {
              const ok = isVerified(op);
              const isOpen = openId === op.id;

              return (
                <div
                  key={op.id}
                  className={`sh-item ${isOpen ? "is-open" : ""}`}
                >
                  <button
                    type="button"
                    className="sh-grid sh-row"
                    onClick={() => toggle(op.id)}
                    aria-expanded={isOpen}
                    aria-label={`${op.name} details`}
                  >
                    <div>
                      <div className="sh-name">{op.name}</div>
                    </div>

                    <div className="sh-num sh-num-empty">[       ]</div>

                    <div className="sh-num">
                      [{" "}
                      <span className={op.issues > 0 ? "warn" : ""}>
                        {op.issues}
                      </span>{" "}
                      ]
                    </div>

                    <div className="sh-num">
                      [{" "}
                      <span className={op.resolved > 0 ? "good" : ""}>
                        {op.resolved}
                      </span>{" "}
                      ]
                    </div>

                    <div className={`sh-status ${ok ? "" : "warn"}`}>
                      <ShieldIcon ok={ok} />
                      <span>{ok ? "Verified" : "Review"}</span>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="sh-summary">
                      <span>{op.summary}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
