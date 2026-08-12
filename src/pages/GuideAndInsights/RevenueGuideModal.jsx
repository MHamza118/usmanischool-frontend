import GuideModal from "./GuideModal";
import RevenuePieChart from "./RevenuePieChart";

const scrollClass = "revenue-guide-scroll";

const printSections = [
  { heading: "Definition", content: "The Wallet Reconciliation is a “White Box” transparency performance settlement ledger that automatically draws down and disperses wallet funds in real time when a Verified QR Conversion occurs" },
  { heading: "Viewing Access", content: "Utilizes a secured two-step verification process to control access levels for aggregated campaign totals, performance averages and individua publishers reconciliation records." },
  { heading: "Revenue Distribution", content: "Provides detailed transparency of Media & Tax Fees  and Distribution Allocation." },
];

const compactH2 = "font-size:13px;font-weight:700;color:#112c4e";
const compactLabel = "font-size:9px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.05em";
const compactValue = "font-size:10px;color:#1e293b";

const printExtraContent = `
  <div class="section" style="margin-bottom:10px">
    <h2 style="font-size:13px;margin-bottom:2px;display:flex;align-items:center;gap:6px"><span style="display:inline-block;width:16px;height:16px;background-image:url(/wallet1.png?print=1);background-size:contain;background-repeat:no-repeat;background-position:center"></span>Wallet</h2>
    <p style="font-size:11px;line-height:1.3">Utilizes a two-step verification and 24-hour fraud holding process with JP Morgan Chase to control access funds from the brands wallet to Publisher iPause iVPP and Ad Agency. Initial beta settlement will operate under supervised reconciliation before automated treasury integration.</p>
  </div>
  <div style="margin-top:10px">
    <h2 style="${compactH2};margin-bottom:6px">FEES NOT APPLIED</h2>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
      <div>
        <div style="margin-bottom:2px"><div style="${compactLabel}">DSP FEES</div><div style="${compactValue}">No DSP Fees Applied</div></div>
        <div style="margin-bottom:2px"><div style="${compactLabel}">SSP FEES</div><div style="${compactValue}">No SSP Fees Applied</div></div>
        <div style="margin-bottom:2px"><div style="${compactLabel}">AD EXCHANGE FEES</div><div style="${compactValue}">No Ad Exchange Fees Applied</div></div>
        <div style="margin-bottom:2px"><div style="${compactLabel}">AD SERVER FEES</div><div style="${compactValue}">No Ad Server Fees Applied</div></div>
        <div style="margin-bottom:2px"><div style="${compactLabel}">AUDIENCE TARGETING FEES</div><div style="${compactValue}">No Audience Targeting Fees Applied</div></div>
        <div style="margin-bottom:2px"><div style="${compactLabel}">DATA ONBOARDING FEES</div><div style="${compactValue}">No Onboarding Fees Applied</div></div>
        <div style="margin-bottom:2px"><div style="${compactLabel}">FRAUD DETECTION FEES</div><div style="${compactValue}">No Fraud Detection Fees Applied</div></div>
      </div>
      <div>
        <div style="margin-bottom:2px"><div style="${compactLabel}">MEASUREMENT FEES</div><div style="${compactValue}">No Measurement Fees Applied</div></div>
        <div style="margin-bottom:2px"><div style="${compactLabel}">ATTRIBUTION FEES</div><div style="${compactValue}">No Attribution Fees Applied</div></div>
        <div style="margin-bottom:2px"><div style="${compactLabel}">VIEWABILITY FEES</div><div style="${compactValue}">No Viewability Fees Applied</div></div>
        <div style="margin-bottom:2px"><div style="${compactLabel}">PROGRAMMATIC FEES</div><div style="${compactValue}">No Programmatic Fees Applied</div></div>
        <div style="margin-bottom:2px"><div style="${compactLabel}">AI OPTIMIZATION FEES</div><div style="${compactValue}">No AI Optimization Fees Applied</div></div>
        <div style="margin-bottom:2px"><div style="${compactLabel}">VENDOR VERIFICATION FEES</div><div style="${compactValue}">No Vendor Verification Fees Applied</div></div>
        <div style="margin-bottom:2px"><div style="${compactLabel}">CREATIVE AD TECH FEES</div><div style="${compactValue}">No Creative Ad Fees Applied</div></div>
      </div>
    </div>
    <div style="margin-top:4px;text-align:center">
      <div style="${compactLabel}">PRINCIPAL MEDIA APPLIED</div>
      <div style="${compactValue}">No Principal Media Applied</div>
    </div>
  </div>
  <div style="margin-top:8px">
    <h2 style="${compactH2};margin-bottom:2px">CPVC Transparent Distribution</h2>
    <div style="font-size:11px;color:#64748b">$5.00 – $8.00</div>
    <svg width="180" height="152" viewBox="0 0 260 260">
      <path d="M 130 130 L 130 20 A 110 110 0 0 1 194.66 218.99 Z" fill="#ffffff" stroke="#888" stroke-width="1.5" />
      <text x="194.86" y="103.93" text-anchor="middle" font-size="8" font-weight="600" fill="#1e293b">Publisher</text>
      <text x="194.86" y="116.93" text-anchor="middle" font-size="11" font-weight="800" fill="#1e293b">40%</text>
      <path d="M 130 130 L 194.66 218.99 A 110 110 0 0 1 20 130 Z" fill="#c8d8e8" stroke="#888" stroke-width="1.5" />
      <text x="99.04" y="185.77" text-anchor="middle" font-size="8" font-weight="600" fill="#1e293b">iPause Platform</text>
      <text x="99.04" y="198.77" text-anchor="middle" font-size="11" font-weight="800" fill="#1e293b">35%</text>
      <path d="M 130 130 L 20 130 A 110 110 0 0 1 65.34 41.01 Z" fill="#a0b8cc" stroke="#888" stroke-width="1.5" />
      <text x="69.23" y="94.04" text-anchor="middle" font-size="8" font-weight="600" fill="#1e293b">iVPP Creative</text>
      <text x="69.23" y="107.04" text-anchor="middle" font-size="11" font-weight="800" fill="#1e293b">15%</text>
      <path d="M 130 130 L 65.34 41.01 A 110 110 0 0 1 130 20 Z" fill="#d8e4ec" stroke="#888" stroke-width="1.5" />
      <text x="108.93" y="60.14" text-anchor="middle" font-size="8" font-weight="600" fill="#1e293b">Ad Agency</text>
      <text x="108.93" y="73.14" text-anchor="middle" font-size="11" font-weight="800" fill="#1e293b">10%</text>
    </svg>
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
  feeLabel: {
    fontSize: "10px",
    fontWeight: 700,
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  feeValue: {
    fontSize: "11px",
    color: "#1e293b",
  },
};

const RevenueGuideModal = ({ show, onClose }) => (
  <GuideModal
    show={show}
    onClose={onClose}
    title="Revenue Distribution"
    printSections={printSections}
    printExtraContent={printExtraContent}
    scrollClass={scrollClass}
  >
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>Definition</h3>
      <p style={s.p}>The Wallet Reconciliation is a “White Box” transparency performance settlement ledger that automatically draws down and disperses wallet funds in real time when a Verified QR Conversion occurs.</p>
    </div>
    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>Verification Security</h3>
      <p style={s.p}>Utilizes a secured two-step verification process to control access levels for aggregated campaign totals, performance averages and individua publishers reconciliation records.</p>
    </div>

    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span><span style={{ display: "inline-block", width: "24px", height: "24px", backgroundImage: "url(/wallet1.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", flexShrink: 0 }} /><span style={{ fontWeight: 700 }}>Wallet<span style={{ color: "#22c55e", fontSize: "16px" }}> +</span></span></h3>
      <p style={s.p}>Utilizes a two-step verification and 24-hour fraud holding process with JP Morgan Chase  to control access funds from the brands wallet to Publisher iPause iVPP and Ad Agency
        Initial beta settlement will operate under supervised reconciliation before automated treasury integration.
      </p>
    </div>

    <div style={{ marginBottom: "12px" }}>
      <h3 style={s.h3}><span style={s.icon}>?</span>Revenue Distribution</h3>
      <p style={s.p}>Provides detailed transparency of Media & Tax Fees  and Distribution Allocation.</p>
    </div>

    {/* Fees + Chart side by side */}
    <div style={{ display: "flex", gap: "24px", marginBottom: "0" }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 8px 0" }}>FEES NOT APPLIED</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <div>
            {[
              { label: "DSP FEES", value: "No DSP Fees Applied" },
              { label: "SSP FEES", value: "No SSP Fees Applied" },
              { label: "AD EXCHANGE FEES", value: "No Ad Exchange Fees Applied" },
              { label: "AD SERVER FEES", value: "No Ad Server Fees Applied" },
              { label: "AUDIENCE TARGETING FEES", value: "No Audience Targeting Fees Applied" },
              { label: "DATA ONBOARDING FEES", value: "No Onboarding Fees Applied" },
              { label: "FRAUD DETECTION FEES", value: "No Fraud Detection Fees Applied" },
            ].map((fee) => (
              <div key={fee.label} style={{ marginBottom: "4px" }}>
                <div style={s.feeLabel}>{fee.label}</div>
                <div style={s.feeValue}>{fee.value}</div>
              </div>
            ))}
          </div>
          <div>
            {[
              { label: "MEASUREMENT FEES", value: "No Measurement Fees Applied" },
              { label: "ATTRIBUTION FEES", value: "No Attribution Fees Applied" },
              { label: "VIEWABILITY FEES", value: "No Viewability Fees Applied" },
              { label: "PROGRAMMATIC FEES", value: "No Programmatic Fees Applied" },
              { label: "AI OPTIMIZATION FEES", value: "No AI Optimization Fees Applied" },
              { label: "VENDOR VERIFICATION FEES", value: "No Vendor Verification Fees Applied" },
              { label: "CREATIVE AD TECH FEES", value: "No Creative Ad Fees Applied" },
            ].map((fee) => (
              <div key={fee.label} style={{ marginBottom: "4px" }}>
                <div style={s.feeLabel}>{fee.label}</div>
                <div style={s.feeValue}>{fee.value}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ marginTop: "8px", textAlign: "center" }}>
          <div style={s.feeLabel}>PRINCIPAL MEDIA APPLIED</div>
          <div style={s.feeValue}>No Principal Media Applied</div>
        </div>
      </div>
      <div style={{ flex: "0 0 auto" }}>
        <h3 style={{ fontSize: "14px", fontWeight: 700, color: "#112c4e", margin: "0 0 2px 0" }}>CPVC Transparent Distribution</h3>
        <div style={{ fontSize: "12px", color: "#64748b", margin: "0 0 8px 0" }}>$5.00 – $8.00</div>
        <RevenuePieChart />
      </div>
    </div>
  </GuideModal>
);

export default RevenueGuideModal;
