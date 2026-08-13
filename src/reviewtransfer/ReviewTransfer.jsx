import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Printer } from "lucide-react";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import api from "../services/api";
import "./ReviewTransfer.css";
import TransparencyHeader from "../components/TransparencyHeader/TransparencyHeader";

const WALLET_ACCESS_STORAGE_KEY = "ipauseads-review-transfer-verified";
const ADFUNDS_SELECTION_KEY = "ipauseads-addfunds-selection";

const FROM_OPTIONS = [
  { number: "110-37-69428", holding: "HOLDING 001" },
  { number: "110-37-78943", holding: "HOLDING 002" },
];

const TO_OPTIONS = [
  { number: "110-37-7569", holding: "STBKS HOLDING 01" },
  { number: "110-37-8273", holding: "STBKS HOLDING 02" },
];

const AccessVerificationButton = ({ verified, onClick }) => (
  <div
    onClick={onClick}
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
      <div
        style={{
          color: verified ? "#63cc27" : "#ffffff",
          fontSize: "12px",
          fontWeight: "bold",
          textAlign: "center",
          paddingBottom: "4px",
        }}
      >
        {verified ? "Verification Successful" : "Access Verification"}
      </div>
      <div
        style={{
          color: verified ? "#63cc27" : "#ffffff",
          fontSize: "10px",
          fontWeight: "bold",
          textAlign: "center",
          paddingTop: "4px",
        }}
      >
        click
      </div>
    </div>
  </div>
);

export default function ReviewTransfer() {
  const navigate = useNavigate();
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
  const otpRefs = useRef([]);

  const [selection] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(ADFUNDS_SELECTION_KEY)) || {};
    } catch {
      return {};
    }
  });

  const fromSelection = FROM_OPTIONS.find((o) => o.number === selection.fromAccount);
  const toSelection = TO_OPTIONS.find((o) => o.number === selection.toAccount);

  const detailFrom = fromSelection
    ? `${fromSelection.number} ${fromSelection.holding}`
    : "110-37-69428 HOLDING 001";

  const detailTo = toSelection
    ? `${toSelection.number} ${toSelection.holding}`
    : "110-37-7569 STBKS HOLDING 01";

  const detailAmount = (() => {
    if (!selection.amountValue) return "$300,000.00";
    const clean = selection.amountValue.replace(/^\$/, "");
    return `$${clean}${clean.includes(".") ? "" : ".00"}`;
  })();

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

  return (
    <div>
      <TransparencyHeader />

      <div className="review-container">
        <div className="review-card">
          {/* Header Section */}
          <div className="review-header">
            <button className="review-back-btn" onClick={() => navigate(-1)}>
              Back
            </button>
            <div className="review-header-center">
              <h2 className="review-title">Review & Authorize Transfer</h2>
              <p className="review-subtitle">
                Confirm the transfer details before funds are moved.
              </p>
            </div>
            <button
              className="review-print-btn"
              onClick={() => window.print()}
              title="Print"
            >
              <Printer size={20} />
            </button>
          </div>

          {/* Content Layout */}
          <div className="review-content">
            {/* Left Details Panel */}
            <div className="details-panel">
              <div className="detail-row">
                <div className="detail-label">FROM</div>
                <div className="detail-value">
                  <span className="account-title">JPMorgan Chase Corporate Account</span>
                  <span className="account-sub">{detailFrom}</span>
                </div>
              </div>

              <div className="detail-row">
                <div className="detail-label">TO</div>
                <div className="detail-value">
                  <span className="account-title">Starbucks iPause Brand Wallet</span>
                  <span className="account-sub">{detailTo}</span>
                </div>
              </div>

              <div className="detail-row">
                <div className="detail-label">TRANSFER AMOUNT</div>
                <div className="detail-value amount">{detailAmount}</div>
              </div>

              <div className="detail-row">
                <div className="detail-label">TRANSFER REASON</div>
                <div className="detail-value reason">
                  Recommended replenishment based on verified conversions activity
                </div>
              </div>
            </div>

            {/* Right Verification Card */}
            <div className="verification-card">
              <h3 className="verification-title">
                Second Authorized Verification For Transfer
              </h3>

              {otpStep === "verified" ? (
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
            <button className="btn btn-transfer">TRANSFER</button>
          </div>
        </div>
      </div>
    </div>
  );
}