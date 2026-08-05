import {
  Building2,
  Wallet,
  Lock,
  Eye,
  Search,
  Printer,
  ShieldCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import "./AddFundsDashboard.css";

export default function AddFundsDashboard() {
  const transfers = [
    { date: "07/30/2025", time: "10:15 AM", amount: "$250,000.00", status: "Completed", ref: "TRF-78291" },
    { date: "07/24/2025", time: "02:45 PM", amount: "$100,000.00", status: "Completed", ref: "TRF-78102" },
    { date: "07/18/2025", time: "09:32 AM", amount: "$150,000.00", status: "Completed", ref: "TRF-77911" },
    { date: "07/11/2025", time: "11:05 AM", amount: "$75,000.00", status: "Completed", ref: "TRF-77733" },
    { date: "07/05/2025", time: "03:22 PM", amount: "$200,000.00", status: "Completed", ref: "TRF-77504" },
  ];

  return (
    <div className="dashboard-container">
      <div className="dashboard-wrapper">

        {/* Top Header Bar */}
        <div className="top-header">
          <div className="brand-section">
            <span className="brand-logo">
              <img src="/starbucks.png" alt="Starbucks" className="brand-logo-img" />
              Starbucks
            </span>
            <ChevronDown className="icon-sm" />
          </div>

          <div className="stats-group">
            <div className="stat-item">
              <p className="stat-label">Wallet Balance</p>
              <p className="stat-value">$148,250.00</p>
            </div>

            <div className="stat-item status-box">
              <span className="status-dot"></span>
              <span className="status-text">Status: <strong>Active</strong></span>
            </div>

            <div className="stat-item">
              <p className="stat-label">Today Verified</p>
              <p className="stat-value">$5,120.00</p>
            </div>

            <div className="stat-item">
              <p className="stat-label">Pending (24–48h)</p>
              <p className="stat-value">$12,340.00</p>
            </div>

            <div className="stat-item">
              <p className="stat-label">Cleared</p>
              <p className="stat-value">$135,670.00</p>
            </div>

            <div
              style={{
                borderLeft: "1px solid #e5e7eb",
                alignSelf: "stretch",
              }}
            ></div>

            <div
              className="stat-item"
              style={{
                border: "2px solid #000000",
                borderLeft: "2px solid #000000",
                borderRadius: "0px",
                padding: "6px 14px",
              }}
            >
              <p
                className="stat-label"
                style={{ color: "#000000", marginBottom: "0px" }}
              >
                CMO (NAME)
              </p>
              <p className="stat-value">Procurement (Name)</p>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="main-grid">

          {/* Left Column: Add Funds Form */}
          <div className="form-card">
            <div>
              {/* Section Header */}
              <div className="form-header">
                <div className="icon-wrapper">
                  <Wallet className="icon-md" />
                </div>
                <div>
                  <h2 className="section-title">ADD FUNDS</h2>
                  <p className="section-subtitle">Transfer funds from your corporate account to your iPause Brand Wallet.</p>
                </div>
              </div>

              {/* From Field */}
              <div className="input-group">
                <label className="input-label">From</label>
                <div className="dropdown-field dropdown-field-sm">
                  <div className="dropdown-left">
                    <Building2 className="icon-md" />
                    <div>
                      <p className="dropdown-title">JPMorgan Chase Corporate Account</p>
                      <p className="dropdown-sub">•••• 4567</p>
                    </div>
                  </div>
                  <ChevronDown className="icon-sm" />
                </div>
                <p className="input-hint">Funds can only be transferred from your approved JPMorgan Chase corporate account.</p>
              </div>

              {/* To Field */}
              <div className="input-group">
                <label className="input-label">To</label>
                <div className="dropdown-field dropdown-field-sm">
                  <div className="dropdown-left">
                    <div className="mini-icon-wrapper">
                      <Wallet className="icon-xs" />
                    </div>
                    <div>
                      <p className="dropdown-title">Starbucks iPause Brand Wallet</p>
                      <p className="dropdown-sub">Wallet ID: STBX-1001</p>
                    </div>
                  </div>
                  <ChevronDown className="icon-sm" />
                </div>
              </div>

              {/* Amount Input */}
              <div className="input-group">
                <label className="input-label">Amount</label>
                <div className="custom-input-group">
                  <span className="currency-addon">USD</span>
                  <input
                    type="text"
                    placeholder="Enter amount"
                    className="text-input"
                  />
                </div>
              </div>

              {/* Verification Access Code */}
              <div className="input-group">
                <label className="input-label">Verification Access Code</label>
                <div className="custom-input-group relative-input">
                  <span className="input-icon-left">
                    <Lock className="icon-sm" />
                  </span>
                  <input
                    type="password"
                    placeholder="Enter verification access code"
                    className="text-input with-icon"
                  />
                  <button type="button" className="input-icon-right">
                    <Eye className="icon-sm" />
                  </button>
                </div>
                <p className="input-hint">A verification access code has been sent to your registered email.</p>
              </div>
            </div>

            {/* Bottom Security & Actions */}
            <div className="form-footer">
              <div className="security-banner">
                <ShieldCheck className="icon-md security-icon" />
                <div className="security-info">
                  <p className="security-title">SECURE & ENCRYPTED</p>
                  <p className="security-desc">
                    All transfers are encrypted and monitored. Your funds are always in your control.
                  </p>
                </div>
                <div className="action-buttons">
                  <button type="button" className="btn-cancel">
                    CANCEL
                  </button>
                  <button type="button" className="btn-submit">
                    <span>REVIEW & TRANSFER</span>
                    <ArrowRight className="icon-sm" />
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Recent Transfers Table */}
          <div className="table-card">
            <div>
              {/* Header & Controls */}
              <div>
                <h2 className="section-title">Recent Transfers</h2>

                <div className="table-controls-row">
                  <div className="search-box">
                    <Search className="icon-xs search-icon" />
                    <input
                      type="text"
                      placeholder="Search transfers"
                      className="search-input"
                    />
                  </div>
                  <button className="btn-print">
                    <Printer className="icon-xs" />
                    <span>PRINT</span>
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th className="th-cell">
                        <span>Date & Time</span>
                        <ChevronDown className="icon-xxs" />
                      </th>
                      <th className="th-cell">Amount</th>
                      <th className="th-cell">Status</th>
                      <th className="th-cell">Reference</th>
                      <th className="th-cell text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transfers.map((item, idx) => (
                      <tr key={idx} className="table-row">
                        <td className="td-cell">
                          <p className="td-primary">{item.date}</p>
                          <p className="td-secondary">{item.time}</p>
                        </td>
                        <td className="td-cell td-primary">{item.amount}</td>
                        <td className="td-cell">
                          <span className="status-badge-inline">
                            <span className="status-dot-sm"></span>
                            <span className="status-text-sm">{item.status}</span>
                          </span>
                        </td>
                        <td className="td-cell td-ref">{item.ref}</td>
                        <td className="td-cell text-right">
                          <button className="btn-action-icon">
                            <Printer className="icon-xs" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination */}
            <div className="pagination-container">
              <button className="pagination-btn">
                <ChevronLeft className="icon-sm" />
              </button>
              <button className="pagination-btn active">1</button>
              <button className="pagination-btn">2</button>
              <button className="pagination-btn">3</button>
              <span className="pagination-dots">...</span>
              <button className="pagination-btn">8</button>
              <button className="pagination-btn">
                <ChevronRight className="icon-sm" />
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
