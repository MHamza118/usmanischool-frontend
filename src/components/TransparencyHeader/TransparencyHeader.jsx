import React, { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import "./TransparencyHeader.css";
import { QueueContext } from "../../context/QueueContext";
import api from "../../services/api";
import SecuredAccessBlock from "../Wallet/SecuredAccessBlock";

const ADFUNDS_ACCESS_STORAGE_KEY = "ipauseads-addfunds-access-verified";
const REVIEW_TRANSFER_STORAGE_KEY = "ipauseads-review-transfer-verified";
const ADFUNDS_STORAGE_KEY = "ipauseads-addfunds-selection";
const CPVC_STORAGE_KEY = "ipauseads-wallet-cpcv";

const loadAdFundsSelection = () => {
  try {
    return JSON.parse(sessionStorage.getItem(ADFUNDS_STORAGE_KEY)) || {};
  } catch {
    return {};
  }
};

export default function TransparencyHeader({ showDivider = true }) {
  const { selectedDate } = useContext(QueueContext);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [tubiStats, setTubiStats] = useState({ verified: 0, prevDayVerified: 0 });
  // Mirrors the add-funds selection in sessionStorage so the header updates
  // live when the user picks a value on the same page (no navigation needed).
  const [storedSelection, setStoredSelection] = useState("");
  const [storedCpcvRaw, setStoredCpcvRaw] = useState("");

  useEffect(() => {
    const read = () => {
      let v = "";
      try {
        v = sessionStorage.getItem(ADFUNDS_STORAGE_KEY) || "";
      } catch {
        // ignore
      }
      setStoredSelection(v);
      let v2 = "";
      try {
        v2 = sessionStorage.getItem(CPVC_STORAGE_KEY) || "";
      } catch {
        // ignore
      }
      setStoredCpcvRaw(v2);
    };
    read();
    const id = setInterval(read, 500);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const fetchTubiStats = async () => {
      try {
        const res = await api.get(
          "/analytics/scans?limit=1000&sortBy=timestamp&sortOrder=desc",
        );
        const rawScans = res.data?.scans || [];
        const filterDate = selectedDate || new Date();

        const countVerifiedForDate = (date) => {
          const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
          const dayRaw = rawScans.filter((s) => {
            if (!s.timestamp) return false;
            const d = new Date(s.timestamp);
            return (
              `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}` === key
            );
          });

          const minuteGroupMap = new Map();
          dayRaw.forEach((s, idx) => {
            const user = s.hashedIp || s.ip || "unknown";
            const qr = s.qrId || "Unknown";
            const groupKey = `${user}|${qr}`;
            if (!minuteGroupMap.has(groupKey)) minuteGroupMap.set(groupKey, []);
            minuteGroupMap.get(groupKey).push(idx);
          });
          const minuteDupIdx = new Set();
          minuteGroupMap.forEach((idxs) => {
            if (idxs.length <= 1) return;
            idxs.sort(
              (a, b) =>
                new Date(dayRaw[a].timestamp) - new Date(dayRaw[b].timestamp),
            );
            let anchorTime = new Date(dayRaw[idxs[0]].timestamp).getTime();
            for (let i = 1; i < idxs.length; i++) {
              const t = new Date(dayRaw[idxs[i]].timestamp).getTime();
              if (!Number.isFinite(t)) continue;
              if (t - anchorTime < 60000) {
                minuteDupIdx.add(idxs[i]);
              } else {
                anchorTime = t;
              }
            }
          });

          let verified = 0;
          dayRaw.forEach((s, idx) => {
            const pub = (s.publisher || "Unknown").split("/")[0].trim().toLowerCase();
            if (pub !== "tubi") return;
            const dup = minuteDupIdx.has(idx) || !!s.duplicate;
            if (dup) return;
            verified += 1;
          });
          return verified;
        };

        const todayVerified = countVerifiedForDate(filterDate);
        const prevDate = new Date(filterDate);
        prevDate.setDate(prevDate.getDate() - 2);
        const prevDayVerified = countVerifiedForDate(prevDate);
        if (!cancelled) {
          setTubiStats({ verified: todayVerified, prevDayVerified });
        }
      } catch (error) {
        console.error("Error fetching header Tubi stats:", error);
      }
    };
    fetchTubiStats();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  const headingScale = Math.max(
    0.5,
    Math.min(1, (windowWidth - 800) / 400),
  );

  const isVerified = (() => {
    try {
      return (
        sessionStorage.getItem(ADFUNDS_ACCESS_STORAGE_KEY) === "true" ||
        sessionStorage.getItem(REVIEW_TRANSFER_STORAGE_KEY) === "true"
      );
    } catch {
      return false;
    }
  })();

  const navigate = useNavigate();
  const [headerVerified, setHeaderVerified] = useState(
    (() => {
      try {
        return sessionStorage.getItem(ADFUNDS_ACCESS_STORAGE_KEY) === "true";
      } catch {
        return false;
      }
    })()
  );

  const handleHeaderAccessVerified = () => {
    setHeaderVerified(true);
    try {
      sessionStorage.setItem(ADFUNDS_ACCESS_STORAGE_KEY, "true");
    } catch {
      // ignore storage errors
    }
  };

  const addFundsSelection = loadAdFundsSelection();
  const beginningBalance =
    isVerified && addFundsSelection.amountValue
      ? addFundsSelection.amountValue
      : "";
  const headerCpcv = (() => {
    let raw;
    try {
      raw = JSON.parse(storedCpcvRaw || "")?.Tubi;
    } catch {
      raw = undefined;
    }
    if (raw === undefined || raw === null || String(raw).trim() === "") return 5;
    const n = Number(raw);
    return Number.isNaN(n) ? 5 : Math.max(0.05, Math.min(10, n));
  })();
  const todayActivity =
    isVerified && tubiStats.verified > 0
      ? `$${Math.round(tubiStats.verified * headerCpcv).toLocaleString("en-US")}`
      : "";
  // CLEARED FOR PAYMENT uses the 48h-old day, so it must NOT depend on
  // today's editable Conversion Rate — it uses the fixed base rate.
  const CLEARED_BASE_RATE = 5;
  const clearedForPayment =
    isVerified && tubiStats.prevDayVerified > 0
      ? `$${Math.round(tubiStats.prevDayVerified * CLEARED_BASE_RATE).toLocaleString("en-US")}`
      : "";
  const parseMoney = (s) => {
    if (!s) return 0;
    const n = parseFloat(String(s).replace(/[^0-9.]/g, ""));
    return Number.isFinite(n) ? n : 0;
  };
  const endBalance =
    isVerified && beginningBalance && todayActivity
      ? `$${Math.round(parseMoney(beginningBalance) - parseMoney(todayActivity)).toLocaleString("en-US")}`
      : "";

  const CARDS = [
    {
      titleLine1: "BEGINNING",
      titleLine2: "BALANCE",
      value: beginningBalance,
      image: "/balance.png",
    },
    {
      titleLine1: "TODAY 'S",
      titleLine2: "ACTIVITY",
      value: todayActivity,
      image: "/todayactivity.png",
    },
    {
      titleLine1: "END",
      titleLine2: "BALANCE",
      value: endBalance,
      image: "/endbalance.png",
    },
  ];

  return (
    <>
      <div
        className="afd-transparency-section"
        style={{ "--afd-hs": headingScale }}
      >
        <div className="afd-transparency-outer">
          <img
            src="/starbucks.png"
            alt="Starbucks"
            className="afd-brand-img"
          />
          <div className="afd-transparency-inner">
            {CARDS.map((card, index) => (
              <div key={index} className="afd-card">
                <div className="afd-card-heading-row">
                  <div className="afd-card-heading">
                    <div className="afd-card-title">{card.titleLine1}</div>
                    <div className="afd-card-title">{card.titleLine2}</div>
                  </div>
                </div>
                <div className="afd-card-body">
                  <div className="afd-card-img-wrap">
                    <img
                      src={card.image}
                      alt={card.titleLine2}
                      className="afd-card-img"
                    />
                  </div>
                  <div className="afd-card-value">{card.value}</div>
                </div>
              </div>
            ))}
          </div>
          <SecuredAccessBlock
            walletAccessVerified={headerVerified}
            onAccessCodeVerified={handleHeaderAccessVerified}
            onManageFunds={() => navigate("/add-funds")}
            headingScale={headingScale}
          />
        </div>
      </div>
      {showDivider && <div className="yellow-divider"></div>}
    </>
  );
}
