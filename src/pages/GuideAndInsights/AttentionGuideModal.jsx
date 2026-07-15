import GuideModal from "./GuideModal";

const scrollClass = "attention-guide-scroll";

const printSections = [
  { heading: "Definition", content: "Provides a real-time view of how viewers respond to Pause Ads by measuring verified engagement activity and attention performance during the pause moment." },
  { heading: "Who Provides the Data", content: "The publisher provides anonymized pause-event activity from their streaming platform, including when a viewer pauses content and how long the pause session remains active." },
  { heading: "How Data is Recorded", content: "When a viewer scans an iVPP QR code, iPause records a verified timestamped interaction event through the iPause redirect and verification system." },
  { heading: "A2AR (Attention-to-Action Rate)", content: "Calculated by comparing total verified QR interactions against total eligible pause opportunities supplied by the publisher. This shows how often pause attention leads to action." },
  { heading: "ARV (Attention Response Velocity)", content: "Calculated from timestamp data measuring the speed between the QR code appearing on screen and the verified viewer interaction. This helps indicate immediacy of viewer response." },
  { heading: "ACI (Attention Composite Index)", content: "A blended metric derived from aggregated A2AR and ARV performance patterns to provide a simplified overall attention-performance indicator for the campaign." },
  { heading: "View Details", content: "Provides  an individual numerical result for A2AR, ARV and ACI  and benchmarks that score across five industry performance ranges. The three-attention metrics may deliver a more precise overview for attention outcome measurement." },
  { heading: "Aggregated & Anonymized Transparent Reporting", content: "All Attention Spotlight metrics are generated from aggregated event-level activity and timestamp verification data without relying on personal viewer identity data or PII. They are continuously refreshed as new pause events and verified QR interactions are processed through the iPause Performance Ledger." },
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

const AttentionGuideModal = ({ show, onClose }) => (
  <GuideModal
    show={show}
    onClose={onClose}
    title="Attention Assurance"
    printSections={printSections}
    scrollClass={scrollClass}
  >
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>Definition</h3>
      <p style={s.p}>Provides a real-time view of how viewers respond to Pause Ads by measuring verified engagement activity and attention performance during the pause moment.</p>
    </div>
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>Who Provides the Data</h3>
      <p style={s.p}>The publisher provides anonymized pause-event activity from their streaming platform, including when a viewer pauses content and how long the pause session remains active.</p>
    </div>
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>How Data is Recorded</h3>
      <p style={s.p}>When a viewer scans an iVPP QR code, iPause records a verified timestamped interaction event through the iPause redirect and verification system.</p>
    </div>
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>A2AR (Attention-to-Action Rate)</h3>
      <p style={s.p}>Calculated by comparing total verified QR interactions against total eligible pause opportunities supplied by the publisher. This shows how often pause attention leads to action.</p>
    </div>
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>ARV (Attention Response Velocity)</h3>
      <p style={s.p}>Calculated from timestamp data measuring the speed between the QR code appearing on screen and the verified viewer interaction. This helps indicate immediacy of viewer response.</p>
    </div>
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>ACI (Attention Composite Index)</h3>
      <p style={s.p}>A blended metric derived from aggregated A2AR and ARV performance patterns to provide a simplified overall attention-performance indicator for the campaign.</p>
    </div>
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>View Details</h3>
      <p style={s.p}>Provides  an individual numerical result for A2AR, ARV and ACI  and benchmarks that score across five industry performance ranges. The three-attention metrics may deliver a more precise overview for attention outcome measurement.</p>
    </div>
    <div style={{ marginBottom: "0" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>Aggregated & Anonymized Transparent Reporting</h3>
      <p style={s.p}>All Attention Spotlight metrics are generated from aggregated event-level activity and timestamp verification data without relying on personal viewer identity data or PII. They are continuously refreshed as new pause events and verified QR interactions are processed through the iPause Performance Ledger.</p>
    </div>
  </GuideModal>
);

export default AttentionGuideModal;
