import React, { useEffect, useState } from "react";
import "./splash.css";

export default function Splash() {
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
      </div>
    </div>
  );
}