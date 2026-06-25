import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { QueueContext } from '../../context/QueueContext';
import './PauseOpportunities.css';

const PublisherIcon = ({ name }) => {
  const [broken, setBroken] = useState(false);
  const normalizedName = (name || '').trim();

  const iconMap = {
    Tubi: '/tubi.jpg',
    Hulu: '/hulu.png',
    YouTube: '/youtube.png',
    'YouTube TV': '/youtube.png',
    'Prime Video': '/primeVideo.png',
    Netflix: '/netflix-logo-icon.svg',
    Peacock: '/peacock-logo.svg',
    Betflix: '/netflix-logo-icon.svg',
  };

  const src = iconMap[normalizedName];
  const fallbackChar = normalizedName ? normalizedName[0].toUpperCase() : '?';

  if (!src || broken) {
    return <div className="publisher-icon-placeholder">{fallbackChar}</div>;
  }

  return (
    <img
      src={src}
      alt={normalizedName || 'Publisher'}
      width="28"
      height="28"
      onError={() => setBroken(true)}
    />
  );
};

export default function PauseOpportunities() {
  const navigate = useNavigate();
  const { setActiveTab, setPauseReportData } = useContext(QueueContext);
  const [timePeriod, setTimePeriod] = useState('7days');
  const [data, setData] = useState({
    totalOpportunities: 0,
    averageDuration: 0,
    totalConversions: 0,
    conversionRate: 0,
    rows: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setActiveTab('pause');
    return () => setActiveTab(null);
  }, [setActiveTab]);

  useEffect(() => {
    fetchPauseOpportunities();
  }, [timePeriod]);

  // Sync data to context for modal
  useEffect(() => {
    setPauseReportData(data);
  }, [data, setPauseReportData]);

  const fetchPauseOpportunities = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/pause/moments?limit=1000');
      
      if (response.data.moments) {
        const moments = response.data.moments;
        const totalOpportunities = moments.length;
        const totalConversions = moments.filter(m => m.conversionOccurred).length;
        const conversionRate = totalOpportunities > 0 ? ((totalConversions / totalOpportunities) * 100).toFixed(2) : 0;

        // Group by publisher + program (matches image: one row per publisher+program)
        const rowsMap = {};
        moments.forEach(moment => {
          const pub = moment.publisher || 'Unknown';
          const program = moment.programTitle || 'Unknown';
          const key = `${pub}__${program}`;
          if (!rowsMap[key]) {
            rowsMap[key] = {
              publisher: pub,
              program,
              pauseEvents: 0,
              durationSum: 0,
              conversions: 0,
            };
          }
          rowsMap[key].pauseEvents += 1;
          rowsMap[key].durationSum += moment.playbackPositionMs || 0;
          if (moment.conversionOccurred) rowsMap[key].conversions += 1;
        });

        const rows = Object.values(rowsMap).map(row => {
          const avgMs = row.pauseEvents > 0 ? row.durationSum / row.pauseEvents : 0;
          const conversionRate = row.pauseEvents > 0 ? ((row.conversions / row.pauseEvents) * 100).toFixed(2) : 0;
          return {
            ...row,
            avgDurationMs: avgMs,
            conversionRate,
          };
        });

        // Aggregate total average duration across all moments
        const totalAvgDurationMs = moments.length > 0
          ? moments.reduce((sum, m) => sum + (m.playbackPositionMs || 0), 0) / moments.length
          : 0;

        setData({
          totalOpportunities,
          averageDuration: totalAvgDurationMs,
          totalConversions,
          conversionRate,
          rows,
        });
      }
    } catch (error) {
      console.error('Error fetching pause opportunities:', error);
    } finally {
      setLoading(false);
    }
  };

  // Format milliseconds into a human-readable duration (e.g. "23m 55s", "45s")
  const formatDuration = (ms) => {
    if (!ms || ms <= 0) return '0s';
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
  };

  if (loading) {
    return <div className="loading">Loading pause opportunities...</div>;
  }

  return (
    <div className="pause-opportunities-page">
      {/* Publishers Table */}
      <div className="po-table-container">
        <table className="po-table">
          <thead>
            <tr>
              <th>PUBLISHER</th>
              <th>PROGRAM</th>
              <th>PAUSE EVENTS</th>
              <th>AVG PAUSE DURATION</th>
              <th>QR CONVERSION RATE</th>
              <th>VERIFIED CONVERSIONS</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="po-publisher-cell">Tubi/Roku</td>
              <td className="po-program-cell">Program 1</td>
              <td>Total Pause Events</td>
              <td>Avg Pause Program Duration</td>
              <td>Avg QR % Conversion Rate</td>
              <td>Total Verified Conversions</td>
            </tr>
            <tr>
              <td className="po-publisher-cell">Tubi/Roku</td>
              <td className="po-program-cell">Program 1</td>
              <td>Total Pause Events</td>
              <td>Avg Pause Program Duration</td>
              <td>Avg QR % Conversion Rate</td>
              <td>Total Verified Conversions</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
