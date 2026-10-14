import React, { useLayoutEffect, useRef } from "react";
import {
  ArrowButton,
  MenuIcon,
  SearchCalendarIcon,
  ReportIcon,
  BellIcon,
  MonitorIcon,
  HelpIcon,
  NavDivider,
  FaceButton,
  IconNavButton,
  VerifiedConversionsCounter,
} from "./ConversionsNavControls";

/**
 * Verified QR Conversions toolbar — 3 columns.
 * Buttons stay at design size; the row uses CSS zoom to fit the bar.
 * That shrinks widths/text without React re-renders (no jump/tween).
 */
export default function ConversionsToolbar({
  currentDate,
  calendarOpen,
  setCalendarOpen,
  calendarRef,
  calendarDays,
  monthNames,
  viewMonth,
  viewYear,
  prevMonth,
  nextMonth,
  isSameDay,
  isToday,
  pickDate,
  shown,
  total,
  step = 10,
  fontSize = 13,
  unreadNotificationCount = 0,
  onMenu,
  onBack,
  onNext,
  onViewAll,
  onAddToReport,
  onNotifications,
  onMonitor,
  onHelp,
  showDetailTip,
  setHoverTip,
}) {
  const hostRef = useRef(null);
  const rowRef = useRef(null);
  const leftRef = useRef(null);
  const centerRef = useRef(null);
  const rightRef = useRef(null);
  const zoomRef = useRef(1);

  useLayoutEffect(() => {
    const host = hostRef.current;
    const row = rowRef.current;
    const left = leftRef.current;
    const center = centerRef.current;
    const right = rightRef.current;
    if (!host || !row || !left || !center || !right) return;

    const supportsZoom =
      typeof CSS !== "undefined" && typeof CSS.supports === "function"
        ? CSS.supports("zoom", "0.5")
        : true;

    let raf = 0;
    const applyFit = () => {
      raf = 0;
      const have = host.clientWidth;
      if (have <= 0) return;

      // Measure at current zoom (don't reset to 1 — that flashes/jumps)
      const current = zoomRef.current || 1;
      const gap = 14 * current;
      const painted =
        left.getBoundingClientRect().width +
        center.getBoundingClientRect().width +
        right.getBoundingClientRect().width +
        gap * 2;
      const natural = painted / current;
      const next = Math.max(0.4, Math.min(1, (have - 20) / natural));
      if (Math.abs(current - next) < 0.005) return;

      zoomRef.current = next;
      if (supportsZoom) {
        row.style.zoom = String(next);
        row.style.transform = "none";
      } else {
        row.style.zoom = "";
        row.style.transform = next < 1 ? `scale(${next})` : "none";
        row.style.transformOrigin = "center center";
      }
    };

    const onResize = () => {
      if (raf) return;
      raf = requestAnimationFrame(applyFit);
    };

    applyFit();
    const ro = new ResizeObserver(onResize);
    ro.observe(host);
    window.addEventListener("resize", onResize);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [shown, total, currentDate, step, unreadNotificationCount, calendarOpen]);

  return (
    <div className="cnv-toolbar-scale-host" ref={hostRef}>
      <div
        className="ipl-nav cnv-toolbar"
        ref={rowRef}
        style={{
          fontFamily: "'Saira Semi Condensed', 'Segoe UI', sans-serif",
          fontSize,
          fontWeight: 700,
          lineHeight: 1,
          ["--cnv-zone-gap"]: "14px",
        }}
      >
        <div className="cnv-zone cnv-zone-left" ref={leftRef}>
          <IconNavButton
            aria-label="Open menu"
            style={{ width: 42 }}
            onClick={onMenu}
            className="breadcrumb-tip"
          >
            <MenuIcon />
            <span className="breadcrumb-tooltip">LEDGER MENU</span>
          </IconNavButton>

          <div
            className="breadcrumb-date-wrapper"
            ref={calendarRef}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              position: "relative",
              flexShrink: 0,
            }}
          >
            <IconNavButton
              className="breadcrumb-tip breadcrumb-search-tip"
              aria-label="Search by date"
              onClick={() => setCalendarOpen(!calendarOpen)}
            >
              <SearchCalendarIcon />
              <span className="breadcrumb-tooltip">SEARCH</span>
            </IconNavButton>

            <NavDivider />

            <FaceButton
              fontSize={fontSize}
              style={{ padding: "0 18px" }}
              onClick={() => setCalendarOpen(!calendarOpen)}
            >
              {currentDate}
            </FaceButton>

            {calendarOpen && (
              <div className="calendar-dropdown">
                <div className="calendar-header">
                  <button type="button" className="calendar-nav" onClick={prevMonth}>
                    ‹
                  </button>
                  <span className="calendar-month-year">
                    {monthNames[viewMonth]} {viewYear}
                  </span>
                  <button type="button" className="calendar-nav" onClick={nextMonth}>
                    ›
                  </button>
                </div>
                <div className="calendar-weekdays">
                  {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                    <div key={d} className="calendar-weekday">
                      {d}
                    </div>
                  ))}
                </div>
                <div className="calendar-grid">
                  {calendarDays.map((day, i) => (
                    <button
                      key={i}
                      type="button"
                      className={`calendar-day${isSameDay(day) ? " selected" : ""}${isToday(day) ? " today" : ""}`}
                      disabled={!day}
                      onClick={() => day && pickDate(day)}
                    >
                      {day || ""}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="cnv-zone cnv-zone-center" ref={centerRef}>
          <ArrowButton
            direction="left"
            label="Back"
            width={96}
            fontSize={fontSize}
            onClick={onBack}
          />

          <VerifiedConversionsCounter shown={shown} total={total} fontSize={fontSize} />

          <ArrowButton
            direction="right"
            label={`Next ${step}`}
            width={112}
            fontSize={fontSize}
            onClick={onNext}
          />

          <FaceButton
            fontSize={fontSize}
            onClick={() => {
              setHoverTip?.(null);
              onViewAll?.();
            }}
            onMouseEnter={(e) =>
              showDetailTip?.(
                e,
                "View All Verified Conversions",
                "View all verified conversions beyond the past 10 for the day",
                "below",
              )
            }
            onMouseLeave={() => setHoverTip?.(null)}
            aria-label="View All Verified Conversions"
          >
            View All
          </FaceButton>
        </div>

        <div className="cnv-zone cnv-zone-right" ref={rightRef}>
          <FaceButton
            fontSize={fontSize}
            style={{
              padding: "0 16px 0 12px",
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
            }}
            onClick={(e) => {
              setHoverTip?.(null);
              onAddToReport?.(e);
            }}
            onMouseEnter={(e) =>
              showDetailTip?.(
                e,
                "ADD TO REPORT",
                "Captures this screen as a printable image for your custom report",
                "below",
              )
            }
            onMouseLeave={() => setHoverTip?.(null)}
            aria-label="Add to Report"
          >
            <ReportIcon />
            <span
              aria-hidden="true"
              style={{
                width: 2,
                height: 22,
                borderRadius: 1,
                background: "#F4F6F3",
                boxShadow: "0 1px 1px rgba(0,0,0,0.4)",
              }}
            />
            Add to Report
          </FaceButton>

          <div className="cnv-utility-icons" style={{ gap: 8 }}>
            <IconNavButton
              className="breadcrumb-bell breadcrumb-tip"
              aria-label="Notifications"
              onClick={onNotifications}
            >
              <BellIcon />
              {unreadNotificationCount > 0 && (
                <span className="breadcrumb-bell-badge">{unreadNotificationCount}</span>
              )}
              <span className="breadcrumb-tooltip">MESSAGES</span>
            </IconNavButton>
            <IconNavButton
              className="breadcrumb-tip"
              aria-label="System monitor"
              style={{ width: 42 }}
              onClick={onMonitor}
            >
              <MonitorIcon />
              <span className="breadcrumb-tooltip">SYSTEM HEALTH</span>
            </IconNavButton>
            <IconNavButton
              className="breadcrumb-tip"
              aria-label="Help"
              onClick={onHelp}
            >
              <HelpIcon />
              <span className="breadcrumb-tooltip breadcrumb-tooltip-end">
                GUIDE & INSIGHTS
              </span>
            </IconNavButton>
          </div>
        </div>
      </div>
    </div>
  );
}
