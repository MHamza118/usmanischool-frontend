import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./splash.css";

export default function Splash({ onComplete }) {
  const navigate = useNavigate();
  const [logoDone, setLogoDone] = useState(false);
  const [fingerHidden, setFingerHidden] = useState(false);

  useEffect(() => {
    if (logoDone) {
      const timer = setTimeout(() => setFingerHidden(true), 4000);
      return () => clearTimeout(timer);
    }
  }, [logoDone]);

  return (
    <div className="splash-screen">
      <video className="splash-video" autoPlay muted loop playsInline>
        <source src="/background.mp4" type="video/mp4" />
      </video>
      <div className="splash-overlay"></div>

      {fingerHidden && (
        <div className="splash-topbar">
          {["our story", "placeholder 1", "placeholder2"].map((label) => (
            <button key={label} className="splash-top-btn">
              <img className="splash-top-btn-icon" src="/ii.png" alt="" />
              <span>{label}</span>
            </button>
          ))}
          <button
            className="splash-top-btn"
            onClick={() => {
              navigate("/login");
              if (onComplete) onComplete();
            }}
          >
            <img className="splash-top-btn-icon" src="/ii.png" alt="" />
            <span>login</span>
          </button>
        </div>
      )}

      <div className="splash-logo-container">
        <img
          className="splash-logo"
          src="/logo1.png"
          alt="iPauseAds"
          onAnimationEnd={() => setLogoDone(true)}
        />
        {logoDone && (
          <img
            className={`splash-finger${fingerHidden ? " splash-finger-hide" : ""}`}
            src="/finger.png"
            alt=""
          />
        )}
        {fingerHidden && <div className="splash-tagline">WE OWN THE PAUSE</div>}
      </div>
    </div>
  );
}