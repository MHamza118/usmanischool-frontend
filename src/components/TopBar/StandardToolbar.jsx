import React from "react";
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
} from "./ConversionsNavControls";

/**
 * Standard (non-conversions) breadcrumb — coded NavigationBar buttons, not PNGs.
 * Left: menu / search / date · Center: page title · Right: back / report / icons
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
  const face = {
    fontFamily: "'Saira Semi Condensed', 'Segoe UI', sans-serif",
    fontSize,
    fontWeight: 700,
    lineHeight: 1,
  };

  return (
    <div className="ipl-nav std-toolbar" style={face}>
      <div className="std-zone std-zone-left">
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

      <div className="std-zone std-zone-center">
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

      <div className="std-zone std-zone-right">
        {showBackAndReport && (
          <>
            <ArrowButton
              direction="left"
              label="Back"
              width={96}
              fontSize={fontSize}
              onClick={onBack}
            />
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
          </>
        )}

        <div className="std-utility-icons">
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
  );
}
