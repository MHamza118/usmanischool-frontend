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

const px = (n, scale, min = 1) => Math.max(min, Math.round(n * scale));

const button3D = (fontSize, scale = 1) => ({
  height: px(40, scale, 24),
  padding: `0 ${px(16, scale, 6)}px`,
  boxSizing: "border-box",
  border: `${Math.max(1, 1.5 * scale)}px solid ${C.outline}`,
  borderRadius: px(14, scale, 8),
  background: faceGradient,
  boxShadow: `inset 0 ${px(2, scale)}px 1px ${C.shine}, inset 0 -${px(2, scale)}px 0 ${C.bottomLine}, inset 0 0 0 ${px(3, scale, 2)}px ${C.rim}, 0 ${px(4, scale, 2)}px 0 ${C.lip}, 0 ${px(8, scale, 3)}px ${px(14, scale, 6)}px rgba(2,11,66,0.45)`,
  flexShrink: 0,
  color: "#FFFFFF",
  font: "inherit",
  fontSize,
  fontWeight: 700,
  textShadow,
  cursor: "pointer",
  fontFamily: "'Saira Semi Condensed', 'Segoe UI', sans-serif",
});

const iconButton = (scale = 1) => ({
  width: px(40, scale, 24),
  height: px(40, scale, 24),
  padding: 0,
  border: 0,
  background: "transparent",
  cursor: "pointer",
  display: "inline-flex",
  flexShrink: 0,
  alignItems: "center",
  justifyContent: "center",
});

const dividerStyle = (scale = 1) => ({
  width: px(2, scale, 1),
  height: px(30, scale, 16),
  flexShrink: 0,
  background: "#8890A0",
  boxShadow: "1px 0 0 #E6E9EE",
});

const numberBox = (minWidth, scale = 1) => ({
  minWidth: px(minWidth, scale, 20),
  height: px(22, scale, 14),
  padding: `0 ${px(8, scale, 3)}px`,
  boxSizing: "border-box",
  border: `${Math.max(1, 1.5 * scale)}px solid ${C.rim}`,
  borderRadius: px(6, scale, 3),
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

export const ArrowButton = ({
  direction,
  label,
  width = 96,
  fontSize = 13,
  scale = 1,
  onClick,
  className = "",
}) => {
  const gid = useId().replace(/:/g, "");
  const w = px(width, scale, 56);
  const h = px(44, scale, 28);
  const head = px(28, scale, 16);
  const d =
    direction === "right"
      ? `M2 ${px(9, scale, 5)} H${w - head} V2 L${w - 2} ${h / 2} L${w - head} ${h - 2} V${h - px(9, scale, 5)} H2 Z`
      : `M${w - 2} ${px(9, scale, 5)} H${head} V2 L2 ${h / 2} L${head} ${h - 2} V${h - px(9, scale, 5)} H${w - 2} Z`;
  const shine =
    direction === "right"
      ? `M4 ${px(11, scale, 6)} H${w - head + 2} V${px(6.5, scale, 4)}`
      : `M${w - 4} ${px(11, scale, 6)} H${head - 2} V${px(6.5, scale, 4)}`;
  const tipPad = px(22, scale, 12);

  return (
    <button
      type="button"
      className={`cnv-nav-btn cnv-arrow-btn ${className}`}
      onClick={onClick}
      style={{
        position: "relative",
        width: w,
        minWidth: w,
        maxWidth: w,
        height: h,
        flexShrink: 1,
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
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        aria-hidden="true"
      >
        <defs>
          <FaceGradient id={gid} />
        </defs>
        <path
          d={d}
          fill="none"
          stroke={C.outline}
          strokeWidth={Math.max(2, 5 * scale)}
          strokeLinejoin="round"
        />
        <path
          d={d}
          fill={`url(#${gid})`}
          stroke={C.rim}
          strokeWidth={Math.max(1.2, 2.5 * scale)}
          strokeLinejoin="round"
        />
        <path
          d={shine}
          fill="none"
          stroke={C.shine}
          strokeWidth={Math.max(1, 1.6 * scale)}
        />
      </svg>
      <span
        style={{
          position: "relative",
          display: "block",
          textAlign: "center",
          ...(direction === "right" ? { paddingRight: tipPad } : { paddingLeft: tipPad }),
        }}
      >
        {label}
      </span>
    </button>
  );
};

export const MenuIcon = ({ scale = 1 }) => {
  const face = useId().replace(/:/g, "");
  const bar = useId().replace(/:/g, "");
  const w = px(42, scale, 24);
  const h = px(40, scale, 22);
  return (
    <svg width={w} height={h} viewBox="0 0 42 40" aria-hidden="true">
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

export const SearchCalendarIcon = ({ scale = 1 }) => {
  const lens = useId().replace(/:/g, "");
  const s = px(40, scale, 22);
  return (
    <svg width={s} height={s} viewBox="0 0 40 40" aria-hidden="true">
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

export const ReportIcon = ({ scale = 1, size = 16 }) => {
  const s = px(size, scale, 12);
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true">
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
};

export const BellIcon = ({ scale = 1 }) => {
  const g = useId().replace(/:/g, "");
  const s = px(40, scale, 22);
  return (
    <svg width={s} height={s} viewBox="0 0 40 40" aria-hidden="true">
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

export const MonitorIcon = ({ scale = 1 }) => {
  const w = px(42, scale, 24);
  const h = px(40, scale, 22);
  return (
    <svg width={w} height={h} viewBox="0 0 42 40" fill="none" aria-hidden="true">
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
};

export const HelpIcon = ({ scale = 1 }) => {
  const s = px(40, scale, 22);
  return (
    <svg width={s} height={s} viewBox="0 0 40 40" fill="none" aria-hidden="true">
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
};

export const NavDivider = ({ scale = 1 }) => (
  <span style={dividerStyle(scale)} aria-hidden="true" className="cnv-nav-divider" />
);

export const FaceButton = ({
  children,
  onClick,
  className = "",
  style = {},
  fontSize = 13,
  scale = 1,
  ...rest
}) => (
  <button
    type="button"
    className={`cnv-nav-btn cnv-face-btn ${className}`}
    onClick={onClick}
    style={{ ...button3D(fontSize, scale), ...style }}
    {...rest}
  >
    {children}
  </button>
);

/** Same 40px height/chrome as Date and View All */
export const AddToReportButton = ({
  fontSize = 13,
  scale = 1,
  onClick,
  onMouseEnter,
  onMouseLeave,
}) => (
  <FaceButton
    fontSize={fontSize}
    scale={scale}
    className="cnv-add-to-report"
    style={{
      padding: `0 ${px(14, scale, 8)}px 0 ${px(10, scale, 6)}px`,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: px(8, scale, 4),
      height: px(40, scale, 24),
      lineHeight: 1,
      boxSizing: "border-box",
    }}
    onClick={onClick}
    onMouseEnter={onMouseEnter}
    onMouseLeave={onMouseLeave}
    aria-label="Add to Report"
  >
    <ReportIcon scale={scale} size={16} />
    <span
      aria-hidden="true"
      style={{
        width: Math.max(1, Math.round(1.5 * scale)),
        height: px(16, scale, 10),
        borderRadius: 1,
        background: "#F4F6F3",
        boxShadow: "0 1px 1px rgba(0,0,0,0.4)",
        flexShrink: 0,
      }}
    />
    Add to Report
  </FaceButton>
);

export const IconNavButton = ({
  children,
  onClick,
  className = "",
  style = {},
  scale = 1,
  ...rest
}) => (
  <button
    type="button"
    className={`cnv-nav-btn cnv-icon-btn ${className}`}
    onClick={onClick}
    style={{ ...iconButton(scale), ...style }}
    {...rest}
  >
    {children}
  </button>
);

export const VerifiedConversionsCounter = ({ shown, total, fontSize = 13, scale = 1 }) => (
  <div
    className="cnv-verified-counter"
    style={{
      ...button3D(fontSize, scale),
      padding: `0 ${px(14, scale, 6)}px 0 ${px(5, scale, 2)}px`,
      display: "inline-flex",
      alignItems: "center",
      gap: px(8, scale, 4),
      cursor: "default",
    }}
    aria-label={`Last ${shown} of ${total} Verified Conversions`}
  >
    <span
      style={{
        height: px(30, scale, 18),
        padding: `0 ${px(4, scale, 2)}px 0 ${px(10, scale, 4)}px`,
        boxSizing: "border-box",
        border: `1px solid ${C.outline}`,
        borderRadius: px(10, scale, 6),
        background: "linear-gradient(180deg, #0B2369 0%, #123088 100%)",
        boxShadow: `inset 0 2px 3px rgba(1,10,60,0.6), 0 1px 0 ${C.shine}`,
        display: "inline-flex",
        alignItems: "center",
        gap: px(6, scale, 3),
      }}
    >
      <span>Last</span>
      <span style={numberBox(38, scale)}>{shown}</span>
      <span>of</span>
      <span style={numberBox(70, scale)}>{total}</span>
    </span>
    <span>Verified Conversions</span>
  </div>
);

export { button3D, iconButton, C };
