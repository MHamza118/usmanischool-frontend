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
  VerifiedConversionsCounter,
} from "./ConversionsNavControls";

/**
 * Verified QR Conversions toolbar — coded NavigationBar buttons.
 * Three zones: left (menu/date), center (pagination under LIVE UPDATES), right (report/icons).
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
  const face = {
    fontFamily: "'Saira Semi Condensed', 'Segoe UI', sans-serif",
    fontSize,
    fontWeight: 700,
    lineHeight: 1,
  };

  return (
    <div className="ipl-nav cnv-toolbar" style={face}>
      {/* LEFT — menu + search + date */}
      <div className="cnv-zone cnv-zone-left">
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

      {/* CENTER — under LIVE UPDATES */}
      <div className="cnv-zone cnv-zone-center">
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

      {/* RIGHT — report + utility icons */}
      <div className="cnv-zone cnv-zone-right">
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

        <div className="cnv-utility-icons">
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
  );
}
