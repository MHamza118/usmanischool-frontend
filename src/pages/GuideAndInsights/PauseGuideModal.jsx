import GuideModal from "./GuideModal";

const scrollClass = "pause-guide-scroll";

const printSections = [
  { heading: "Definition", content: "Pause Opportunities are the number of times viewers paused their content thus creating a moment where your brand could appear." },
  { heading: "What are Total Opportunities", content: "Total number of pause moments across all publishers during the selected time period." },
  { heading: "What is a Publisher", content: "Where the pauses happened." },
  { heading: "What are Opportunities", content: "How many pause moments occurred on that specific platform." },
  { heading: "What is Duration", content: "The average time viewers stayed paused during those moments → This is your attention window" },
  { heading: "What are Conversions", content: "How many people scanned the QR and took action." },
  { heading: "CTR (Click Through Rate)", content: "The % of pause moments that led to a QR scan." },
  { heading: "How this data is attained (important for trust)", content: "Pause data is provided directly by the publisher. It reflects real viewer behavior — actual pauses. Duration is calculated as the average time the screen stayed paused. Conversions come from iPause verified QR scans (timestamp-based)." },
  { heading: "One-line Positioning", content: "\"Pause Opportunities show how often real viewers created high-attention moments where your brand could engage\"" },
];

const sectionStyle = {
  h3: {
    fontSize: "14px",
    fontWeight: 700,
    color: "#112c4e",
    margin: "0 0 2px 0",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  p: {
    fontSize: "12px",
    color: "#1e293b",
    margin: "0",
    lineHeight: 1.3,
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
};

const PauseGuideModal = ({ show, onClose }) => (
  <GuideModal
    show={show}
    onClose={onClose}
    title="Pause Opportunities"
    printSections={printSections}
    scrollClass={scrollClass}
  >
    <div style={{ marginBottom: "12px" }}>
      <h3 style={sectionStyle.h3}>
        <span style={sectionStyle.icon}>?</span>
        Definition
      </h3>
      <p style={sectionStyle.p}>
        Pause Opportunities are the number of times viewers paused their content thus creating a moment where your brand could appear.
      </p>
    </div>

    <div style={{ marginBottom: "12px" }}>
      <h3 style={sectionStyle.h3}>
        <span style={sectionStyle.icon}>?</span>
        What are Total Opportunities
      </h3>
      <p style={sectionStyle.p}>
        Total number of pause moments across all publishers during the selected time period.
      </p>
    </div>

    <div style={{ marginBottom: "12px" }}>
      <h3 style={sectionStyle.h3}>
        <span style={sectionStyle.icon}>?</span>
        What is a Publisher
      </h3>
      <p style={sectionStyle.p}>
        Where the pauses happened.
      </p>
    </div>

    <div style={{ marginBottom: "12px" }}>
      <h3 style={sectionStyle.h3}>
        <span style={sectionStyle.icon}>?</span>
        What are Opportunities
      </h3>
      <p style={sectionStyle.p}>
        How many pause moments occurred on that specific platform.
      </p>
    </div>

    <div style={{ marginBottom: "12px" }}>
      <h3 style={sectionStyle.h3}>
        <span style={sectionStyle.icon}>?</span>
        What is Duration
      </h3>
      <p style={sectionStyle.p}>
        The average time viewers stayed paused during those moments&nbsp;→&nbsp;This is your attention window
      </p>
    </div>

    <div style={{ marginBottom: "12px" }}>
      <h3 style={sectionStyle.h3}>
        <span style={sectionStyle.icon}>?</span>
        What are Conversions
      </h3>
      <p style={sectionStyle.p}>
        How many people scanned the QR and took action.
      </p>
    </div>

    <div style={{ marginBottom: "12px" }}>
      <h3 style={sectionStyle.h3}>
        <span style={sectionStyle.icon}>?</span>
        CTR (Click Through Rate)
      </h3>
      <p style={sectionStyle.p}>
        The % of pause moments that led to a QR scan.
      </p>
    </div>

    <div style={{ marginBottom: "12px" }}>
      <h3 style={sectionStyle.h3}>
        <span style={sectionStyle.icon}>?</span>
        How this data is attained (important for trust)
      </h3>
      <p style={sectionStyle.p}>
        Pause data is provided directly by the publisher. It reflects real viewer behavior — actual pauses. Duration is calculated as the average time the screen stayed paused. Conversions come from iPause verified QR scans (timestamp-based).
      </p>
    </div>

    <div style={{ marginBottom: "0" }}>
      <h3 style={sectionStyle.h3}>
        <span style={sectionStyle.icon}>?</span>
        One-line Positioning
      </h3>
      <p style={sectionStyle.p}>
        "Pause Opportunities show how often real viewers created high-attention moments where your brand could engage"
      </p>
    </div>
  </GuideModal>
);

export default PauseGuideModal;
