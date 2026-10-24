import React, { useEffect, useRef, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { Printer } from "lucide-react";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import api from "../services/api";
import "./ReviewTransfer.css";
import TransparencyHeader from "../components/TransparencyHeader/TransparencyHeader";
import { getCapturedSnapshot } from "../services/captureStore";
import { QueueContext } from "../context/QueueContext";

const WALLET_ACCESS_STORAGE_KEY = "ipauseads-review-transfer-verified";
const ADFUNDS_SELECTION_KEY = "ipauseads-addfunds-selection";

const AccessVerificationButton = ({ verified, onClick }) => (
  <div
    onClick={verified ? undefined : onClick}
    style={{
      display: "flex",
      alignItems: "center",
      backgroundColor: "#0a192f",
      width: "fit-content",
      fontFamily: "sans-serif",
      cursor: verified ? "default" : "pointer",
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#111",
      }}
    >
      <img
        src={verified ? "/managefunds1.png" : "/managefunds.png"}
        alt="Wallet with Red Padlock"
        style={{
          height: "60px",
          objectFit: "contain",
          display: "block",
        }}
      />
    </div>
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#0c2238",
        padding: "0 20px",
      }}
    >
      {verified ? (
        <>
          <div
            style={{
              color: "#63cc27",
              fontSize: "12px",
              fontWeight: "bold",
              textAlign: "center",
              paddingBottom: "4px",
            }}
          >
            Verification Successful
          </div>
          <div
            style={{
              color: "#63cc27",
              fontSize: "10px",
              fontWeight: "bold",
              textAlign: "center",
              paddingTop: "4px",
            }}
          >
            Transfer Funds
          </div>
        </>
      ) : (
        <div
          style={{
            color: "#ffffff",
            fontSize: "10px",
            fontWeight: 600,
            textAlign: "center",
            lineHeight: 1.15,
          }}
        >
          <span style={{ whiteSpace: "nowrap" }}>
            <span style={{ fontSize: "13px", fontWeight: 600 }}>2</span>
            <sup style={{ fontSize: "0.55em", fontWeight: 400 }}>nd</sup> ACCESS
          </span>
          <br />
          VERIFICATION
        </div>
      )}
    </div>
  </div>
);

export default function ReviewTransfer() {
  const navigate = useNavigate();
  const { setOnBackCallback, setSelectedMetric, setActiveTab } = useContext(QueueContext);
  const [showForm, setShowForm] = useState(false);
  const [otpPhone, setOtpPhone] = useState("");
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [otpStep, setOtpStep] = useState("phone");
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [walletAccessVerified, setWalletAccessVerified] = useState(() => {
    try {
      return sessionStorage.getItem(WALLET_ACCESS_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });
  const [showPrintMsg, setShowPrintMsg] = useState(false);
  const [transferClicked, setTransferClicked] = useState(false);
  const [transferLoading, setTransferLoading] = useState(false);
  const printMsgTimer = useRef(null);
  const transferTimer = useRef(null);
  const otpRefs = useRef([]);

  useEffect(() => {
    return () => {
      clearTimeout(printMsgTimer.current);
      clearTimeout(transferTimer.current);
    };
  }, []);

  useEffect(() => {
    setActiveTab("reviewtransfer");
    setSelectedMetric(null);
    setOnBackCallback(() => () => navigate("/add-funds"));
    return () => {
      setActiveTab(null);
      setOnBackCallback(null);
    };
  }, [setActiveTab, setOnBackCallback, setSelectedMetric, navigate]);

  const [saved] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(ADFUNDS_SELECTION_KEY)) || {};
    } catch {
      return {};
    }
  });
  const [capturedImage] = useState(() => getCapturedSnapshot());

  const snap = saved.snapshot || {};

  const formatDisplayAmount = (v) => {
    if (!v) return "—";
    const clean = v.replace(/^\$/, "");
    return `$${clean}${clean.includes(".") ? "" : ".00"}`;
  };

  const detailFromTitle = snap.fromLabel || "JPMorgan Chase Corporate Account";
  const detailFromSub = snap.fromText || "—";
  const detailToTitle = snap.toLabel || "Starbucks iPause Brand Wallet";
  const detailToSub = snap.toText || "—";
  const detailAmount = formatDisplayAmount(snap.amountText);

  const resetOtp = () => {
    setOtpPhone("");
    setOtpDigits(["", "", "", "", "", ""]);
    setOtpError("");
    setOtpStep("phone");
  };

  const openForm = () => {
    resetOtp();
    setShowForm(true);
  };

  const handleSendOtp = async () => {
    setOtpError("");
    if (!otpPhone.trim()) {
      setOtpError("Please enter a phone number.");
      return;
    }
    setOtpLoading(true);
    try {
      const res = await api.post("/api/otp/send", {
        phoneNumber: otpPhone.trim(),
      });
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
        setOtpStep("verified");
        setWalletAccessVerified(true);
        setShowPrintMsg(false);
        try {
          sessionStorage.setItem(WALLET_ACCESS_STORAGE_KEY, "true");
        } catch {
          // ignore storage errors
        }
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
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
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

  const escapeHtml = (v) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const handlePrint = () => {
    if (!walletAccessVerified) {
      setShowPrintMsg(true);
      clearTimeout(printMsgTimer.current);
      printMsgTimer.current = setTimeout(() => setShowPrintMsg(false), 4000);
      return;
    }
    const fromTitle = escapeHtml(detailFromTitle);
    const fromSub = escapeHtml(detailFromSub);
    const toTitle = escapeHtml(detailToTitle);
    const toSub = escapeHtml(detailToSub);
    const amount = escapeHtml(detailAmount);
    const verified = walletAccessVerified;
    const transferComplete = walletAccessVerified && transferClicked;
    const imgSrc = verified ? "/managefunds1.png" : "/managefunds.png";
    const printDate = escapeHtml(new Date().toLocaleString());

    const leftPanel = capturedImage
      ? `<img src="${capturedImage}" alt="Add Funds Snapshot" style="width:100%;height:auto;display:block;border:1px solid #e5e7eb;border-radius:8px;" />`
      : `
        <div style="border-bottom:1px solid #edf2f7;padding:8px 0;display:grid;grid-template-columns:140px 1fr;align-items:flex-start;">
          <div style="font-size:12px;font-weight:700;color:#4a5568;letter-spacing:0.5px;text-transform:uppercase;padding-top:2px;font-family:'Aptos',sans-serif;">FROM</div>
          <div style="font-size:12px;color:#2d3748;font-family:'Aptos',sans-serif;">
            <div style="font-weight:600;color:#4a5568;margin-bottom:2px;">${fromTitle}</div>
            <div>${fromSub}</div>
          </div>
        </div>
        <div style="border-bottom:1px solid #edf2f7;padding:8px 0;display:grid;grid-template-columns:140px 1fr;align-items:flex-start;">
          <div style="font-size:12px;font-weight:700;color:#4a5568;letter-spacing:0.5px;text-transform:uppercase;padding-top:2px;font-family:'Aptos',sans-serif;">TO</div>
          <div style="font-size:12px;color:#2d3748;font-family:'Aptos',sans-serif;">
            <div style="font-weight:600;color:#4a5568;margin-bottom:2px;">${toTitle}</div>
            <div>${toSub}</div>
          </div>
        </div>
        <div style="padding:8px 0;display:grid;grid-template-columns:140px 1fr;align-items:flex-start;">
          <div style="font-size:12px;font-weight:700;color:#4a5568;letter-spacing:0.5px;text-transform:uppercase;padding-top:2px;font-family:'Aptos',sans-serif;">TRANSFER AMOUNT</div>
          <div style="font-size:12px;color:#2d3748;font-family:'Aptos',sans-serif;">${amount}</div>
        </div>
      `;

    const printHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${transferComplete ? "Success" : "Review & Authorize Transfer"}</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { background: #ffffff; font-family: 'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; padding: 20px; }
            @page { margin: 0; size: A4; }
            @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
            .card { background: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; max-width: 920px; margin: 0 auto; padding: 20px; }
            .topbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
            .timestamp { font-size: 12px; color: #718096; white-space: nowrap; }
            .doc-title { font-size: 22px; font-weight: 700; color: #1a365d; text-align: center; margin-bottom: 6px; }
            .subtitle { color: #718096; font-size: 13.5px; text-align: center; margin-bottom: 16px; }
            .content { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px; }
            .panel { display: flex; flex-direction: column; }
            .verify { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 24px 16px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
            .verify-title { color: #1a365d; font-size: 12px; font-weight: 600; margin-bottom: 20px; white-space: nowrap; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="topbar">
              <div class="timestamp">${printDate}</div>
            </div>
            <div class="doc-title">${transferComplete ? "Success" : "Review & Authorize Transfer"}</div>
            <div class="subtitle">${
              transferComplete
                ? `${amount} Transferred from ${fromTitle} to ${toTitle}`
                : "Confirm the transfer details before funds are moved."
            }</div>
            <div class="content">
              <div class="panel">${leftPanel}</div>
              <div class="verify">
                <div class="verify-title">Second Authorized Verification For Transfer</div>
                <div style="display:block;width:fit-content;margin:0 auto;">
                  <div style="display:flex;align-items:center;background-color:#0a192f;width:fit-content;font-family:sans-serif;">
                    <div style="display:flex;align-items:center;justify-content:center;background-color:#111;">
                      <img src="${window.location.origin + imgSrc}" alt="Wallet" style="height:60px;object-fit:contain;display:block;" />
                    </div>
                    <div style="display:flex;flex-direction:column;justify-content:center;align-items:center;background-color:#0c2238;padding:0 20px;">
                      ${verified
                        ? `<div style="color:#63cc27;font-size:12px;font-weight:bold;text-align:center;padding-bottom:4px;">Verification Successful</div>
                      <div style="color:#63cc27;font-size:10px;font-weight:bold;text-align:center;padding-top:4px;">Transfer Funds</div>`
                        : `<div style="color:#ffffff;font-size:10px;font-weight:600;text-align:center;line-height:1.15;"><span style="white-space:nowrap;"><span style="font-size:13px;font-weight:600;">2</span><sup style="font-size:0.55em;font-weight:400;">nd</sup> ACCESS</span><br>VERIFICATION</div>`}
                    </div>
                  </div>
                </div>
              </div>
            </div>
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
    iframe.contentDocument.write(printHTML);
    iframe.contentDocument.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => {
        iframe.remove();
      }, 1000);
    }, 500);
  };

  const handleTransfer = () => {
    if (!walletAccessVerified || transferLoading) return;
    setTransferLoading(true);
    transferTimer.current = setTimeout(() => {
      setTransferLoading(false);
      setTransferClicked(true);
      setTimeout(() => {
        navigate("/add-funds");
      }, 3000);
      try {
        const existing = (() => {
          try {
            const parsed = JSON.parse(
              localStorage.getItem("ipauseads-completed-transfers"),
            );
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return [];
          }
        })();
        const now = new Date();
        const date = `${String(now.getMonth() + 1).padStart(2, "0")}/${String(
          now.getDate(),
        ).padStart(2, "0")}/${now.getFullYear()}`;
        const time = now.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        });
        const rawAmount = snap.amountText || saved.amountValue || "$200,000";
        const amount = formatDisplayAmount(rawAmount);
        const ref = `TRF-${Math.floor(10000 + Math.random() * 89999)}`;
        existing.unshift({ date, time, amount, status: "Completed", ref });
        localStorage.setItem(
          "ipauseads-completed-transfers",
          JSON.stringify(existing),
        );
        try {
          sessionStorage.setItem("ipauseads-transfer-locked", "true");
        } catch {
          // ignore storage errors
        }
      } catch {
        // ignore storage errors
      }
    }, 1800);
  };

  return (
    <div>
      <TransparencyHeader />

      <div className="review-container">
        <div className="review-card">
          {/* Header Section */}
          <div className="review-header">
            <button
              className="review-back-btn"
              onClick={() => navigate("/add-funds")}
            >
              Back
            </button>
            <div className="review-header-center">
              <h2
                className="review-title"
                style={walletAccessVerified && transferClicked ? { color: "#63cc27" } : undefined}
              >
                {walletAccessVerified && transferClicked
                  ? "Success"
                  : "Review & Authorize Transfer"}
              </h2>
              <p className="review-subtitle">
                {walletAccessVerified && transferClicked
                  ? `${saved.amountValue || "—"} Transferred from ${
                      saved.fromAccount || "—"
                    } to ${saved.toAccount || "—"}`
                  : "Confirm the transfer details before funds are moved."}
              </p>
            </div>
            <div className="review-header-right">
              <button
                className={`review-print-btn${walletAccessVerified ? "" : " disabled"}`}
                onClick={handlePrint}
                title={walletAccessVerified ? "Print" : "Verify first to print"}
              >
                <Printer size={20} />
              </button>
              {showPrintMsg && !walletAccessVerified && (
                <p className="review-print-msg">
                  Please complete Access Verification before printing.
                </p>
              )}
            </div>
          </div>

          {/* Content Layout */}
          <div className="review-content">
            {/* Left Details Panel */}
            <div className="details-panel">
              {capturedImage ? (
                <img
                  src={capturedImage}
                  alt="Add Funds Snapshot"
                  className="review-snapshot-img"
                />
              ) : (
                <>
                  <div className="detail-row">
                    <div className="detail-label">FROM</div>
                    <div className="detail-value">
                      <span className="account-title">{detailFromTitle}</span>
                      <span className="account-sub">{detailFromSub}</span>
                    </div>
                  </div>

                  <div className="detail-row">
                    <div className="detail-label">TO</div>
                    <div className="detail-value">
                      <span className="account-title">{detailToTitle}</span>
                      <span className="account-sub">{detailToSub}</span>
                    </div>
                  </div>

                  <div className="detail-row">
                    <div className="detail-label">TRANSFER AMOUNT</div>
                    <div className="detail-value amount">{detailAmount}</div>
                  </div>
                </>
              )}
            </div>

            {/* Right Verification Card */}
            <div className="verification-card">
              <h3 className="verification-title">
                Second Authorized Verification For Transfer
              </h3>

              {walletAccessVerified ? (
                <AccessVerificationButton verified />
              ) : !showForm ? (
                <AccessVerificationButton verified={false} onClick={openForm} />
              ) : otpStep === "phone" ? (
                <div className="review-otp-form">
                  <label className="otp-label">Phone Number</label>
                  <PhoneInput
                    international
                    countryCallingCodeEditable={false}
                    defaultCountry="US"
                    value={otpPhone}
                    onChange={setOtpPhone}
                    disabled={otpLoading}
                  />
                  <p className="otp-hint">
                    Select your country and enter your phone number
                  </p>
                  {otpError && <div className="otp-error">{otpError}</div>}
                  <button
                    className="otp-submit-btn"
                    onClick={handleSendOtp}
                    disabled={otpLoading}
                  >
                    {otpLoading ? "Sending..." : "Send Verification Code"}
                  </button>
                </div>
              ) : (
                <div className="review-otp-form">
                  <p className="otp-modal-desc">
                    A 6-digit code was sent to <strong>{otpPhone}</strong>.
                    Enter it below.
                  </p>
                  <label className="otp-label">Verification Code</label>
                  <div className="otp-box-group">
                    {otpDigits.map((digit, i) => (
                      <input
                        key={i}
                        ref={(el) => (otpRefs.current[i] = el)}
                        className="otp-box"
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpDigitChange(i, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(i, e)}
                        onPaste={(e) => handleOtpPaste(i, e)}
                        disabled={otpLoading}
                        autoFocus={i === 0}
                      />
                    ))}
                  </div>
                  <div className="otp-error">Please enter the 6-digit verification code.</div>
                  {otpError && <div className="otp-error">{otpError}</div>}
                  <button
                    className="otp-submit-btn"
                    onClick={handleVerifyCode}
                    disabled={otpLoading}
                  >
                    {otpLoading ? "Verifying..." : "Verify Code"}
                  </button>
                  <button
                    className="otp-resend-btn"
                    onClick={() => {
                      setOtpStep("phone");
                      setOtpDigits(["", "", "", "", "", ""]);
                      setOtpError("");
                    }}
                  >
                    ← Change number / Resend
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="action-buttons">
            <button className="btn btn-cancel">CANCEL</button>
              <button
                className={`btn btn-transfer${walletAccessVerified ? " verified" : ""}${transferLoading ? " loading" : ""}`}
                onClick={handleTransfer}
                disabled={!walletAccessVerified || transferLoading}
              >
                {transferLoading ? (
                  <>
                    <span className="transfer-spinner" aria-hidden="true" />
                    <span style={{ marginLeft: 8 }}>Processing…</span>
                  </>
                ) : (
                  "TRANSFER"
                )}
              </button>
          </div>
        </div>
      </div>
    </div>
  );
}