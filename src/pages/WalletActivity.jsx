import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import './WalletActivity.css';
import { QueueContext } from '../context/QueueContext';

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
                  <td>[ ]</td>
                  <td>[ ]</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
