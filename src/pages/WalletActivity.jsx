import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Eye, X, Printer } from 'lucide-react';
import api from '../services/api';
import './WalletActivity.css';
import { QueueContext } from '../context/QueueContext';

// Pie Chart using SVG
const PieChart = () => {
  const data = [
    { label: 'Publisher', value: 40, color: '#ffffff', textColor: '#1e293b' },
    { label: 'iPause Platform', value: 35, color: '#c8d8e8', textColor: '#1e293b' },
    { label: 'iVPP Creative', value: 15, color: '#a0b8cc', textColor: '#1e293b' },
    { label: 'Ad Agency', value: 10, color: '#d8e4ec', textColor: '#1e293b' },
  ];

  const total = 100;
  const cx = 130, cy = 130, r = 110;
  let cumulative = 0;

  const slices = data.map((d) => {
    const startAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;
    cumulative += d.value;
    const endAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = d.value > 50 ? 1 : 0;
    const midAngle = startAngle + (endAngle - startAngle) / 2;
    const lx = cx + (r * 0.62) * Math.cos(midAngle);
    const ly = cy + (r * 0.62) * Math.sin(midAngle);
    return { ...d, path: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`, lx, ly, startAngle, endAngle };
  });

  return (
    <svg width="280" height="270" viewBox="0 0 260 260">
      <defs>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#00000033" />
        </filter>
      </defs>
      {slices.map((s, i) => (
        <g key={i}>
          <path d={s.path} fill={s.color} stroke="#888" strokeWidth="1.5" filter="url(#shadow)" />
          <text x={s.lx} y={s.ly - 5} textAnchor="middle" fontSize="8" fontWeight="600" fill={s.textColor}>{s.label}</text>
          <text x={s.lx} y={s.ly + 8} textAnchor="middle" fontSize="11" fontWeight="800" fill={s.textColor}>{s.value}%</text>
        </g>
      ))}
    </svg>
  );
};

const leftFees = [
  { label: 'DSP FEES', value: 'No DSP Fees Applied' },
  { label: 'SSP FEES', value: 'No SSP Fees Applied' },
  { label: 'AD EXCHANGE FEES', value: 'No Ad Exchange Fees Applied' },
  { label: 'AD SERVER FEES', value: 'No Ad Server Fees Applied' },
  { label: 'AUDIENCE TARGETING FEES', value: 'No Audience Targeting Fees Applied' },
  { label: 'DATA ONBOARDING FEES', value: 'No Onboarding Fees Applied' },
];

const rightFees = [
  { label: 'MEASUREMENT FEES', value: 'No Measurement Fees Applied' },
  { label: 'ATTRIBUTION FEES', value: 'No Attribution Fees Applied' },
  { label: 'VIEWABILITY FEES', value: 'No Viewability Fees Applied' },
  { label: 'PROGRAMMATIC FEES', value: 'No Programmatic Fees Applied' },
  { label: 'AI OPTIMIZATION FEES', value: 'No AI Optimization Fees Applied' },
  { label: 'VENDOR VERIFICATION FEES', value: 'No Vendor Verification Fees Applied' },
];

const PublisherIcon = ({ name }) => {
  const [broken, setBroken] = useState(false);

  const normalizedName = (name || "").trim();
  const normalizedPath = normalizedName
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[^a-z0-9]/gi, "");

  const iconMap = {
    Tubi: "/tubi.jpg",
    Hulu: "/hulu.png",
    "YouTube": "/youtube.png",
    "YouTube TV": "/youtube.png",
    "Prime Video": "/primeVideo.png",
    Netflix: "/netflix-logo-icon.svg",
    Peacock: "/peacock-logo.svg",
    Betflix: "/netflix-logo-icon.svg",
  };

  const src = iconMap[normalizedName] || iconMap[normalizedName.toLowerCase()] || `/${normalizedPath}.png`;
  const fallbackChar = normalizedName ? normalizedName[0].toUpperCase() : "?";

  if (!src || broken) {
    return <div className="publisher-icon-placeholder">{fallbackChar}</div>;
  }

  return (
    <img
      src={src}
      alt={normalizedName || "Publisher"}
      width="28"
      height="28"
      onError={() => setBroken(true)}
    />
  );
};

export default function WalletActivity() {
  const { setActiveTab, setWalletReportData } = useContext(QueueContext);
  const [wallet, setWallet] = useState({ balance: 0, brand: '', dailyCap: 0, costPerConversion: 0 });
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRevenueModal, setShowRevenueModal] = useState(false);
  const [selectedPublisher, setSelectedPublisher] = useState(null);

  useEffect(() => {
    setActiveTab('wallet');
    return () => setActiveTab(null);
  }, [setActiveTab]);

  useEffect(() => {
    setWalletReportData({
      wallet,
      transactions
    });
  }, [wallet, transactions, setWalletReportData]);

  useEffect(() => {
    fetchWalletData();
  }, []);

  const fetchWalletData = async () => {
    try {
      setLoading(true);
      const [walletRes, transactionsRes] = await Promise.all([
        api.get('/api/wallet'),
        api.get('/api/wallet/transactions')
      ]);

      setWallet(walletRes.data.wallet || { balance: 0, brand: '', dailyCap: 0, costPerConversion: 0 });
      setTransactions(transactionsRes.data.transactions || []);
    } catch (error) {
      console.error('Error fetching wallet data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading wallet activity...</div>;
  }

  return (
    <>
      {/* Transparency Section */}
      <div className="transparency-section">
        <div className="transparency-title">
          <img src="/scope.png" alt="scope" className="scope-icon" />
          <span>Transparency</span>
          <img src="/scope2.png" alt="scope" className="scope-icon" />
        </div>
        <div className="transparency-options">
          <label className="radio-label">
            <input type="radio" name="walletPeriod" defaultChecked />
            <span>Past 7 Days</span>
          </label>
          <label className="radio-label">
            <input type="radio" name="walletPeriod" />
            <span>Past 30 Days</span>
          </label>
        </div>
        <div className="placeholder-box"></div>
      </div>

      {/* Yellow Divider */}
      <div className="yellow-divider"></div>

      {/* 7 Day Wallet Summary and Secured Access */}
      <div className="wallet-summary-section">
        <div className="summary-left">
          <h3 className="summary-title">7 Day Wallet Summary</h3>
          <div className="summary-grid">
            <div className="summary-item">
              <div className="summary-label">Pause Opportunities</div>
              <div className="summary-value">[ ]</div>
            </div>
            <div className="summary-item">
              <div className="summary-label">Verified QR Conversions</div>
              <div className="summary-value">[ ]</div>
            </div>
            <div className="summary-item">
              <div className="summary-label">Conversion Rate</div>
              <div className="summary-value">[ ]</div>
            </div>
            <div className="summary-item">
              <div className="summary-label">Range Spend</div>
              <div className="summary-value">[ ]</div>
            </div>
            <div className="summary-item">
              <div className="summary-label">CPVC</div>
              <div className="summary-value">[ ]</div>
            </div>
          </div>
        </div>

        <div className="summary-right">
          <div className="secured-access">
            <img src="/wallet.png" alt="wallet" className="wallet-icon" />
            <div className="secured-content">
              <div className="secured-label">Secured Wallet Access</div>
              <div className="secured-badge">Verified Access Required</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="wallet-activity-page">
        {/* Publisher Table */}
        <div className="publisher-table-section">
          <table className="publisher-table">
            <thead>
              <tr>
                <th>Publisher</th>
                <th>Pause Opportunities</th>
                <th>Verified QR Conversions</th>
                <th>Conversion Rate</th>
                <th>Range Spend</th>
                <th>CPVC</th>
                <th>Revenue Distribution</th>
                <th>Pending</th>
                <th>Last Reconciled</th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: 'Tubi' },
                { name: 'Netflix' },
                { name: 'YouTube TV' },
                { name: 'Hulu' },
                { name: 'Peacock' },
              ].map((pub, idx) => (
                <tr key={idx}>
                  <td className="publisher-cell">
                    <PublisherIcon name={pub.name} />
                    {pub.name}
                  </td>
                  <td>[ ]</td>
                  <td>[ ]</td>
                  <td>[ ]</td>
                  <td>[ ]</td>
                  <td>[ ]</td>
                  <td className="revenue-distribution-cell">
                    <button className="btn-view-details" onClick={() => { setSelectedPublisher(pub.name); setShowRevenueModal(true); }}>
                      <Eye size={9} strokeWidth={2} />
                      View Details
                    </button>
                  </td>
                  <td>[ ]</td>
                  <td>[ ]</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Revenue Distribution Modal */}
      {showRevenueModal && (
        <div className="rd-modal-overlay" onClick={() => setShowRevenueModal(false)}>
          <div className="rd-modal" onClick={(e) => e.stopPropagation()}>

            {/* Left panel */}
            <div className="rd-modal-left">
              {/* Header */}
              <div className="rd-modal-header">
                <div className="rd-modal-header-line" style={{ marginTop: '12px' }}></div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0' }}>
                  <h2 className="rd-modal-title">Revenue Distribution Details</h2>
                  <button className="rd-close-btn" onClick={() => setShowRevenueModal(false)}>X</button>
                </div>
                <div className="rd-modal-header-line"></div>
              </div>
              <div className="rd-header-divider"></div>

              {/* Body */}
              <div className="rd-modal-body">
                {/* Fees section */}
                <div className="rd-fees-section">
                  <h3 className="rd-fees-title">Media &amp; Tax Fees</h3>
                  <div className="rd-fees-grid">
                    <div className="rd-fees-col">
                      {leftFees.map((fee) => (
                        <div key={fee.label} className="rd-fee-item">
                          <div className="rd-fee-label">{fee.label}</div>
                          <div className="rd-fee-value">{fee.value}</div>
                        </div>
                      ))}
                    </div>
                    <div className="rd-fees-col">
                      {rightFees.map((fee) => (
                        <div key={fee.label} className="rd-fee-item">
                          <div className="rd-fee-label">{fee.label}</div>
                          <div className="rd-fee-value">{fee.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Chart section */}
                <div className="rd-chart-section">
                  <h3 className="rd-chart-title">CPVC Transparent Distribution</h3>
                  <div className="rd-chart-subtitle">$5.00 – $8.00</div>
                  <div className="rd-chart-wrapper">
                    <PieChart />
                  </div>
                </div>
              </div>
            </div>

            {/* Right panel - Report Builder */}
            <div style={{ width: '280px', backgroundColor: '#112c4e', color: '#ffffff', display: 'flex', flexDirection: 'column', alignItems: 'stretch', position: 'relative', overflow: 'hidden', flexShrink: 0 }}>
              {/* Background video */}
              <video style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0 }} autoPlay loop muted playsInline>
                <source src="/background.mp4" type="video/mp4" />
              </video>
              <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(17,44,78,0.15)', zIndex: 1, pointerEvents: 'none' }}></div>

              <div style={{ display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 2 }}>
                {/* Logo */}
                <div style={{ backgroundColor: 'transparent', padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', position: 'relative', zIndex: 3 }}>
                  <img src="/logo.png" alt="iPause Ads" style={{ height: '40px', width: 'auto' }} />
                </div>

                {/* Report Builder Title */}
                <div style={{ backgroundColor: 'transparent', padding: '12px 20px', textAlign: 'center', borderBottom: '3px solid #fbbf24', position: 'relative', zIndex: 3 }}>
                  <div style={{ fontSize: '16px', fontWeight: '700', color: '#ffffff' }}>Report Builder</div>
                </div>

                {/* Body */}
                <div style={{ padding: '24px 20px 16px 20px', backgroundColor: 'transparent', display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 3 }}>
                  {/* Counter */}
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                    <input type="number" value={1} readOnly style={{ width: '60px', padding: '12px', textAlign: 'center', border: '2px solid #ffffff', borderRadius: '4px', backgroundColor: 'rgba(17,44,78,0.6)', fontSize: '16px', fontWeight: '600', color: '#ffffff' }} />
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#ffffff' }}>of</div>
                    <input type="number" value={1} readOnly style={{ width: '60px', padding: '12px', textAlign: 'center', border: '2px solid #ffffff', borderRadius: '4px', backgroundColor: 'rgba(17,44,78,0.6)', fontSize: '16px', fontWeight: '600', color: '#ffffff' }} />
                  </div>

                  {/* ADD TO REPORT */}
                  <button className="btn-add-to-queue-modal" style={{ marginBottom: '16px', background: 'transparent', color: '#ffffff', border: '2px solid #ffffff', width: '100%' }}>ADD TO REPORT</button>

                  {/* Remove */}
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px', marginTop: '8px' }}>
                    <button style={{ padding: '12px', backgroundColor: 'transparent', color: 'white', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>Remove</button>
                  </div>

                  {/* Next / Back */}
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', justifyContent: 'center' }}>
                    <button style={{ padding: '12px', backgroundColor: 'transparent', color: 'white', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      Next <span style={{ backgroundColor: '#2d5a8c', padding: '2px 8px', borderRadius: '4px', fontWeight: '900', fontSize: '16px' }}>→</span>
                    </button>
                    <button style={{ padding: '12px', backgroundColor: 'transparent', color: 'white', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ backgroundColor: '#2d5a8c', padding: '2px 8px', borderRadius: '4px', fontWeight: '900', fontSize: '16px' }}>←</span> Back
                    </button>
                  </div>

                  {/* Print */}
                  <button style={{ padding: '12px', backgroundColor: 'transparent', color: '#ffffff', border: 'none', cursor: 'pointer', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Printer size={28} />
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
