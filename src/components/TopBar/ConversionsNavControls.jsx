import React, { useId } from "react";

/* iPause Ledger – Verified Conversions nav controls (from NavigationBar design) */

const C = {
  outline: "#050E75",
  rim: "#2652E6",
  shine: "#82B3F6",
  bottomLine: "#2A68ED",
  lip: "#011258",
  textDark: "#0B2369",
};

const FACE_STOPS = [
  [0, "#2350B8"],
  [0.18, "#1D40A4"],
  [0.4, "#163796"],
  [0.62, "#123088"],
  [0.85, "#0D2772"],
  [1, "#0B2369"],
];

const faceGradient = `linear-gradient(180deg, ${FACE_STOPS.map(
  ([o, c]) => `${c} ${o * 100}%`,
).join(", ")})`;

const textShadow = "0 1px 2px rgba(1,10,60,0.6)";

const button3D = (fontSize) => ({
  height: 40,
  padding: "0 16px",
  boxSizing: "border-box",
  border: `1.5px solid ${C.outline}`,
  borderRadius: 14,
  background: faceGradient,
  boxShadow: `inset 0 2px 1px ${C.shine}, inset 0 -2px 0 ${C.bottomLine}, inset 0 0 0 3px ${C.rim}, 0 4px 0 ${C.lip}, 0 8px 14px rgba(2,11,66,0.45)`,
  flexShrink: 0,
  color: "#FFFFFF",
  font: "inherit",
  fontSize,
  fontWeight: 700,
  textShadow,
  cursor: "pointer",
  fontFamily: "'Saira Semi Condensed', 'Segoe UI', sans-serif",
});

const iconButton = {
  width: 40,
  height: 40,
  padding: 0,
  border: 0,
  background: "transparent",
  cursor: "pointer",
  display: "inline-flex",
  flexShrink: 0,
  alignItems: "center",
  justifyContent: "center",
};

const divider = {
  width: 2,
  height: 30,
  flexShrink: 0,
  background: "#8890A0",
  boxShadow: "1px 0 0 #E6E9EE",
};

const numberBox = (minWidth) => ({
  minWidth,
  height: 22,
  padding: "0 8px",
  boxSizing: "border-box",
  border: `1.5px solid ${C.rim}`,
  borderRadius: 6,
  background: "linear-gradient(180deg, #FFFFFF 0%, #DCE6F7 100%)",
  color: C.textDark,
  textShadow: "none",
  boxShadow: "inset 0 1px 2px rgba(11,35,105,0.3)",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
});

const FaceGradient = ({ id }) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    {FACE_STOPS.map(([o, c]) => (
      <stop key={o} offset={o} stopColor={c} />
    ))}
  </linearGradient>
);

export const ArrowButton = ({ direction, label, width = 96, fontSize = 13, onClick, className = "" }) => {
  const gid = useId().replace(/:/g, "");
  const w = width;
  const head = 28;
  const d =
    direction === "right"
      ? `M2 9 H${w - head} V2 L${w - 2} 22 L${w - head} 42 V35 H2 Z`
      : `M${w - 2} 9 H${head} V2 L2 22 L${head} 42 V35 H${w - 2} Z`;
  const shine =
    direction === "right" ? `M4 11 H${w - head + 2} V6.5` : `M${w - 4} 11 H${head - 2} V6.5`;

  return (
    <button
      type="button"
      className={`cnv-nav-btn cnv-arrow-btn ${className}`}
      onClick={onClick}
      style={{
        position: "relative",
        width: w,
        minWidth: w,
        height: 44,
        flexShrink: 0,
        padding: 0,
        border: 0,
        background: "transparent",
        color: "#FFFFFF",
        fontFamily: "'Saira Semi Condensed', 'Segoe UI', sans-serif",
        fontSize,
        fontWeight: 700,
        textShadow,
        cursor: "pointer",
        ["--cnv-arrow-w"]: `${w}px`,
      }}
    >
      <svg
        style={{ position: "absolute", inset: 0, overflow: "visible" }}
        width={w}
        height={44}
        viewBox={`0 0 ${w} 44`}
        aria-hidden="true"
      >
        <defs>
          <FaceGradient id={gid} />
        </defs>
        <path d={d} fill="none" stroke={C.outline} strokeWidth={5} strokeLinejoin="round" />
        <path d={d} fill={`url(#${gid})`} stroke={C.rim} strokeWidth={2.5} strokeLinejoin="round" />
        <path d={shine} fill="none" stroke={C.shine} strokeWidth={1.6} />
      </svg>
      <span
        style={{
          position: "relative",
          display: "block",
          textAlign: "center",
          ...(direction === "right" ? { paddingRight: 22 } : { paddingLeft: 22 }),
        }}
      >
        {label}
      </span>
    </button>
  );
};

export const MenuIcon = () => {
  const face = useId().replace(/:/g, "");
  const bar = useId().replace(/:/g, "");
  return (
    <svg width="42" height="40" viewBox="0 0 42 40" aria-hidden="true">
      <defs>
        <linearGradient id={bar} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.shine} />
          <stop offset="1" stopColor={C.rim} />
        </linearGradient>
        <FaceGradient id={face} />
      </defs>
      <rect x="1.5" y="1.5" width="39" height="37" rx="7" fill={`url(#${face})`} stroke={C.outline} strokeWidth="1.5" />
      <rect x="3.5" y="3.5" width="35" height="33" rx="5.5" fill="none" stroke={C.rim} strokeWidth="2" />
      <path d="M6 5 H36" stroke={C.shine} strokeWidth="1.5" strokeLinecap="round" />
      {[11, 18, 25].map((y) => (
        <rect key={y} x="10" y={y} width="22" height="4" rx="2" fill={`url(#${bar})`} />
      ))}
    </svg>
  );
};

export const SearchCalendarIcon = () => {
  const lens = useId().replace(/:/g, "");
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <radialGradient id={lens} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#E8F1FF" />
          <stop offset="1" stopColor="#9DBCEB" />
        </radialGradient>
      </defs>
      <path d="M26 26 L36 36" stroke={C.outline} strokeWidth="5.5" strokeLinecap="round" />
      <path d="M26 26 L36 36" stroke={C.rim} strokeWidth="3" strokeLinecap="round" />
      <circle cx="17" cy="17" r="13.5" fill={`url(#${lens})`} stroke="#163796" strokeWidth="3" />
      <rect x="9.5" y="10.5" width="15" height="13" rx="1.5" fill="#FFFFFF" stroke="#1D40A4" strokeWidth="1.3" />
      <rect x="9.5" y="10.5" width="15" height="3" fill="#1D40A4" />
      <path d="M12.5 8.5v3.5M21.5 8.5v3.5" stroke="#1D40A4" strokeWidth="1.5" strokeLinecap="round" />
      <g fill="#1D40A4">
        {[15.3, 19].map((y) =>
          [11.3, 15.3, 19.3].map((x) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="2.3" height="2" />
          )),
        )}
      </g>
    </svg>
  );
};

export const ReportIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M4 2.5h9.5l4.5 4.5v12.5a1.5 1.5 0 01-1.5 1.5H4a1.5 1.5 0 01-1.5-1.5V4A1.5 1.5 0 014 2.5z"
      fill="#F4F5FA"
      stroke="#C2C6D2"
      strokeWidth="0.8"
    />
    <path d="M13.5 2.5V7H18" fill="#DCE0EA" stroke="#C2C6D2" strokeWidth="0.8" strokeLinejoin="round" />
    <path d="M5.5 9h7M5.5 12h7M5.5 15h4" stroke="#1D40A4" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="17" cy="17.5" r="5.5" fill="#163796" stroke="#FFFFFF" strokeWidth="1.6" />
    <path d="M17 15v5M14.5 17.5h5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const BellIcon = () => {
  const g = useId().replace(/:/g, "");
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={C.textDark} />
          <stop offset="0.4" stopColor={C.rim} />
          <stop offset="1" stopColor={C.textDark} />
        </linearGradient>
      </defs>
      <path
        d="M20 4.5c1.4 0 2.4 1 2.4 2.3v1.1c4.6 1.1 7.4 5 7.4 10v6.3l3.4 4.6v1.7H6.8v-1.7l3.4-4.6v-6.3c0-5 2.8-8.9 7.4-10V6.8c0-1.3 1-2.3 2.4-2.3z"
        fill={`url(#${g})`}
        stroke={C.outline}
        strokeWidth="1.2"
      />
      <path d="M16 32.5a4 4 0 008 0z" fill="#1D40A4" stroke={C.outline} strokeWidth="1" />
    </svg>
  );
};

export const MonitorIcon = () => (
  <svg width="42" height="40" viewBox="0 0 42 40" fill="none" aria-hidden="true">
    <rect x="3" y="7" width="36" height="22" rx="1.5" stroke="#163796" strokeWidth="2.4" />
    <path d="M15 34h12M21 29v5" stroke="#163796" strokeWidth="2.4" strokeLinecap="round" />
    <path
      d="M7 19h6l2-5 3 9 2.5-6 1.5 2h3"
      stroke={C.rim}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="31" cy="18" r="5" stroke="#163796" strokeWidth="1.8" />
    <path
      d="M28.6 18.2l1.7 1.7 3.2-3.4"
      stroke="#163796"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const HelpIcon = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <circle cx="20" cy="20" r="16.5" stroke={C.rim} strokeWidth="2" />
    <circle cx="20" cy="20" r="14" stroke={C.textDark} strokeWidth="2.6" />
    <path
      d="M15.3 16a4.8 4.8 0 019.4 1.3c0 3.3-4.7 3.9-4.7 6.7"
      stroke={C.textDark}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="20" cy="29" r="1.9" fill={C.textDark} />
  </svg>
);

export const NavDivider = () => <span style={divider} aria-hidden="true" className="cnv-nav-divider" />;

export const FaceButton = ({ children, onClick, className = "", style = {}, fontSize = 13, ...rest }) => (
  <button
    type="button"
    className={`cnv-nav-btn cnv-face-btn ${className}`}
    onClick={onClick}
    style={{ ...button3D(fontSize), ...style }}
    {...rest}
  >
    {children}
  </button>
);

export const IconNavButton = ({ children, onClick, className = "", style = {}, ...rest }) => (
  <button
    type="button"
    className={`cnv-nav-btn cnv-icon-btn ${className}`}
    onClick={onClick}
    style={{ ...iconButton, ...style }}
    {...rest}
  >
    {children}
  </button>
);

export const VerifiedConversionsCounter = ({ shown, total, fontSize = 13 }) => (
  <div
    className="cnv-verified-counter"
    style={{
      ...button3D(fontSize),
      padding: "0 14px 0 5px",
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      cursor: "default",
    }}
    aria-label={`Last ${shown} of ${total} Verified Conversions`}
  >
    <span
      style={{
        height: 30,
        padding: "0 4px 0 10px",
        boxSizing: "border-box",
        border: `1px solid ${C.outline}`,
        borderRadius: 10,
        background: "linear-gradient(180deg, #0B2369 0%, #123088 100%)",
        boxShadow: `inset 0 2px 3px rgba(1,10,60,0.6), 0 1px 0 ${C.shine}`,
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
      }}
    >
      <span>Last</span>
      <span style={numberBox(38)}>{shown}</span>
      <span>of</span>
      <span style={numberBox(70)}>{total}</span>
    </span>
    <span>Verified Conversions</span>
  </div>
);

export { button3D, iconButton, C };
