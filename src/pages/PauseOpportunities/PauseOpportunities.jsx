import React, { useEffect, useState, useContext } from 'react';
import { QueueContext } from '../../context/QueueContext';
import './PauseOpportunities.css';

// Publisher Icon Component
const PublisherIcon = ({ name }) => {
  const [broken, setBroken] = useState(false);

  const normalizedName = (name || "").trim();
  const normalizedPath = normalizedName
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[^a-z0-9]/gi, "");

  const iconMap = {
    Tubi: "/tubi.jpg",
    Hulu: "/hulu.png",
    "YouTube": "/youtube.png",
    "YouTube TV": "/youtube.png",
    "Prime Video": "/primeVideo.png",
    Netflix: "/netflix-logo-icon.svg",
    Peacock: "/peacock-logo.svg",
    Betflix: "/netflix-logo-icon.svg",
  };

  const src = iconMap[normalizedName] || iconMap[normalizedName.toLowerCase()] || `/${normalizedPath}.png`;
  const fallbackChar = normalizedName ? normalizedName[0].toUpperCase() : "?";

  if (!src || broken) {
    return <div className="publisher-icon-placeholder">{fallbackChar}</div>;
  }

  return (
    <img
      src={src}
      alt={normalizedName || "Publisher"}
      width="28"
      height="28"
      onError={() => setBroken(true)}
      style={{ borderRadius: '4px' }}
    />
  );
};

export default function PauseOpportunities() {
  const { setActiveTab, setPauseReportData } = useContext(QueueContext);
  const [pauseTimePeriod, setPauseTimePeriod] = useState('past7');

  // Demo data for pause opportunities
  const pauseDemoData = {
    past7: {
      totalOpportunities: "(—)",
      averageDuration: "(—)",
      totalConversions: "(—)",
      clickThroughRate: "(—)",
      dateFrom: "02/20/2026",
      dateTo: "02/26/2026",
      publishers: [
        {
          name: "Hulu",
          opportunities: "(—)",
          duration: "(—)",
          conversions: "(—)",
          percentage: "(—)",
        },
        {
          name: "Peacock",
          opportunities: "(—)",
          duration: "(—)",
          conversions: "(—)",
          percentage: "(—)",
        },
        {
          name: "Tubi",
          opportunities: "(—)",
          duration: "(—)",
          conversions: "(—)",
          percentage: "(—)",
        },
        {
          name: "Netflix",
          opportunities: "(—)",
          duration: "(—)",
          conversions: "(—)",
          percentage: "(—)",
        },
        {
          name: "YouTube TV",
          opportunities: "(—)",
          duration: "(—)",
          conversions: "(—)",
          percentage: "(—)",
        },
      ],
    },
    past30: {
      totalOpportunities: "(—)",
      averageDuration: "(—)",
      totalConversions: "(—)",
      clickThroughRate: "(—)",
      dateFrom: "01/28/2026",
      dateTo: "02/26/2026",
      publishers: [
        {
          name: "Hulu",
          opportunities: "(—)",
          duration: "(—)",
          conversions: "(—)",
          percentage: "(—)",
        },
        {
          name: "Peacock",
          opportunities: "(—)",
          duration: "(—)",
          conversions: "(—)",
          percentage: "(—)",
        },
        {
          name: "Tubi",
          opportunities: "(—)",
          duration: "(—)",
          conversions: "(—)",
          percentage: "(—)",
        },
        {
          name: "Netflix",
          opportunities: "(—)",
          duration: "(—)",
          conversions: "(—)",
          percentage: "(—)",
        },
        {
          name: "YouTube TV",
          opportunities: "(—)",
          duration: "(—)",
          conversions: "(—)",
          percentage: "(—)",
        },
      ],
    },
  };

  // Set active tab when component mounts
  useEffect(() => {
    setActiveTab('pause');
    return () => setActiveTab(null);
  }, [setActiveTab]);

  // Sync pause data to context for reports
  useEffect(() => {
    const currentPauseData = pauseDemoData[pauseTimePeriod];
    setPauseReportData({ ...currentPauseData, timePeriod: pauseTimePeriod });
  }, [pauseTimePeriod, setPauseReportData]);

  const currentPauseData = pauseDemoData[pauseTimePeriod];

  return (
    <div className="pause-opportunities-page">
      {/* Time Period Selector */}
      <div className="pause-opportunities-header">
        <div className="time-period-selector">
          <label className="radio-option">
            <input
              type="radio"
              name="pauseTimePeriod"
              value="past7"
              checked={pauseTimePeriod === 'past7'}
              onChange={(e) => setPauseTimePeriod(e.target.value)}
            />
            <span>Past 7 Days</span>
          </label>
          <label className="radio-option">
            <input
              type="radio"
              name="pauseTimePeriod"
              value="past30"
              checked={pauseTimePeriod === 'past30'}
              onChange={(e) => setPauseTimePeriod(e.target.value)}
            />
            <span>Past 30 Days</span>
          </label>
        </div>
      </div>

      {/* Metrics Section */}
      <div className="pause-opportunities-metrics-section">
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-label">Total Opportunities</div>
            <div className="metric-value">{currentPauseData.totalOpportunities}</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Average Duration</div>
            <div className="metric-value">{currentPauseData.averageDuration}</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Total Conversions</div>
            <div className="metric-value">{currentPauseData.totalConversions}</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Click-Through Rate</div>
            <div className="metric-value">{currentPauseData.clickThroughRate}</div>
          </div>
        </div>
      </div>

      {/* Publishers Table Section */}
      <div className="pause-opportunities-table-wrapper">
        <h3 className="table-title">Publishers</h3>
        <div className="pause-opportunities-table-section">
          <table className="publishers-table">
            <thead>
              <tr>
                <th>PUBLISHER</th>
                <th>OPPORTUNITIES</th>
                <th>DURATION</th>
                <th>CONVERSIONS</th>
                <th>CTR</th>
              </tr>
            </thead>
            <tbody>
              {currentPauseData.publishers && currentPauseData.publishers.length > 0 ? (
                currentPauseData.publishers.map((pub, idx) => (
                  <tr key={idx}>
                    <td className="publisher-cell">
                      <div className="publisher-info">
                        <PublisherIcon name={pub.name} />
                        <span>{pub.name}</span>
                      </div>
                    </td>
                    <td>{pub.opportunities || '(—)'}</td>
                    <td>{pub.duration || '(—)'}</td>
                    <td>{pub.conversions || '(—)'}</td>
                    <td>{pub.percentage || '(—)'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="no-data">No data available</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
