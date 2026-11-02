import React, { useEffect, useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { QueueContext } from "../../context/QueueContext";
import { operations, isVerified } from "./systemHealthData";
import { ShieldIcon } from "./Icons";
import "./SystemHealth.css";

export default function SystemHealthDetails() {
  const { hash } = useLocation();
  const { setActiveTab } = useContext(QueueContext);

  useEffect(() => {
    setActiveTab("systemhealth");
    return () => setActiveTab(null);
  }, [setActiveTab]);

  // Keep the details page at the top. Hash links + scrollIntoView were jumping
  // the card under the fixed breadcrumb (looked like a mid-page landing).
  useEffect(() => {
    const reset = () => {
      window.scrollTo(0, 0);
      const scroller = document.querySelector(".shd-page");
      if (scroller) scroller.scrollTop = 0;
    };
    reset();
    const t0 = window.setTimeout(reset, 0);
    const t1 = window.setTimeout(reset, 50);
    return () => {
      window.clearTimeout(t0);
      window.clearTimeout(t1);
    };
  }, [hash]);

  const activeId = hash ? hash.slice(1) : "";

  return (
    <div className="shd-page">
      <video className="sha-bg-video" autoPlay loop muted playsInline>
        <source src="/background.mp4" type="video/mp4" />
      </video>
      <div className="sha-bg-overlay" />

      <div className="shd-page-inner">
        <h2 className="shd-heading">How the System Checks Itself</h2>

        {operations.map((op) => {
          const ok = isVerified(op);
          const isActive = activeId === op.id;

          return (
            <article
              key={op.id}
              id={op.id}
              className={`shd-card${isActive ? " is-active" : ""}`}
            >
              <div className="shd-card-head">
                <div>
                  <h3 className="shd-name">{op.name}</h3>
                  <div className="sh-line">{op.line}</div>
                </div>
                <div className={`sh-status row ${ok ? "" : "warn"}`}>
                  <ShieldIcon ok={ok} />
                  <span>{ok ? "Verified" : "Review"}</span>
                </div>
              </div>

              <div className="shd-body">
                <div className="shd-steps">
                  <div className="shd-label yellow">HOW IT WORKS</div>
                  <ol>
                    {op.steps.map((step, i) => (
                      <li key={i}>
                        <span className="shd-step-num">{i + 1}</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="shd-side">
                  <div className="shd-box">
                    <div className="shd-label">RIGHT NOW</div>
                    <div className={`shd-big ${ok ? "" : "warn"}`}>{op.now}</div>
                    <div className="shd-small">{op.nowLabel}</div>
                  </div>

                  <div className="shd-pair">
                    <div className="shd-box">
                      <div className="shd-label">ISSUES 24H</div>
                      <div className={`shd-mid ${op.issues > 0 ? "warn" : ""}`}>
                        {op.issues}
                      </div>
                    </div>
                    <div className="shd-box">
                      <div className="shd-label">RESOLVED</div>
                      <div
                        className={`shd-mid ${op.resolved > 0 ? "good" : ""}`}
                      >
                        {op.resolved}
                      </div>
                    </div>
                  </div>

                  <div className="shd-box">
                    <div className="shd-label">HEALTHY RANGE</div>
                    <div className="shd-strong">{op.healthy}</div>
                  </div>

                  <div className="shd-box">
                    <div className="shd-label">IF SOMETHING GOES WRONG</div>
                    <div className="shd-small">{op.ifWrong}</div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}

        <Link to="/system-health" className="sh-btn shd-back">
          ‹ Back to System Health
        </Link>
      </div>
    </div>
  );
}
