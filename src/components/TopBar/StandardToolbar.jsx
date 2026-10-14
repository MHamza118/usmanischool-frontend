import React, { useLayoutEffect, useRef } from "react";
import {
  ArrowButton,
  MenuIcon,
  SearchCalendarIcon,
  BellIcon,
  MonitorIcon,
  HelpIcon,
  NavDivider,
  FaceButton,
  IconNavButton,
  AddToReportButton,
} from "./ConversionsNavControls";

/**
 * Standard breadcrumb — 3 columns with title under LIVE UPDATES (1fr auto 1fr).
 * Whole row zoom-fits so right buttons shrink instead of overlapping the title.
 */
export default function StandardToolbar({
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
  breadcrumbText,
  isPlainBlueTitle,
  showDetailTip,
  setHoverTip,
  fontSize = 13,
  unreadNotificationCount = 0,
  showBackAndReport = true,
  showComposeAsterisk = false,
  onMenu,
  onBack,
  onAddToReport,
  onNotifications,
  onMonitor,
  onHelp,
  onCompose,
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

      const current = zoomRef.current || 1;
      const gap = 14 * current;
      const lw = left.getBoundingClientRect().width;
      const cw = center.getBoundingClientRect().width;
      const rw = right.getBoundingClientRect().width;

      // Need room for both sides + title; also keep title clear of the wider side
      const sequential = lw + cw + rw + gap * 2;
      const clearCenter = Math.max(lw, rw) * 2 + cw + gap * 2;
      const painted = Math.max(sequential, clearCenter);
      const natural = painted / current;
      const next = Math.max(0.35, Math.min(1, (have - 24) / natural));
      if (Math.abs(current - next) < 0.004) return;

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
  }, [
    breadcrumbText,
    currentDate,
    calendarOpen,
    showBackAndReport,
    showComposeAsterisk,
    unreadNotificationCount,
  ]);

  return (
    <div className="std-toolbar-scale-host" ref={hostRef}>
      <div
        className="ipl-nav std-toolbar"
        ref={rowRef}
        style={{
          fontFamily: "'Saira Semi Condensed', 'Segoe UI', sans-serif",
          fontSize,
          fontWeight: 700,
          lineHeight: 1,
          ["--std-zone-gap"]: "14px",
        }}
      >
        <div className="std-zone std-zone-left" ref={leftRef}>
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

        <div className="std-zone std-zone-center" ref={centerRef}>
          {breadcrumbText ? (
            <span
              className={`std-page-title${isPlainBlueTitle ? " std-page-title-plain" : ""}`}
              style={{
                cursor: breadcrumbText === "Attention Assurance" ? "help" : "default",
              }}
              onMouseEnter={
                breadcrumbText === "Attention Assurance"
                  ? (e) =>
                      showDetailTip?.(
                        e,
                        "Attention Assurance",
                        "Provides three metrics on attention performance in relation to QR code conversions",
                      )
                  : undefined
              }
              onMouseLeave={
                breadcrumbText === "Attention Assurance"
                  ? () => setHoverTip?.(null)
                  : undefined
              }
            >
              {breadcrumbText}
            </span>
          ) : null}
        </div>

        <div className="std-zone std-zone-right" ref={rightRef}>
          {showBackAndReport && (
            <>
              <ArrowButton
                direction="left"
                label="Back"
                width={96}
                fontSize={fontSize}
                onClick={onBack}
              />
              <AddToReportButton
                fontSize={fontSize}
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
              />
            </>
          )}

          <div className="std-utility-icons" style={{ gap: 8 }}>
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
            <IconNavButton className="breadcrumb-tip" aria-label="Help" onClick={onHelp}>
              <HelpIcon />
              <span className="breadcrumb-tooltip breadcrumb-tooltip-end">GUIDE & INSIGHTS</span>
            </IconNavButton>
          </div>

          {showComposeAsterisk && (
            <button
              type="button"
              className="breadcrumb-asterisk"
              onClick={onCompose}
              aria-label="Post a message"
            >
              <span className="breadcrumb-dot" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
