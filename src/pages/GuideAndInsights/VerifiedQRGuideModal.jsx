import GuideModal from "./GuideModal";

const scrollClass = "qr-guide-scroll";

const printSections = [
  { heading: "Definition", content: "A Verified QR Conversion is a real, timestamped QR scan that occurs during a pause moment, completes the defined action and is validated for billing. The first page displays the latest 10 Verified QR Conversion and includes a search option to view todays verified conversion." },
  { heading: "Search", content: "The search option opens the Executive Summary page, providing access to todays Verified QR Conversions." },
  { heading: "Aggregate Totals", content: "Displays today’s arrogate totals, including Verified QR Conversions, QR Code ID, Invalid Traffic Removed, Pending Verifications, Settlement Date, and Payments Transferred. This summary provides a clear overview of today’s verified conversion activity." },
  { heading: "Timestamp Filters", content: "For complete transparency, the Ledger provides filters to search for timestamps records  by Date and Time (Hour and Minute range) Results can be further refined by Program, QR Code ID, and Verification Status.  By default the Ledger displays todays records. Previous dates may be selected to view archive results..  " },
  { heading: "View Timestamps", content: "Selected Search displays up to 15 filtered timestamp results per page. Each record includes View Conversion and View Settlement for complete transparency." }
];

const printExtraContent = `
  <div style="margin-top: 16px; text-align: center;">
    <img src="/verifiedmodal.jpg" alt="Verified QR" style="max-width: 100%; height: auto;" />
  </div>
  <div class="section">
    <h2>Export</h2>
    <p>Allows you to download or save the data related to that conversion. Useful for reporting, sharing, or further analysis outside the platform.</p>
  </div>
`;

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
    printExtraContent={printExtraContent}
    scrollClass={scrollClass}
  >
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>Definition</h3>
      <p style={s.p}>A Verified QR Conversion is a real, timestamped QR scan that occurs during a pause moment, completes the defined action and is validated for billing. The first page displays the latest 10 Verified QR Conversion and includes a search option to view todays verified conversion. </p>
    </div>
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>Search</h3>
      <p style={s.p}>The search option opens the Executive Summary page, providing access to todays Verified QR Conversions.</p>
    </div>
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>Aggregate Totals</h3>
      <p style={s.p}>Displays today’s arrogate totals, including Verified QR Conversions, QR Code ID, Invalid Traffic Removed, Pending Verifications, Settlement Date, and Payments Transferred. This summary provides a clear overview of today’s verified conversion activity.</p>
    </div>
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>Timestamp Filters</h3>
      <p style={s.p}>For complete transparency, the Ledger provides filters to search for timestamps records  by Date and Time (Hour and Minute range) Results can be further refined by Program, QR Code ID, and Verification Status.  By default the Ledger displays todays records. Previous dates may be selected to view archive results.</p>
    </div>
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>View Timestamps</h3>
      <p style={s.p}>Selected Search displays up to 15 filtered timestamp results per page. Each record includes View Conversion and View Settlement for complete transparency.</p>
    </div>
    <div style={{ marginBottom: "12px", textAlign: "center" }}>
      <img src="/verifiedmodal.jpg" alt="Verified QR" style={{ maxWidth: "100%", height: "auto" }} />
    </div>
    <div style={{ marginBottom: "0" }}>
      <h3 style={s.h3}><span style={s.icon}>•</span>Export</h3>
      <p style={s.p}>Allows you to download or save the data related to that conversion. Useful for reporting, sharing, or further analysis outside the platform.</p>
    </div>
  </GuideModal>
);

export default VerifiedQRGuideModal;
