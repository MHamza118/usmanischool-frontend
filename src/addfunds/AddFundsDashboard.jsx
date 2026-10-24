import {
  Printer,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import "./AddFundsDashboard.css";
import { useState, useEffect, useRef, useContext } from "react";
import { useNavigate } from "react-router-dom";
import html2canvas from "html2canvas";
import TransparencyHeader from "../components/TransparencyHeader/TransparencyHeader";
import { setCapturedSnapshot } from "../services/captureStore";
import { QueueContext } from "../context/QueueContext";

const ADFUNDS_STORAGE_KEY = "ipauseads-addfunds-selection";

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
  const calRef = useRef(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [calOpen, setCalOpen] = useState(false);
  const [calMonth, setCalMonth] = useState(() => new Date());
  const [limitMsg, setLimitMsg] = useState(false);
  const [accessErr, setAccessErr] = useState(false);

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
    setSelectedMetric(null);
    setOnBackCallback(() => () => navigate("/wallet-activity"));
    return () => {
      setActiveTab(null);
      setOnBackCallback(null);
    };
  }, [setActiveTab, setOnBackCallback, setSelectedMetric, navigate]);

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
    if (!calOpen) return;
    const handleCalClickOutside = (e) => {
      if (calRef.current && !calRef.current.contains(e.target)) {
        setCalOpen(false);
      }
    };
    document.addEventListener("mousedown", handleCalClickOutside);
    return () => document.removeEventListener("mousedown", handleCalClickOutside);
  }, [calOpen]);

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

  const COMPLETED_TRANSFERS_KEY = "ipauseads-completed-transfers";
  const WALLET_ACCESS_STORAGE_KEY = "ipauseads-wallet-access-verified";

  const loadCompletedTransfers = () => {
    try {
      const stored = JSON.parse(localStorage.getItem(COMPLETED_TRANSFERS_KEY));
      return Array.isArray(stored) ? stored : [];
    } catch {
      return [];
    }
  };

  const completedTransfers = loadCompletedTransfers();

  const handleSearch = () => {};

  const formatDateKey = (d) =>
    `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}/${d.getFullYear()}`;

  const todayKey = formatDateKey(new Date());
  const transferDoneToday = completedTransfers.some((t) => t.date === todayKey);
  // Search Transfers is only enabled once a transfer has been completed
  // (which requires OTP verification in the Review Transfer step).
  const searchDisabled = !transferDoneToday;

  const displayedTransfers = (() => {
    const term = searchTerm.trim().toLowerCase();
    let list = completedTransfers;
    if (selectedDate) {
      list = list.filter((t) => t.date === selectedDate);
    }
    if (term) {
      list = list.filter((t) =>
        [t.date, t.time, t.amount, t.status, t.ref].some((v) =>
          v.toLowerCase().includes(term),
        ),
      );
    }
    return list;
  })();

  const printRows = (rows) => {
    const rowsHTML = rows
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
            <p>iPause Ads â€” Search Transfers Report</p>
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

  const handlePrintRow = (item) => {
    printRows([item]);
  };

  const handleReviewTransfer = async () => {
    if (!secureChecked) return;
    if (sessionStorage.getItem(WALLET_ACCESS_STORAGE_KEY) !== "true") {
      setAccessErr(true);
      setTimeout(() => setAccessErr(false), 3000);
      return;
    }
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
                  <div
                    className="action-buttons afd-btn-wrap"
                    onMouseEnter={() => transferDoneToday && setLimitMsg(true)}
                    onMouseLeave={() => setLimitMsg(false)}
                    onClick={() => transferDoneToday && setLimitMsg(true)}
                  >
                    <button
                      type="button"
                      className="btn-submit"
                      disabled={transferDoneToday}
                      style={{ color: transferDoneToday ? "#9ca3af" : (secureChecked || transferDone ? "#147542" : "#1f2937") }}
                      onClick={handleReviewTransfer}
                    >
                      <span>REVIEW & TRANSFER</span>
                    </button>
                    {limitMsg && transferDoneToday && (
                      <div className="afd-tooltip">One transfer per day permitted.</div>
                    )}
                    {accessErr && (
                      <div className="afd-tooltip">Please verify access by entering the access code first.</div>
                    )}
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

                <div className="table-controls-row">
                  <div className="afd-search-wrap" ref={calRef}>
                    <div
                      className="afd-dropdown-row afd-search-row"
                      style={{
                        cursor: searchDisabled ? "not-allowed" : "pointer",
                        opacity: searchDisabled ? 0.5 : 1,
                      }}
                      onClick={() => !searchDisabled && setCalOpen(!calOpen)}
                    >
                      <img
                        src="/search.png"
                        alt="Search"
                        className="afd-dropdown-icon"
                        style={{ opacity: searchDisabled ? 0.6 : 1 }}
                      />
                      <input
                        type="text"
                        placeholder={
                          searchDisabled
                            ? "Complete a transfer to search"
                            : selectedDate
                            ? `Filtered: ${selectedDate}`
                            : "Search transfers"
                        }
                        className="search-input"
                        value={searchTerm}
                        disabled={searchDisabled}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>

                    {calOpen && (
                      <div className="afd-calendar">
                        <div className="afd-calendar-header">
                          <button
                            type="button"
                            className="afd-cal-nav"
                            onClick={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1))}
                          >
                            <ChevronLeft className="icon-sm" />
                          </button>
                          <span className="afd-cal-title">
                            {calMonth.toLocaleString("en-US", { month: "long", year: "numeric" })}
                          </span>
                          <button
                            type="button"
                            className="afd-cal-nav"
                            onClick={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1))}
                          >
                            <ChevronRight className="icon-sm" />
                          </button>
                        </div>

                        <div className="afd-cal-grid afd-cal-weekdays">
                          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                            <span key={d} className="afd-cal-weekday">{d}</span>
                          ))}
                        </div>

                        <div className="afd-cal-grid">
                          {Array.from({ length: new Date(calMonth.getFullYear(), calMonth.getMonth(), 1).getDay() }).map((_, i) => (
                            <span key={`blank-${i}`} className="afd-cal-cell afd-cal-blank" />
                          ))}
                          {Array.from({ length: new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 0).getDate() }).map((_, i) => {
                            const day = i + 1;
                            const dayDate = new Date(calMonth.getFullYear(), calMonth.getMonth(), day);
                            const key = formatDateKey(dayDate);
                            const isSelected = key === selectedDate;
                            const isToday = key === formatDateKey(new Date());
                            return (
                              <button
                                type="button"
                                key={key}
                                className={`afd-cal-cell${isSelected ? " afd-cal-selected" : ""}${isToday ? " afd-cal-today" : ""}`}
                                onClick={() => {
                                  setSelectedDate(isSelected ? "" : key);
                                  setCalOpen(false);
                                }}
                              >
                                {day}
                              </button>
                            );
                          })}
                        </div>

                        <div className="afd-calendar-footer">
                          <button
                            type="button"
                            className="afd-cal-clear"
                            onClick={() => {
                              setSelectedDate("");
                              setCalOpen(false);
                            }}
                          >
                            Clear date
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                </div>

                {searchDisabled ? (
                  <div className="afd-search-empty-msg">
                    Please do the transfer first to check the transfer history.
                  </div>
                ) : displayedTransfers.length === 0 && (
                  <div className="afd-search-empty-msg">
                    No transactions found. Please complete a transfer first, then search your transaction history.
                  </div>
                )}

                {/* Table */}
                <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th className="th-cell">Date</th>
                      <th className="th-cell">Time</th>
                      <th className="th-cell">Amount</th>
                      <th className="th-cell">Status</th>
                      <th className="th-cell">Reference</th>
                      <th className="th-cell text-right">Print</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedTransfers.length === 0 ? (
                      Array.from({ length: 5 }).map((_, i) => (
                        <tr key={`empty-${i}`} className="table-row">
                          <td className="td-cell" colSpan={6}>
                            &nbsp;
                          </td>
                        </tr>
                      ))
                    ) : (
                      displayedTransfers.map((item, idx) => (
                        <tr key={idx} className="table-row data-row">
                          <td className="td-cell td-primary">{item.date}</td>
                          <td className="td-cell td-secondary">{item.time}</td>
                          <td className="td-cell td-primary">{item.amount}</td>
                          <td className="td-cell">
                            <span className="status-text-sm">{item.status}</span>
                          </td>
                          <td className="td-cell td-ref">{item.ref}</td>
                          <td className="td-cell text-right">
                            <button
                              className="btn-action-icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePrintRow(item);
                              }}
                            >
                              <Printer className="icon-xs" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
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
