import GuideModal from "./GuideModal";

const scrollClass = "qr-guide-scroll";

const printSections = [
  { heading: "Definition", content: "A Verified QR Conversion is a real, timestamped QR scan during a pause moment that completes the defined action and is validated for billing." },
  { heading: "Date & Time", content: "The calendar day when the QR code was scanned and the conversion occurred and the exact time of day the QR scan took place. Used to identify peak engagement periods." },
  { heading: "Publisher", content: "The platform where the viewer initiated the pause (for example, Netflix or Tubi). This shows where your conversions are coming from." },
  { heading: "Program", content: "The specific show or piece of content being watched at the moment of the pause. This helps identify which content environments are driving results." },
  { heading: "QR Code ID", content: "A unique identifier assigned to each QR code tied to a campaign or creative. It allows you to track performance at a very specific level." },
  { heading: "Timestamp", content: "The full, system-recorded date and time of the event. This acts as the official record used for verification, reporting, and billing." },
  { heading: "Verified", content: "Indicates that the QR scan has been validated by the Publisher as legitimate conversion, specifically Hidden Markups, Unique Conversions, Duplicate Scans and Invalid Traffic." },
  { heading: "CPVC", content: "(Cost Per Certified Conversion) is iPause exclusive outcome-based pricing model where advertisers pay only when a viewer completes a verified QR code conversion." },
  { heading: "Logs", content: "Provides access to the detailed record of that specific conversion event. This includes supporting data used for transparency and validation." },
  { heading: "Export", content: "Allows you to download or save the data related to that conversion. Useful for reporting, sharing, or further analysis outside the platform." },
];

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

const VerifiedQRGuideModal = ({ show, onClose }) => (
  <GuideModal
    show={show}
    onClose={onClose}
    title="Verified QR Conversions"
    printSections={printSections}
    scrollClass={scrollClass}
  >
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>Definition</h3>
      <p style={s.p}>A Verified QR Conversion is a real, timestamped QR scan during a pause moment that completes the defined action and is validated for billing.</p>
    </div>
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>Date & Time</h3>
      <p style={s.p}>The calendar day when the QR code was scanned and the conversion occurred and the exact time of day the QR scan took place. Used to identify peak engagement periods.</p>
    </div>
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>Publisher</h3>
      <p style={s.p}>The platform where the viewer initiated the pause (for example, Netflix or Tubi). This shows where your conversions are coming from.</p>
    </div>
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>Program</h3>
      <p style={s.p}>The specific show or piece of content being watched at the moment of the pause. This helps identify which content environments are driving results.</p>
    </div>
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>QR Code ID</h3>
      <p style={s.p}>A unique identifier assigned to each QR code tied to a campaign or creative. It allows you to track performance at a very specific level.</p>
    </div>
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>Timestamp</h3>
      <p style={s.p}>The full, system-recorded date and time of the event. This acts as the official record used for verification, reporting, and billing.</p>
    </div>
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>Verified</h3>
      <p style={s.p}>Indicates that the QR scan has been validated by the Publisher as legitimate conversion, specifically Hidden Markups, Unique Conversions, Duplicate Scans and Invalid Traffic.</p>
    </div>
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>CPVC</h3>
      <p style={s.p}>(Cost Per Certified Conversion) is iPause exclusive outcome-based pricing model where advertisers pay only when a viewer completes a verified QR code conversion.</p>
    </div>
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>Logs</h3>
      <p style={s.p}>Provides access to the detailed record of that specific conversion event. This includes supporting data used for transparency and validation.</p>
    </div>
    <div style={{ marginBottom: "0" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>Export</h3>
      <p style={s.p}>Allows you to download or save the data related to that conversion. Useful for reporting, sharing, or further analysis outside the platform.</p>
    </div>
  </GuideModal>
);

export default VerifiedQRGuideModal;
