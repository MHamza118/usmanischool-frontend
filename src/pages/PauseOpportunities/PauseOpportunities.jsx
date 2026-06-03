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
  const { setActiveTab } = useContext(QueueContext);
  const [timePeriod, setTimePeriod] = useState('7days');
  const [data, setData] = useState({
    totalOpportunities: 0,
    averageDuration: 0,
    totalConversions: 0,
    conversionRate: 0,
    publishers: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setActiveTab('pause');
    return () => setActiveTab(null);
  }, [setActiveTab]);

  useEffect(() => {
    fetchPauseOpportunities();
  }, [timePeriod]);

  const fetchPauseOpportunities = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/pause/moments?limit=1000');
      
      if (response.data.moments) {
        const moments = response.data.moments;
        const totalOpportunities = moments.length;
        const totalConversions = moments.filter(m => m.converted).length;
        const conversionRate = totalOpportunities > 0 ? ((totalConversions / totalOpportunities) * 100).toFixed(2) : 0;
        
        const publisherMap = {};
        moments.forEach(moment => {
          const pub = moment.publisher || 'Unknown';
          if (!publisherMap[pub]) {
            publisherMap[pub] = {
              name: pub,
              opportunities: 0,
              duration: 0,
              conversions: 0,
              ctr: 0,
            };
          }
          publisherMap[pub].opportunities += 1;
          publisherMap[pub].duration += moment.duration || 0;
          if (moment.converted) publisherMap[pub].conversions += 1;
        });

        const publishers = Object.values(publisherMap).map(pub => ({
          ...pub,
          ctr: pub.opportunities > 0 ? ((pub.conversions / pub.opportunities) * 100).toFixed(2) : 0,
        }));

        setData({
          totalOpportunities,
          averageDuration: moments.length > 0 ? (moments.reduce((sum, m) => sum + (m.duration || 0), 0) / moments.length).toFixed(2) : 0,
          totalConversions,
          conversionRate,
          publishers,
        });
      }
    } catch (error) {
      console.error('Error fetching pause opportunities:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading pause opportunities...</div>;
  }

  return (
    <div className="pause-opportunities-page">
      {/* Time Period Selection */}
      <div className="po-time-period">
        <label className="po-radio-label">
          <input
            type="radio"
            name="timePeriod"
            value="7days"
            checked={timePeriod === '7days'}
            onChange={(e) => setTimePeriod(e.target.value)}
          />
          <span>Past 7 Days</span>
        </label>
        <label className="po-radio-label">
          <input
            type="radio"
            name="timePeriod"
            value="30days"
            checked={timePeriod === '30days'}
            onChange={(e) => setTimePeriod(e.target.value)}
          />
          <span>Past 30 Days</span>
        </label>
      </div>

      {/* Stats Section */}
      <div className="po-stats-bar">
        <div className="po-stats-labels-container">
          <div className="po-stats-item">
            <div className="po-stats-label">Total Opportunities</div>
          </div>
          <div className="po-stats-item">
            <div className="po-stats-label">Average Duration</div>
          </div>
          <div className="po-stats-item">
            <div className="po-stats-label">Total Conversions</div>
          </div>
          <div className="po-stats-item">
            <div className="po-stats-label">Average Conversion Rate</div>
          </div>
        </div>
        <div className="po-stats-divider"></div>
        <div className="po-stats-values-container">
          <div className="po-stats-item">
            <div className="po-stats-value">(----)</div>
          </div>
          <div className="po-stats-item">
            <div className="po-stats-value">(----)</div>
          </div>
          <div className="po-stats-item">
            <div className="po-stats-value">(----)</div>
          </div>
          <div className="po-stats-item">
            <div className="po-stats-value">(----)</div>
          </div>
        </div>
      </div>

      {/* Publishers Table */}
      <div className="po-table-container">
        <table className="po-table">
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
            {data.publishers.length > 0 ? (
              data.publishers.map((pub, idx) => (
                <tr key={idx}>
                  <td className="po-publisher-cell">
                    <PublisherIcon name={pub.name} />
                    {pub.name}
                  </td>
                  <td>(—)</td>
                  <td>(—)</td>
                  <td>(—)</td>
                  <td>(—)</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="po-no-data">No pause opportunities data available</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
