import GuideModal from "./GuideModal";

const scrollClass = "system-health-guide-scroll";

const operations = [
  {
    name: "Timestamp Operations",
    line: "Records every ad view at the exact right time.",
    steps: [
      "Every pause, ad view and QR scan gets a time stamp, like a receipt.",
      "Every few minutes, our server checks its clock against an official internet time server.",
      "The gap between the two clocks is measured in milliseconds (1 ms = one-thousandth of a second).",
      "If the gap goes over 50 ms, the server corrects its own clock and logs an issue.",
      "Each time-stamped record is locked into the ledger so it can never be changed later.",
    ],
  },
  {
    name: "QR Code Routing Operations",
    line: "Sends every QR scan to the right advertiser page.",
    steps: [
      "A viewer pauses their show and scans the QR code on the ad.",
      "The scan passes through our server first, which records it.",
      "Our server sends the viewer to the advertiser's page and confirms the page opened.",
      "Every hour, an automatic test visits every active campaign link to catch broken or expired ones.",
      "Success rate = scans that reached the page ÷ all scans.",
    ],
  },
  {
    name: "Verified Conversions Operations",
    line: "Counts only real customers, no duplicates or bots.",
    steps: [
      "An advertiser reports a sign-up, purchase or visit.",
      "We check it links back to a real ad view or QR scan.",
      "We check it happened within the allowed time after the ad (for example 7 days).",
      "We check it is not a duplicate of one already counted.",
      "We check for robot behavior, such as known bot addresses or hundreds of actions from one device.",
      "Only conversions that pass every check are counted and billed.",
    ],
  },
  {
    name: "Attention Assurance Operations",
    line: "Confirms each ad was actually seen.",
    steps: [
      "When a viewer pauses their show, the ad appears on screen.",
      "The player reports how long the ad was shown and whether the screen was visible.",
      "Each ad is checked against the rule: at least 2 seconds on screen and at least half visible.",
      "Ads that fail the rule are filtered out and not counted as views.",
      "Score = ads that passed ÷ all ads shown.",
    ],
  },
  {
    name: "Wallet Reconciliation Operations",
    line: "Makes sure the money recorded matches the money paid.",
    steps: [
      "Every payment in or out is written into the ledger.",
      "Every 15 minutes, each ledger entry is matched to its wallet or bank record.",
      "The amount, account and transaction ID must all match exactly.",
      "Any entry without a match is listed as unreconciled.",
      "The money gap is the total of those unmatched entries.",
    ],
  },
];

const printSections = operations.map((op) => ({
  heading: op.name,
  content: `${op.line} HOW IT WORKS: ${op.steps.join(" ")}`,
}));

const s = {
  h3: {
    fontSize: "14px",
    fontWeight: 700,
    color: "#112c4e",
    margin: "0 0 2px 0",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  line: {
    fontSize: "12px",
    color: "#64748b",
    margin: "0 0 8px 0",
    lineHeight: 1.3,
  },
  how: {
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.06em",
    color: "#112c4e",
    margin: "0 0 6px 0",
  },
  p: {
    fontSize: "12px",
    color: "#1e293b",
    margin: "0 0 4px 0",
    lineHeight: 1.35,
  },
  icon: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "14px",
    height: "14px",
    border: "1px solid #112c4e",
    borderRadius: "2px",
    fontSize: "9px",
    fontWeight: 700,
    color: "#112c4e",
    flexShrink: 0,
    lineHeight: 1,
  },
  stepNum: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "18px",
    height: "18px",
    borderRadius: "50%",
    background: "#e8e8e8",
    fontSize: "10px",
    fontWeight: 700,
    color: "#112c4e",
    flexShrink: 0,
    marginRight: "8px",
  },
  stepRow: {
    display: "flex",
    alignItems: "flex-start",
    marginBottom: "6px",
  },
};

const SystemHealthGuideModal = ({ show, onClose }) => (
  <GuideModal
    show={show}
    onClose={onClose}
    title="System Health"
    printSections={printSections}
    scrollClass={scrollClass}
  >
    {operations.map((op, idx) => (
      <div
        key={op.name}
        style={{ marginBottom: idx === operations.length - 1 ? 0 : "16px" }}
      >
        <h3 style={s.h3}>
          <span style={s.icon}>?</span>
          {op.name}
        </h3>
        <p style={s.line}>{op.line}</p>
        <div style={s.how}>HOW IT WORKS</div>
        {op.steps.map((step, i) => (
          <div key={i} style={s.stepRow}>
            <span style={s.stepNum}>{i + 1}</span>
            <p style={{ ...s.p, margin: 0 }}>{step}</p>
          </div>
        ))}
      </div>
    ))}
  </GuideModal>
);

export default SystemHealthGuideModal;
