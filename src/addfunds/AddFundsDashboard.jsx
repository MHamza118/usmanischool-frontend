import {
  Printer,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
} from "lucide-react";
import "./AddFundsDashboard.css";
import { useState, useEffect, useRef, useContext } from "react";
import { useNavigate } from "react-router-dom";
import html2canvas from "html2canvas";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import TransparencyHeader from "../components/TransparencyHeader/TransparencyHeader";
import { setCapturedSnapshot } from "../services/captureStore";
import { QueueContext } from "../context/QueueContext";
import api from "../services/api";

const ADFUNDS_STORAGE_KEY = "ipauseads-addfunds-selection";
const WALLET_ACCESS_STORAGE_KEY = "ipauseads-addfunds-verified";

const loadAdFundsSelection = () => {
  try {
    return JSON.parse(sessionStorage.getItem(ADFUNDS_STORAGE_KEY)) || {};
  } catch {
    return {};
  }
};

export default function AddFundsDashboard() {
  const navigate = useNavigate();
  const { setOnBackCallback, setSelectedMetric, setActiveTab } = useContext(QueueContext);
  const [addFundsChecked, setAddFundsChecked] = useState(() => loadAdFundsSelection().addFundsChecked || false);
  const [fromChecked, setFromChecked] = useState(() => loadAdFundsSelection().fromChecked || false);
  const [toChecked, setToChecked] = useState(() => loadAdFundsSelection().toChecked || false);
  const [amountChecked, setAmountChecked] = useState(() => loadAdFundsSelection().amountChecked || false);
  const [secureChecked, setSecureChecked] = useState(() => loadAdFundsSelection().secureChecked || false);
  const [transferDone, setTransferDone] = useState(() => loadAdFundsSelection().transferDone || false);
  const [fromOpen, setFromOpen] = useState(false);
  const [toOpen, setToOpen] = useState(false);
  const [amountOpen, setAmountOpen] = useState(false);
  const [fromAccount, setFromAccount] = useState(() => loadAdFundsSelection().fromAccount || "");
  const [toAccount, setToAccount] = useState(() => loadAdFundsSelection().toAccount || "");
  const [amountValue, setAmountValue] = useState(() => loadAdFundsSelection().amountValue || "");
  const fromRef = useRef(null);
  const toRef = useRef(null);
  const amountRef = useRef(null);
  const formCardRef = useRef(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [printMsg, setPrintMsg] = useState("");
  const [walletAccessVerified, setWalletAccessVerified] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpPhone, setOtpPhone] = useState("");
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [otpStep, setOtpStep] = useState("phone");
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState("");
  const otpRefs = useRef([]);

  const fromOptions = [
    { number: "110-37-69428", holding: "HOLDING 001" },
    { number: "110-37-78943", holding: "HOLDING 002" },
  ];

  const toOptions = [
    { number: "110-37-7569", holding: "STBKS HOLDING 01" },
    { number: "110-37-8273", holding: "STBKS HOLDING 02" },
  ];

  const amountOptions = [
    { value: "$200,000", label: "Minimum" },
    { value: "$300,000", label: "Recommended" },
  ];

  useEffect(() => {
    setActiveTab("addfunds");
    setOnBackCallback(null);
    setSelectedMetric(null);
    return () => setActiveTab(null);
  }, [setActiveTab, setOnBackCallback, setSelectedMetric]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        fromRef.current && !fromRef.current.contains(e.target) &&
        toRef.current && !toRef.current.contains(e.target) &&
        amountRef.current && !amountRef.current.contains(e.target)
      ) {
        setFromOpen(false);
        setToOpen(false);
        setAmountOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    try {
      const fromOption = fromOptions.find((o) => o.number === fromAccount);
      const toOption = toOptions.find((o) => o.number === toAccount);
      const amountOption = amountOptions.find((o) => o.value === amountValue);

      sessionStorage.setItem(
        ADFUNDS_STORAGE_KEY,
        JSON.stringify({
          addFundsChecked,
          fromChecked,
          toChecked,
          amountChecked,
          secureChecked,
          transferDone,
          fromAccount,
          toAccount,
          amountValue,
          snapshot: {
            fromLabel: "JPMorgan Chase Corporate Account",
            toLabel: "Starbuck iPause Brand Wallet",
            fromText: fromOption ? `${fromOption.number} ${fromOption.holding}` : "",
            toText: toOption ? `${toOption.number} ${toOption.holding}` : "",
            amountText: amountOption ? amountOption.value : "",
          },
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [
    addFundsChecked,
    fromChecked,
    toChecked,
    amountChecked,
    secureChecked,
    transferDone,
    fromAccount,
    toAccount,
    amountValue,
  ]);

  const transfers = [
    { date: "07/30/2025", time: "10:15 AM", amount: "$250,000.00", status: "Completed", ref: "TRF-78291" },
    { date: "07/24/2025", time: "02:45 PM", amount: "$100,000.00", status: "Completed", ref: "TRF-78102" },
    { date: "07/18/2025", time: "09:32 AM", amount: "$150,000.00", status: "Completed", ref: "TRF-77911" },
    { date: "07/11/2025", time: "11:05 AM", amount: "$75,000.00", status: "Completed", ref: "TRF-77733" },
    { date: "07/05/2025", time: "03:22 PM", amount: "$200,000.00", status: "Completed", ref: "TRF-77504" },
  ];

  const openOtpModal = () => {
    setOtpPhone("");
    setOtpDigits(["", "", "", "", "", ""]);
    setOtpError("");
    setOtpStep("phone");
    setShowOtpModal(true);
  };

  const closeOtpModal = () => setShowOtpModal(false);

  const handleSendOtp = async () => {
    setOtpError("");
    if (!otpPhone.trim()) {
      setOtpError("Please enter a phone number.");
      return;
    }
    setOtpLoading(true);
    try {
      const res = await api.post("/api/otp/send", { phoneNumber: otpPhone.trim() });
      if (res.data.success) {
        setOtpStep("code");
      } else {
        setOtpError(res.data.message || "Failed to send OTP.");
      }
    } catch (err) {
      setOtpError(
        err.response?.data?.message || "Failed to send OTP. Please try again.",
      );
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    setOtpError("");
    const code = otpDigits.join("");
    if (code.length !== 6) {
      setOtpError("Please enter the 6-digit verification code.");
      return;
    }
    setOtpLoading(true);
    try {
      const res = await api.post("/api/otp/verify", {
        phoneNumber: otpPhone.trim(),
        code: code.trim(),
      });
      if (res.data.success) {
        setWalletAccessVerified(true);
        try {
          sessionStorage.setItem(WALLET_ACCESS_STORAGE_KEY, "true");
        } catch {
          // ignore storage errors
        }
        setOtpStep("verified");
        setPrintMsg("");
        setTimeout(() => setShowOtpModal(false), 1500);
      } else {
        setOtpError(res.data.message || "Invalid code.");
      }
    } catch (err) {
      setOtpError(
        err.response?.data?.message || "Verification failed. Please try again.",
      );
    } finally {
      setOtpLoading(false);
    }
  };

  const handleOtpDigitChange = (index, value) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    if (digit && index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (index, e) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!text) return;
    e.preventDefault();
    setOtpDigits((prev) => {
      const next = [...prev];
      text.split("").forEach((ch, j) => {
        next[j] = ch;
      });
      return next;
    });
    otpRefs.current[Math.min(text.length, 5)]?.focus();
  };

  const handleSearch = () => {
    if (!walletAccessVerified) {
      openOtpModal();
    }
  };

  const blurStyle = walletAccessVerified
    ? undefined
    : { filter: "blur(8px)", pointerEvents: "none", userSelect: "none" };

  const displayedTransfers = walletAccessVerified
    ? (() => {
        const term = searchTerm.trim().toLowerCase();
        if (!term) return transfers;
        return transfers.filter((t) =>
          [t.date, t.time, t.amount, t.status, t.ref].some((v) =>
            v.toLowerCase().includes(term),
          ),
        );
      })()
    : transfers;

  const handlePrintTransfers = () => {
    const rowsHTML = transfers
      .map(
        (t) => `
        <tr>
          <td style="text-align: left;">
            ${t.date}
            <div style="font-size: 10px; color: #64748b;">${t.time}</div>
          </td>
          <td style="text-align: center; font-weight: 600;">${t.amount}</td>
          <td style="text-align: center;">${t.status}</td>
          <td style="text-align: center;">${t.ref}</td>
        </tr>
      `,
      )
      .join("");

    const printDate = new Date().toLocaleString();

    const transfersHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Search Transfers</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { background: white; font-family: 'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 20px; }
            @media print {
              @page { margin: 10mm; size: A4; }
              body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
            .header { margin-bottom: 24px; text-align: center; }
            .header h1 { font-size: 24px; font-weight: 700; color: #0f172a; margin-bottom: 8px; text-align: center; }
            .header p { font-size: 12px; color: #64748b; }
            table { width: 100%; border-collapse: separate; border-spacing: 0 4px; margin-bottom: 24px; font-size: 11px; }
            th { background: #e8e8e8; padding: 10px 14px; text-align: center; font-weight: 700; color: #000000; font-size: 10px; text-transform: uppercase; letter-spacing: 0.05em; }
            td { padding: 10px 14px; color: #1e293b; background: #e8e8e8; text-align: center; font-size: 11px; }
            .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #94a3b8; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Search Transfers</h1>
            <p>Generated on ${printDate}</p>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 28%; text-align: left;">Date &amp; Time</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Reference</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHTML}
            </tbody>
          </table>

          <div class="footer">
            <p>iPause Ads — Search Transfers Report</p>
            <p>Generated ${printDate}</p>
          </div>
        </body>
      </html>
    `;

    const existingIframe = document.getElementById("print-iframe");
    if (existingIframe) existingIframe.remove();

    const iframe = document.createElement("iframe");
    iframe.id = "print-iframe";
    iframe.style.position = "fixed";
    iframe.style.top = "-9999px";
    iframe.style.left = "-9999px";
    iframe.style.width = "1px";
    iframe.style.height = "1px";
    iframe.style.border = "none";
    iframe.style.opacity = "0";
    document.body.appendChild(iframe);

    iframe.contentDocument.open();
    iframe.contentDocument.write(transfersHTML);
    iframe.contentDocument.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => {
        iframe.remove();
      }, 1000);
    }, 500);
  };

  const handleReviewTransfer = async () => {
    if (!secureChecked) return;
    const el = formCardRef.current;
    if (el) {
      try {
        const canvas = await html2canvas(el, {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
          onclone: (clonedDoc) => {
            const clonedEl = clonedDoc.getElementById("addfunds-capture");
            if (clonedEl) clonedEl.style.padding = "16px";
          },
        });
        setCapturedSnapshot(canvas.toDataURL("image/png"));
      } catch (err) {
        console.error("Failed to capture Add Funds card:", err);
      }
    }
    navigate("/review-transfer");
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-wrapper">

        <TransparencyHeader />

        {/* Main Content Grid */}
        <div className="main-grid">

          {/* Left Column: Add Funds Form */}
          <div className="form-card">
            <div ref={formCardRef} id="addfunds-capture">
              {/* Section Header */}
              <div className="form-header">
                <div className="icon-wrapper">
                  <img
                    src={addFundsChecked ? "/checkmark1.png" : "/checkmark.png"}
                    alt="Checkmark"
                    className="icon-md afd-addfunds-icon"
                    style={{ cursor: "pointer" }}
                    onClick={() => setAddFundsChecked(!addFundsChecked)}
                  />
                </div>
                <div>
                  <h2 className="section-title">Ad Funds</h2>
                  {addFundsChecked && (
                    <p className="section-subtitle">Transfer funds from your corporate account to your iPause Brand Wallet.</p>
                  )}
                </div>
              </div>

              {/* From Field */}
              <div className="input-group">
                <div className="afd-label-row">
                  <label className="input-label">From</label>
                  <span className="afd-sub-label">JPMorgan Chase Corporate Account</span>
                </div>
                <div className="afd-dropdown-row">
                  <img
                    src={fromChecked || fromAccount ? "/checkmark1.png" : "/checkmark.png"}
                    alt="Checkmark"
                    className="icon-md afd-dropdown-icon"
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      setFromChecked(!fromChecked);
                      if (fromChecked) setFromAccount("");
                    }}
                  />
                  <div className="afd-select" ref={fromRef}>
                    <div
                      className="dropdown-field dropdown-field-sm"
                      onClick={() => setFromOpen(!fromOpen)}
                    >
                      <div className="dropdown-left">
                        <div className="afd-select-title-row">
                          <p className="dropdown-title afd-select-black">{fromAccount}</p>
                          <p className="dropdown-sub afd-select-black">
                            {fromOptions.find((o) => o.number === fromAccount)?.holding || ""}
                          </p>
                        </div>
                      </div>
                      <ChevronDown className="icon-sm" />
                    </div>
                    {fromOpen && (
                      <div className="afd-select-options">
                        {fromOptions.map((opt) => (
                          <div
                            key={opt.number}
                            className="afd-select-option"
                            onClick={() => {
                              setFromAccount(opt.number);
                              setFromChecked(true);
                              setFromOpen(false);
                            }}
                          >
                            <img
                              src={fromAccount === opt.number ? "/checkmark1.png" : "/checkmark.png"}
                              alt="Checkmark"
                              className="icon-md afd-dropdown-icon"
                            />
                            <div className="afd-select-title-row">
                              <p className="dropdown-title afd-select-black">{opt.number}</p>
                              <p className="dropdown-sub afd-select-black">{opt.holding}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                {fromChecked && (
                  <p className="input-hint">Funds can only be transferred from your approved JPMorgan Chase corporate account.</p>
                )}
              </div>

              {/* To Field */}
              <div className="input-group">
                <div className="afd-label-row">
                  <label className="input-label">To</label>
                  <span className="afd-sub-label">Starbuck iPause Brand Wallet</span>
                </div>
                <div className="afd-dropdown-row">
                  <img
                    src={toChecked || toAccount ? "/checkmark1.png" : "/checkmark.png"}
                    alt="Checkmark"
                    className="icon-md afd-dropdown-icon"
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      setToChecked(!toChecked);
                      if (toChecked) setToAccount("");
                    }}
                  />
                  <div className="afd-select" ref={toRef}>
                    <div
                      className="dropdown-field dropdown-field-sm"
                      onClick={() => setToOpen(!toOpen)}
                    >
                      <div className="dropdown-left">
                        <div className="afd-select-title-row">
                          <p className="dropdown-title afd-select-black">{toAccount}</p>
                          <p className="dropdown-sub afd-select-black">
                            {toOptions.find((o) => o.number === toAccount)?.holding || ""}
                          </p>
                        </div>
                      </div>
                      <ChevronDown className="icon-sm" />
                    </div>
                    {toOpen && (
                      <div className="afd-select-options">
                        {toOptions.map((opt) => (
                          <div
                            key={opt.number}
                            className="afd-select-option"
                            onClick={() => {
                              setToAccount(opt.number);
                              setToChecked(true);
                              setToOpen(false);
                            }}
                          >
                            <img
                              src={toAccount === opt.number ? "/checkmark1.png" : "/checkmark.png"}
                              alt="Checkmark"
                              className="icon-md afd-dropdown-icon"
                            />
                            <div className="afd-select-title-row">
                              <p className="dropdown-title afd-select-black">{opt.number}</p>
                              <p className="dropdown-sub afd-select-black">{opt.holding}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {toChecked && (
                <p className="input-hint">Secured brand wallets are replenished and drawn down based on verified timestamps</p>
              )}

              {/* Amount Input */}
              <div className="input-group">
                <label className="input-label">Amount</label>
                <div className="afd-dropdown-row">
                  <img
                    src={amountChecked || amountValue ? "/checkmark1.png" : "/checkmark.png"}
                    alt="Checkmark"
                    className="icon-md afd-dropdown-icon"
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      setAmountChecked(!amountChecked);
                      if (amountChecked) setAmountValue("");
                    }}
                  />
                  <div className="afd-select" ref={amountRef}>
                    <div
                      className="dropdown-field dropdown-field-sm"
                      onClick={() => setAmountOpen(!amountOpen)}
                    >
                      <div className="dropdown-left">
                        <div className="afd-select-title-row">
                          <p className="dropdown-title afd-select-black">{amountValue}</p>
                          <p className="dropdown-sub afd-select-black">
                            {amountOptions.find((o) => o.value === amountValue)?.label || ""}
                          </p>
                        </div>
                      </div>
                      <ChevronDown className="icon-sm" />
                    </div>
                    {amountOpen && (
                      <div className="afd-select-options">
                        {amountOptions.map((opt) => (
                          <div
                            key={opt.value}
                            className="afd-select-option"
                            onClick={() => {
                              setAmountValue(opt.value);
                              setAmountChecked(true);
                              setAmountOpen(false);
                            }}
                          >
                            <img
                              src={amountValue === opt.value ? "/checkmark1.png" : "/checkmark.png"}
                              alt="Checkmark"
                              className="icon-md afd-dropdown-icon"
                            />
                            <div className="afd-select-title-row">
                              <p className="dropdown-title afd-select-black">{opt.value}</p>
                              <p className="dropdown-sub afd-select-black">{opt.label}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                {amountChecked && (
                  <p className="input-hint">Recommended transfer based on verified conversions activity</p>
                )}
              </div>

            </div>

            {/* Bottom Security & Actions */}
            <div className="form-footer">
              <div className="afd-dropdown-row">
                <img
                  src={secureChecked || transferDone ? "/checkmark1.png" : "/checkmark.png"}
                  alt="Checkmark"
                  className="icon-md afd-dropdown-icon"
                  style={{ cursor: "pointer" }}
                  onClick={() => {
                    setSecureChecked(!secureChecked);
                    if (secureChecked) setTransferDone(false);
                  }}
                />
                <div className="security-banner">
                  <div className="action-buttons">
                    <button
                      type="button"
                      className="btn-submit"
                      style={{ color: secureChecked || transferDone ? "#147542" : "#1f2937" }}
                      onClick={handleReviewTransfer}
                    >
                      <span>REVIEW & TRANSFER</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Recent Transfers Table */}
          <div className="table-card">
            <div>
              {/* Header & Controls */}
              <div>
                <h2 className="section-title">Search Transfers</h2>

                {printMsg && (
                  <div
                    style={{
                      color: "#dc2626",
                      fontSize: "12px",
                      fontWeight: 600,
                      margin: "0 0 12px",
                    }}
                  >
                    {printMsg}
                  </div>
                )}

                <div className="table-controls-row">
                  <div
                    className="afd-dropdown-row afd-search-row"
                    style={{ cursor: "pointer" }}
                    onClick={handleSearch}
                  >
                    <img src="/search.png" alt="Search" className="afd-dropdown-icon" />
                    <input
                      type="text"
                      placeholder="Search transfers"
                      className="search-input"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                  <div className="afd-dropdown-row afd-search-row afd-print-row">
                    <Printer className="afd-print-icon" />
                    <button
                      className="btn-print"
                      style={
                        !walletAccessVerified
                          ? { opacity: 0.5, cursor: "not-allowed" }
                          : undefined
                      }
                      onClick={() => {
                        if (!walletAccessVerified) {
                          setPrintMsg(
                            "Please verify via OTP to enable printing.",
                          );
                          return;
                        }
                        setPrintMsg("");
                        handlePrintTransfers();
                      }}
                    >
                      <span>PRINT</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Table */}
              <div className="table-responsive" style={blurStyle}>
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th className="th-cell">Date</th>
                      <th className="th-cell">Time</th>
                      <th className="th-cell">Amount</th>
                      <th className="th-cell">Status</th>
                      <th className="th-cell">Reference</th>
                      <th className="th-cell text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedTransfers.map((item, idx) => (
                      <tr key={idx} className="table-row">
                        <td className="td-cell td-primary">{item.date}</td>
                        <td className="td-cell td-secondary">{item.time}</td>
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
            <div className="pagination-container" style={blurStyle}>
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

            {/* OTP / Wallet Verification Modal */}
            {showOtpModal && (
              <div
                onClick={closeOtpModal}
                style={{
                  position: "fixed",
                  inset: 0,
                  backgroundColor: "rgba(0,0,0,0.5)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 3000,
                }}
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    backgroundColor: "#ffffff",
                    borderRadius: "8px",
                    width: "380px",
                    maxWidth: "90%",
                    overflow: "hidden",
                    fontFamily:
                      "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "16px 20px",
                      borderBottom: "1px solid #e5e7eb",
                    }}
                  >
                    <h2
                      style={{
                        fontSize: "18px",
                        fontWeight: "700",
                        color: "#0f172a",
                        margin: 0,
                      }}
                    >
                      Wallet Verification
                    </h2>
                    <button
                      onClick={closeOtpModal}
                      style={{
                        background: "none",
                        border: "none",
                        fontSize: "18px",
                        cursor: "pointer",
                        color: "#64748b",
                      }}
                    >
                      ✕
                    </button>
                  </div>
                  <div style={{ height: "3px", backgroundColor: "#fbbf24" }} />
                  <div style={{ padding: "24px 20px" }}>
                    {otpStep === "phone" && (
                      <>
                        <p
                          style={{
                            fontSize: "13px",
                            color: "#475569",
                            textAlign: "center",
                            margin: "0 0 16px",
                          }}
                        >
                          Enter your phone number to receive a one-time
                          verification code via SMS.
                        </p>
                        <label
                          style={{
                            display: "block",
                            fontSize: "12px",
                            fontWeight: "700",
                            color: "#1e293b",
                            marginBottom: "6px",
                          }}
                        >
                          Phone Number
                        </label>
                        <div style={{ width: "100%", marginBottom: "6px" }}>
                          <PhoneInput
                            international
                            countryCallingCodeEditable={false}
                            defaultCountry="US"
                            value={otpPhone}
                            onChange={setOtpPhone}
                            disabled={otpLoading}
                          />
                        </div>
                        <p
                          style={{
                            fontSize: "11px",
                            color: "#94a3b8",
                            margin: "0 0 12px",
                          }}
                        >
                          Select your country and enter your phone number
                        </p>
                        {otpError && (
                          <div
                            style={{
                              color: "#dc2626",
                              fontSize: "12px",
                              marginBottom: "10px",
                            }}
                          >
                            {otpError}
                          </div>
                        )}
                        <button
                          onClick={handleSendOtp}
                          disabled={otpLoading}
                          style={{
                            width: "100%",
                            padding: "12px",
                            backgroundColor: "#112c4e",
                            color: "#ffffff",
                            border: "none",
                            borderRadius: "6px",
                            fontSize: "14px",
                            fontWeight: "600",
                            cursor: otpLoading ? "default" : "pointer",
                          }}
                        >
                          {otpLoading ? "Sending..." : "Send Verification Code"}
                        </button>
                      </>
                    )}

                    {otpStep === "code" && (
                      <>
                        <p
                          style={{
                            fontSize: "13px",
                            color: "#475569",
                            textAlign: "center",
                            margin: "0 0 16px",
                          }}
                        >
                          A 6-digit code was sent to <strong>{otpPhone}</strong>.
                          Enter it below.
                        </p>
                        <label
                          style={{
                            display: "block",
                            fontSize: "12px",
                            fontWeight: "700",
                            color: "#1e293b",
                            marginBottom: "6px",
                          }}
                        >
                          Verification Code
                        </label>
                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                            justifyContent: "center",
                            marginBottom: "12px",
                          }}
                        >
                          {otpDigits.map((digit, i) => (
                            <input
                              key={i}
                              ref={(el) => (otpRefs.current[i] = el)}
                              type="text"
                              inputMode="numeric"
                              maxLength={1}
                              value={digit}
                              onChange={(e) =>
                                handleOtpDigitChange(i, e.target.value)
                              }
                              onKeyDown={(e) => handleOtpKeyDown(i, e)}
                              onPaste={(e) => handleOtpPaste(i, e)}
                              disabled={otpLoading}
                              autoFocus={i === 0}
                              style={{
                                width: "44px",
                                height: "52px",
                                textAlign: "center",
                                fontSize: "22px",
                                fontWeight: "700",
                                color: "#1e293b",
                                border: "1px solid #cbd5e1",
                                borderRadius: "6px",
                                outline: "none",
                              }}
                            />
                          ))}
                        </div>
                        {otpError && (
                          <div
                            style={{
                              color: "#dc2626",
                              fontSize: "12px",
                              marginBottom: "10px",
                              textAlign: "center",
                            }}
                          >
                            {otpError}
                          </div>
                        )}
                        <button
                          onClick={handleVerifyCode}
                          disabled={otpLoading}
                          style={{
                            width: "100%",
                            padding: "12px",
                            backgroundColor: "#112c4e",
                            color: "#ffffff",
                            border: "none",
                            borderRadius: "6px",
                            fontSize: "14px",
                            fontWeight: "600",
                            cursor: otpLoading ? "default" : "pointer",
                          }}
                        >
                          {otpLoading ? "Verifying..." : "Verify Code"}
                        </button>
                        <button
                          onClick={() => {
                            setOtpStep("phone");
                            setOtpDigits(["", "", "", "", "", ""]);
                            setOtpError("");
                          }}
                          style={{
                            width: "100%",
                            marginTop: "8px",
                            background: "none",
                            border: "none",
                            color: "#64748b",
                            fontSize: "12px",
                            cursor: "pointer",
                          }}
                        >
                          ← Change number / Resend
                        </button>
                      </>
                    )}

                    {otpStep === "verified" && (
                      <>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "center",
                            marginBottom: "12px",
                          }}
                        >
                          <CheckCircle
                            size={52}
                            color="#15803d"
                            strokeWidth={1.5}
                          />
                        </div>
                        <p
                          style={{
                            fontSize: "14px",
                            color: "#15803d",
                            fontWeight: "700",
                            textAlign: "center",
                            margin: 0,
                          }}
                        >
                          Verification successful!
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
