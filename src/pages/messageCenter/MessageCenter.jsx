import React, { useState } from 'react';
import { CheckCircle } from 'lucide-react';
import './MessageCenter.css';

export default function MessageCenter() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const firstName = (user?.fullName || "User").split(" ")[0];
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today);
  const [calendarOpen, setCalendarOpen] = useState(false);

  const formatDate = (d) => {
    const mm = d.getMonth() + 1;
    const dd = d.getDate();
    const yyyy = d.getFullYear();
    return `${mm}/${dd}/${yyyy}`;
  };

  const currentDate = formatDate(selectedDate);

  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear, setViewYear] = useState(today.getFullYear());

  const calendarDays = (() => {
    const first = new Date(viewYear, viewMonth, 1);
    const startDay = first.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const days = [];
    for (let i = 0; i < startDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  })();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(viewYear - 1);
    } else setViewMonth(viewMonth - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(viewYear + 1);
    } else setViewMonth(viewMonth + 1);
  };

  const pickDate = (day) => {
    const d = new Date(viewYear, viewMonth, day);
    if (setSelectedDate) {
      setSelectedDate(d);
    }
    setCalendarOpen(false);
  };

  const isSameDay = (day) =>
    day &&
    viewYear === (selectedDate || today).getFullYear() &&
    viewMonth === (selectedDate || today).getMonth() &&
    day === (selectedDate || today).getDate();

  const isToday = (day) => {
    const t = new Date();
    return (
      day &&
      viewYear === t.getFullYear() &&
      viewMonth === t.getMonth() &&
      day === t.getDate()
    );
  };

  const verificationItems = [
    "Timestamps Verified",
    "QR Code Routing Verified",
    "Pause Opportunities Verified",
    "Conversions Verified",
    "Attention Metrics Verified",
    "Wallet Reconciliation Verified",
  ];

  return (
    <div className="message-center-container">
      <div className="message-center-wrapper">

        {/* Welcome Header */}
        <header className="message-center-header">
          <h1>Welcome Back, {firstName}</h1>
          <p>
            While you were away, <span className="bold-text">7</span> daily system verifications were completed successfully.
          </p>
        </header>

        {/* Content Section Layout */}
        <div className="message-center-content">

          {/* Left Column: Status Info & Checklist */}
          <div className="status-section">
            <div className="latest-verif">Latest verification: {currentDate}</div>
            <div className="status-txt">Status: All Systems Operational</div>

            <ul className="checklist-items">
              {verificationItems.map((item, index) => (
                <li key={index} className="checklist-item">
                  <CheckCircle size={20} style={{ color: "#1e293b" }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Column: Messages Sidebar Box */}
          <div className="messages-box">

            <div className="messages-header">
              <div className="messages-title">Messages</div>

              <div className="badge-container">
                <button
                  className="calendar-btn"
                  onClick={() => setCalendarOpen(!calendarOpen)}
                >
                  <img
                    src="/calendar.png"
                    alt="Calendar icon"
                    className="calendar-img"
                  />
                  <span className="badge-date-box">{currentDate}</span>
                </button>
                {calendarOpen && (
                  <div className="mc-calendar-dropdown">
                    <div className="mc-calendar-header">
                      <button className="mc-calendar-nav" onClick={prevMonth}>
                        ‹
                      </button>
                      <span className="mc-calendar-month-year">
                        {monthNames[viewMonth]} {viewYear}
                      </span>
                      <button className="mc-calendar-nav" onClick={nextMonth}>
                        ›
                      </button>
                    </div>
                    <div className="mc-calendar-weekdays">
                      {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                        <div key={d} className="mc-calendar-weekday">
                          {d}
                        </div>
                      ))}
                    </div>
                    <div className="mc-calendar-grid">
                      {calendarDays.map((day, i) => (
                        <button
                          key={i}
                          className={`mc-calendar-day${isSameDay(day) ? " selected" : ""}${isToday(day) ? " today" : ""}`}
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

            {/* Messages Body */}
            <div className="messages-body">
              <div>
                <div className="message-group-title">Personal:</div>
                <div className="message-group-desc">No new personal messages</div>
              </div>

              <div>
                <div className="message-group-title">General:</div>
                <div className="message-group-desc">No new general messages</div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
