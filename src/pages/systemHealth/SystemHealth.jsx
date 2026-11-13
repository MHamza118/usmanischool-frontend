import React, { useState, useEffect, useContext, useRef } from "react";
import { QueueContext } from "../../context/QueueContext";
import api from "../../services/api";
import {
  buildOperationsFromHealthApi,
  isVerified,
  operations as emptyOperations,
  SYSTEM_HEALTH_OPERATIONS,
} from "./systemHealthData";
import { ShieldIcon } from "./Icons";
import "./SystemHealth.css";

export { SYSTEM_HEALTH_OPERATIONS };

const ROW_HOLD_MS = 320;
const EMPTY_HOLD_MS = 650; // row visible with empty cells before count-up
const COUNT_MS = 900;

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

const zeroed = (ops) =>
  (ops || []).map((op) => ({
    ...op,
    searched: 0,
    issues: 0,
    resolved: 0,
  }));

/** Row cells show empty brackets until count-up starts. */
const emptied = (op) => ({
  ...op,
  searched: null,
  issues: null,
  resolved: null,
});

/**
 * 1) Reveal row N with EMPTY searched/detected/resolved
 * 2) Count those cells 0 → target
 * 3) Only then reveal row N+1 (also empty first)
 */
function useRowCountUp(targets) {
  const [display, setDisplay] = useState(() => zeroed(emptyOperations).map(emptied));
  const [rowDone, setRowDone] = useState(() => emptyOperations.map(() => false));
  const [counting, setCounting] = useState(() => emptyOperations.map(() => false));
  // How many rows are on screen (1 = only Timestamps visible)
  const [visibleCount, setVisibleCount] = useState(0);
  const rafRef = useRef(0);
  const holdTimers = useRef([]);

  useEffect(() => {
    // null = still loading; keep prior zeros, do not restart animation yet
    if (!targets) return undefined;

    const list = targets;
    cancelAnimationFrame(rafRef.current);
    holdTimers.current.forEach((id) => window.clearTimeout(id));
    holdTimers.current = [];

    setDisplay(zeroed(list).map(emptied));
    setRowDone(list.map(() => false));
    setCounting(list.map(() => false));
    setVisibleCount(0);

    if (!list.length) return undefined;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (reduced) {
      setDisplay(list.map((op) => ({ ...op })));
      setRowDone(list.map(() => true));
      setCounting(list.map(() => false));
      setVisibleCount(list.length);
      return undefined;
    }

    let cancelled = false;

    const animateRow = (index) => {
      if (cancelled) return;
      if (index >= list.length) return;

      // Reveal this row with EMPTY data cells (no numbers yet)
      setVisibleCount(index + 1);
      setCounting((prev) => {
        const next = prev.slice();
        next[index] = false;
        return next;
      });
      setDisplay(() =>
        list.map((op, i) => {
          if (i < index) return { ...list[i] };
          if (i === index) return emptied(list[i]);
          return emptied(op);
        }),
      );

      const target = list[index];

      const startCount = () => {
        if (cancelled) return;
        setCounting((prev) => {
          const next = prev.slice();
          next[index] = true;
          return next;
        });
        // Switch empty → 0, then count up
        setDisplay((prev) => {
          const next = prev.slice();
          next[index] = {
            ...target,
            searched: 0,
            issues: 0,
            resolved: 0,
          };
          for (let i = 0; i < index; i += 1) next[i] = { ...list[i] };
          return next;
        });

        const start = performance.now();
        const tick = (now) => {
          if (cancelled) return;
          const t = Math.min(1, (now - start) / COUNT_MS);
          const e = easeOutCubic(t);
          setDisplay((prev) => {
            const next = prev.slice();
            next[index] = {
              ...target,
              searched: Math.round((target.searched || 0) * e),
              issues: Math.round((target.issues || 0) * e),
              resolved: Math.round((target.resolved || 0) * e),
            };
            for (let i = 0; i < index; i += 1) next[i] = { ...list[i] };
            return next;
          });

          if (t < 1) {
            rafRef.current = requestAnimationFrame(tick);
            return;
          }

          setDisplay((prev) => {
            const next = prev.slice();
            next[index] = { ...target };
            for (let i = 0; i < index; i += 1) next[i] = { ...list[i] };
            return next;
          });
          setRowDone((prev) => {
            const next = prev.slice();
            next[index] = true;
            return next;
          });
          setCounting((prev) => {
            const next = prev.slice();
            next[index] = false;
            return next;
          });

          // Next row only after this row's count-up is fully done
          if (index + 1 < list.length) {
            const hold = window.setTimeout(
              () => animateRow(index + 1),
              ROW_HOLD_MS,
            );
            holdTimers.current.push(hold);
          }
        };

        rafRef.current = requestAnimationFrame(tick);
      };

      // Keep empty brackets visible, then start count-up
      const emptyHold = window.setTimeout(startCount, EMPTY_HOLD_MS);
      holdTimers.current.push(emptyHold);
    };

    const kickoff = window.setTimeout(() => animateRow(0), 120);
    holdTimers.current.push(kickoff);

    return () => {
      cancelled = true;
      holdTimers.current.forEach((id) => window.clearTimeout(id));
      holdTimers.current = [];
      cancelAnimationFrame(rafRef.current);
    };
  }, [targets]);

  return { display, rowDone, counting, visibleCount };
}

const dayBounds = (day) => {
  const d =
    day instanceof Date && !Number.isNaN(day.getTime()) ? day : new Date();
  const from = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
  const to = new Date(
    d.getFullYear(),
    d.getMonth(),
    d.getDate(),
    23,
    59,
    59,
    999,
  );
  return { from, to };
};

export default function SystemHealth() {
  const { setActiveTab, selectedDate } = useContext(QueueContext);
  const [openId, setOpenId] = useState(null);
  const [targets, setTargets] = useState(emptyOperations);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const selectedDateKey = (() => {
    const d =
      selectedDate instanceof Date && !Number.isNaN(selectedDate.getTime())
        ? selectedDate
        : new Date();
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  })();

  useEffect(() => {
    setActiveTab("systemhealth");
    return () => setActiveTab(null);
  }, [setActiveTab]);

  useEffect(() => {
    let cancelled = false;
    const { from, to } = dayBounds(selectedDate);

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        // Per-row metrics match each operation's description (clock drift,
        // link routing tests, bots/dups, attention ASV, wallet match).
        const response = await api.get("/analytics/system-health", {
          params: {
            from: from.toISOString(),
            to: to.toISOString(),
          },
          timeout: 45000,
        });
        if (cancelled) return;
        setTargets(
          buildOperationsFromHealthApi(response.data?.operations || []),
        );
      } catch (e) {
        if (cancelled) return;
        console.error("[SystemHealth] failed to load metrics", e);
        setError("Could not load system health metrics.");
        setTargets(emptyOperations);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [selectedDateKey, selectedDate]);

  // Start the count-up only after live metrics arrive (avoids animating zeros twice).
  const { display, rowDone, counting, visibleCount } = useRowCountUp(
    loading ? null : targets,
  );

  const toggle = (id) => setOpenId(openId === id ? null : id);

  const rows = display.length ? display : zeroed(targets).map(emptied);
  // Only mount rows that have been revealed (row 2+ appear after prior finishes)
  const visibleRows = rows.slice(0, Math.max(0, visibleCount));

  const renderNum = (value, toneClass) => {
    if (value == null) {
      return <div className="sh-num sh-num-empty">[       ]</div>;
    }
    return (
      <div className="sh-num">
        [{" "}
        <span className={toneClass || undefined}>{value}</span> ]
      </div>
    );
  };

  return (
    <div className="system-health-container">
      <video className="sha-bg-video" autoPlay loop muted playsInline>
        <source src="/background.mp4" type="video/mp4" />
      </video>
      <div className="sha-bg-overlay" />

      <div className="sha-content">
        <section className="sh-panel" aria-label="System operations">
          <div className="sh-head-wrap">
            <div className="sh-grid sh-head">
              <div className="sh-title">SYSTEMS OPERATION</div>
              <div className="sh-label">SEARCHED</div>
              <div className="sh-label">DETECTED</div>
              <div className="sh-label">RESOLVED</div>
              <div className="sh-label sh-label-status">STATUS</div>
            </div>
            <div className="sh-head-rule" aria-hidden="true" />
          </div>

          {error && <div className="sh-error">{error}</div>}

          <div className="sh-list">
            {visibleRows.map((op, index) => {
              const target = targets[index] || op;
              // Attention / Wallet stay Pending Verification (screenshot 1)
              const isPendingRow =
                op.id === "attention" || op.id === "wallet";
              const ok = !isPendingRow && isVerified(target);
              const isOpen = openId === op.id;
              const finished = !!rowDone[index];
              const isCounting = !!counting[index];
              const statusLabel = isPendingRow ? (
                <>
                  Pending
                  <br />
                  Verification
                </>
              ) : ok ? (
                "Verified"
              ) : (
                "Review"
              );

              return (
                <div
                  key={op.id}
                  className={`sh-item sh-item-enter ${isOpen ? "is-open" : ""} ${
                    finished ? "is-counted" : isCounting ? "is-counting" : "is-empty"
                  }`}
                >
                  <button
                    type="button"
                    className="sh-grid sh-row"
                    onClick={() => toggle(op.id)}
                    aria-expanded={isOpen}
                    aria-label={`${op.name} details`}
                  >
                    <div>
                      <div className="sh-name">{op.name}</div>
                    </div>

                    {renderNum(op.searched)}
                    {renderNum(op.issues)}
                    {renderNum(op.resolved)}

                    <div
                      className={`sh-status ${isPendingRow ? "pending" : ok ? "" : "warn"} ${
                        finished ? "is-visible" : "is-anim-pending"
                      }`}
                    >
                      <ShieldIcon ok={ok} pending={isPendingRow} />
                      <span>{statusLabel}</span>
                    </div>
                  </button>

                  <div
                    className={`sh-summary-wrap${isOpen ? " is-open" : ""}`}
                    aria-hidden={!isOpen}
                  >
                    <div className="sh-summary">
                      <span>{op.summary}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
