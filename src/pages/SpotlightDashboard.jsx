// src/pages/SpotlightDashboard.jsx
import React, { useEffect, useState, useContext } from 'react';
import api from '../services/api';
import './SpotlightDashboard.css';
import { QueueContext } from '../context/QueueContext';

export default function SpotlightDashboard() {
  const { setActiveTab, setSpotlightReportData, setOnBackCallback, setSelectedMetric: setContextSelectedMetric } = useContext(QueueContext);
  const [pauseMoments, setPauseMoments] = useState([]);
  const [a2arMetrics, setA2arMetrics] = useState(null);
  const [selectedMoment, setSelectedMoment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    publisher: '',
    contentType: '',
    converted: ''
  });
  const [publishers, setPublishers] = useState([]);
  const [timePeriod, setTimePeriod] = useState('7days');
  const [selectedMetric, setSelectedMetric] = useState(null);

  // Metric details configuration
  const metricDetails = {
    a2ar: {
      title: 'Attention-to-Action Rate (A2AR)',
      description: 'Measures the percentage of a QR opportunities a viewer converts following exposure to the QR code.',
      data: [
        { range: '2.51 - 3.50%', performance: 'Exceptional', interpretation: 'Top Tier Performance with viewer engagement' },
        { range: '1.51 - 2.50%', performance: 'Above Benchmark', interpretation: 'Strong, above norm viewer engagement' },
        { range: '0.76 - 1.50%', performance: 'At Benchmark', interpretation: 'Expected Performance of viewer engagement' },
        { range: '0.25 - 0.75%', performance: 'Below Benchmark', interpretation: 'Limited Engagement, hesitation before action' },
        { range: '0.01 - 0.24%', performance: 'Weak', interpretation: 'Needs optimization' }
      ]
    },
    arv: {
      title: 'Attention Response Velocity (ARV)',
      description: 'Measures the immediacy of viewer response speed at which attention becomes action',
      data: [
        { range: '1-2 sec', performance: 'Exceptional', interpretation: 'Immediate Reaction – very strong attention & curiosity' },
        { range: '2.1-2.5 sec', performance: 'Fast', interpretation: 'Highly Engage Viewer – strong intent' },
        { range: '4.6-6 sec', performance: 'At Benchmark', interpretation: 'Average Response Velocity , needed moment to act' },
        { range: '6.1-8 sec', performance: 'Delayed', interpretation: 'Limited Engagement -hesitation before action' },
        { range: '8.1 - 10 sec', performance: 'Slow', interpretation: 'Last Second Engagement – as interest was fading' }
      ]
    },
    aci: {
      title: 'Attention Composite Index (ACI)',
      description: 'Combines the results from both the A2AR and ARV that provides a composite assessment of the quality of the attention.',
      data: [
        { range: '5', performance: 'Exceptionalble', interpretation: 'Top Tier – composite attention assessment' },
        { range: '4', performance: 'Above Benchmark', interpretation: 'Strong – composite attention assessment' },
        { range: '3', performance: 'At Benchmark', interpretation: 'Expected – composite attention assessment' },
        { range: '2', performance: 'Below Benchmark', interpretation: 'Slightly Below – composite attention assessment' },
        { range: '1', performance: 'Low Performance', interpretation: 'Needs Optimization – to ensure quality of attention' }
      ]
    }
  };

  // Get current value based on metric type
  const getCurrentValue = () => {
    if (selectedMetric === 'a2ar') {
      return a2arMetrics?.a2ar?.percentage;
    } else if (selectedMetric === 'arv') {
      return a2arMetrics?.asv?.averageSeconds;
    } else if (selectedMetric === 'aci') {
      return a2arMetrics?.aci?.score;
    }
    return null;
  };

  // SVG Info Icon
  const InfoIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="info-icon">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="12" y1="16" x2="12" y2="12"></line>
      <line x1="12" y1="8" x2="12.01" y2="8"></line>
    </svg>
  );

  // Set activeTab to spotlight in context when this page mounts
  useEffect(() => {
    setActiveTab('spotlight');
    return () => setActiveTab(null);
  }, []);

  // Set onBackCallback when viewing metric details
  useEffect(() => {
    if (selectedMetric) {
      setOnBackCallback(() => () => setSelectedMetric(null));
      setContextSelectedMetric(selectedMetric);
    } else {
      setOnBackCallback(null);
      setContextSelectedMetric(null);
    }
  }, [selectedMetric, setOnBackCallback, setContextSelectedMetric]);

  // Sync a2arMetrics to context whenever it updates
  useEffect(() => {
    setSpotlightReportData(a2arMetrics);
  }, [a2arMetrics]);

  useEffect(() => {
    fetchSpotlightData();
    fetchPublishers();

    const refreshId = setInterval(() => {
      fetchSpotlightData();
    }, 30000); // refresh every 30 seconds

    return () => clearInterval(refreshId);
  }, []);

  const fetchSpotlightData = async () => {
    try {
      setLoading(true);

      // Build query params
      const params = new URLSearchParams();
      if (filters.publisher) params.append('publisher', filters.publisher);
      if (filters.contentType) params.append('contentType', filters.contentType);
      if (filters.converted) params.append('converted', filters.converted);

      const [momentsRes, a2arRes] = await Promise.all([
        api.get(`/api/pause/moments?${params.toString()}`),
        api.get('/api/a2ar/summary')
      ]);

      setPauseMoments(momentsRes.data.moments || []);
      setA2arMetrics(a2arRes.data);
    } catch (error) {
      console.error('Error fetching spotlight data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPublishers = async () => {
    try {
      const res = await api.get('/api/pause/publishers');
      setPublishers(res.data.publishers || []);
    } catch (error) {
      console.error('Error fetching publishers:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    fetchSpotlightData();
  };

  const generateTestData = async () => {
    try {
      const res = await api.post('/api/pause/test');
      alert(res.data.message || 'Test data generated!');
      fetchSpotlightData();
      fetchPublishers();
    } catch (error) {
      console.error('Error generating test data:', error);
      alert('Failed to generate test data');
    }
  };

  const formatPlaybackTime = (ms) => {
    if (!ms) return '--:--';
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getA2ARColor = (label) => {
    const colors = {
      'Exceptional': '#3b82f6',
      'Strong': '#60a5fa',
      'Average': '#ffa726',
      'Fair': '#ff7043',
      'Low': '#ef5350',
      'N/A': '#9e9e9e'
    };
    return colors[label] || '#9e9e9e';
  };

  if (loading) {
    return (
      <div className="spotlight-dashboard">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading Spotlight...</p>
        </div>
      </div>
    );
  }

  // Render metric detail view
  if (selectedMetric && metricDetails[selectedMetric]) {
    const metric = metricDetails[selectedMetric];
    return (
      <div className="spotlight-dashboard">
        <div className="metric-detail-view">
          <div className="metric-detail-content">
            <table className="metric-detail-table" data-metric={selectedMetric}>
              <thead>
                <tr>
                  <th>Range</th>
                  <th>Performance</th>
                  <th>Interpretation</th>
                  <th>Your Result</th>
                </tr>
              </thead>
              <tbody>
                {metric.data.map((row, idx) => {
                  let resultValue = '';
                  if (selectedMetric === 'a2ar' && idx === 0) {
                    resultValue = '5.34%';
                  } else if (selectedMetric === 'arv' && idx === 1) {
                    resultValue = '2.3 sec';
                  } else if (selectedMetric === 'aci' && idx === 1) {
                    resultValue = '4.5';
                  }
                  
                  return (
                    <tr key={idx}>
                      <td className="range-cell">{row.range}</td>
                      <td className="performance-cell">{row.performance}</td>
                      <td className="interpretation-cell">{row.interpretation}</td>
                      <td className="result-cell">{resultValue}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="metric-detail-title">
              <h1>{metric.title}</h1>
              <p>{metric.description}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render main table view
  return (
    <div className="spotlight-dashboard">
      <header className="spotlight-header-tabs">
        <div className="tabs-container">
          <label className="tab-option">
            <input
              type="radio"
              name="timePeriod"
              value="7days"
              checked={timePeriod === '7days'}
              onChange={(e) => setTimePeriod(e.target.value)}
            />
            <span className="tab-label">Past 7 Days</span>
          </label>
          <label className="tab-option">
            <input
              type="radio"
              name="timePeriod"
              value="30days"
              checked={timePeriod === '30days'}
              onChange={(e) => setTimePeriod(e.target.value)}
            />
            <span className="tab-label">Past 30 Days</span>
          </label>
          <span className="aggregation-text">Aggregated in Real Time</span>
        </div>
      </header>

      {/* Attention Spotlight Section */}
      <div className="a2ar-section">
        <table className="spotlight-table">
          <thead>
            <tr>
              <th>Metric</th>
              <th>Description of Metric</th>
              <th>Total Converted QR</th>
              <th>Performance Results</th>
              <th>View Details</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="metric-name">A2AR</td>
              <td className="metric-description">Attention to Action Rate</td>
              <td className="metric-value">
                <div className="value-with-period">
                  <div className="value-number">10</div>
                  <div className="value-period">{timePeriod === '7days' ? 'Past 7 Days' : 'Past 30 Days'}</div>
                </div>
              </td>
              <td className="metric-performance">
                <span className="performance-badge">
                  {a2arMetrics?.a2ar?.label || 'Low'}
                </span>
              </td>
              <td className="metric-details">
                <button className="spotlight-icon-btn" onClick={() => setSelectedMetric('a2ar')}>
                  <InfoIcon />
                </button>
              </td>
            </tr>
            <tr>
              <td className="metric-name">ARV</td>
              <td className="metric-description">Attention Response Velocity</td>
              <td className="metric-value">
                <div className="value-with-period">
                  <div className="value-number">10</div>
                  <div className="value-period">{timePeriod === '7days' ? 'Past 7 Days' : 'Past 30 Days'}</div>
                </div>
              </td>
              <td className="metric-performance">
                <span className="performance-badge">
                  {a2arMetrics?.asv?.label || 'N/A'}
                </span>
              </td>
              <td className="metric-details">
                <button className="spotlight-icon-btn" onClick={() => setSelectedMetric('arv')}>
                  <InfoIcon />
                </button>
              </td>
            </tr>
            <tr>
              <td className="metric-name">ACI</td>
              <td className="metric-description">Attention Composite Index</td>
              <td className="metric-value">
                <div className="value-with-period">
                  <div className="value-number">10</div>
                  <div className="value-period">{timePeriod === '7days' ? 'Past 7 Days' : 'Past 30 Days'}</div>
                </div>
              </td>
              <td className="metric-performance">
                <span className="performance-badge">
                  {a2arMetrics?.aci?.label || 'N/A'}
                </span>
              </td>
              <td className="metric-details">
                <button className="spotlight-icon-btn" onClick={() => setSelectedMetric('aci')}>
                  <InfoIcon />
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <div className="attention-spotlight-footer">
          <h3>Attention Spotlight</h3>
          <p>Provides three metrics on attention performance in relation to QR code conversions</p>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <h3>Filters</h3>
        <div className="filters-row">
          <div className="filter-group">
            <label>Publisher</label>
            <select
              value={filters.publisher}
              onChange={(e) => handleFilterChange('publisher', e.target.value)}
            >
              <option value="">All Publishers</option>
              {publishers.map((pub) => (
                <option key={pub} value={pub}>{pub}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Content Type</label>
            <select
              value={filters.contentType}
              onChange={(e) => handleFilterChange('contentType', e.target.value)}
            >
              <option value="">All Types</option>
              <option value="on-demand">On-Demand</option>
              <option value="live">Live TV</option>
              <option value="vod">VOD</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Conversion Status</label>
            <select
              value={filters.converted}
              onChange={(e) => handleFilterChange('converted', e.target.value)}
            >
              <option value="">All</option>
              <option value="true">Converted</option>
              <option value="false">Not Converted</option>
            </select>
          </div>

          <button className="btn primary" onClick={applyFilters}>
            Apply Filters
          </button>
        </div>
      </div>

      {/* Pause Moment Cards */}
      <div className="moment-cards-section">
        <h2>Pause Moments ({pauseMoments.length} total)</h2>

        <div className="moment-cards-grid">
          {pauseMoments.length === 0 ? (
            <div className="empty-state">
              <p>No pause moments recorded yet.</p>
              <p>Moments will appear here when viewers pause content.</p>
              <button className="btn primary" onClick={generateTestData}>
                Generate Test Data
              </button>
            </div>
          ) : (
            pauseMoments.map((moment) => (
              <div
                key={moment._id}
                className={`moment-card ${moment.conversionOccurred ? 'converted' : ''}`}
                onClick={() => setSelectedMoment(moment)}
              >
                <div className="moment-header">
                  <span className="publisher-badge">{moment.publisher}</span>
                  {moment.conversionOccurred && (
                    <span className="conversion-badge">✓ Converted</span>
                  )}
                </div>

                <h3 className="program-title">{moment.programTitle}</h3>

                {(moment.season || moment.episode) && (
                  <p className="episode-info">
                    S{moment.season} E{moment.episode}
                    {moment.episodeTitle && ` - ${moment.episodeTitle}`}
                  </p>
                )}

                <div className="moment-metadata">
                  <div className="metadata-item">
                    <span className="label">⏰ Paused At:</span>
                    <span className="value">
                      {new Date(moment.pauseTimestamp).toLocaleString()}
                    </span>
                  </div>

                  {moment.playbackPositionMs && (
                    <div className="metadata-item">
                      <span className="label">📍 Position:</span>
                      <span className="value">
                        {formatPlaybackTime(moment.playbackPositionMs)}
                        {moment.playbackPercentage && ` (${moment.playbackPercentage}%)`}
                      </span>
                    </div>
                  )}

                  {moment.contentType && (
                    <div className="metadata-item">
                      <span className="label">📺 Type:</span>
                      <span className="value">
                        {moment.contentType === 'live' ? 'Live TV' : 'On-Demand'}
                      </span>
                    </div>
                  )}

                  {moment.genre && (
                    <div className="metadata-item">
                      <span className="label">🎭 Genre:</span>
                      <span className="value">{moment.genre}</span>
                    </div>
                  )}

                  {moment.rating && (
                    <div className="metadata-item">
                      <span className="label">🔞 Rating:</span>
                      <span className="value">{moment.rating}</span>
                    </div>
                  )}

                  {moment.platform && (
                    <div className="metadata-item">
                      <span className="label">📱 Platform:</span>
                      <span className="value">{moment.platform}</span>
                    </div>
                  )}
                </div>

                <div className="moment-footer">
                  <span className="session-id">
                    Session: {moment.sessionId?.substring(0, 16)}...
                  </span>
                  <button className="btn-view-details">View Details →</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Moment Details Modal */}
      {selectedMoment && (
        <div className="modal-overlay" onClick={() => setSelectedMoment(null)}>
          <div className="modal-content moment-detail-modal" onClick={(e) => e.stopPropagation()}>
            <header className="modal-header">
              <div>
                <h2>{selectedMoment.programTitle}</h2>
                <p>{selectedMoment.publisher} • {selectedMoment.platform || 'Unknown Platform'}</p>
              </div>
              <button className="close-btn" onClick={() => setSelectedMoment(null)}>✕</button>
            </header>

            <div className="modal-body">
              <div className="detail-grid">
                <div className="detail-section">
                  <h3>Content Details</h3>
                  <dl>
                    <dt>Program:</dt>
                    <dd>{selectedMoment.programTitle}</dd>

                    {selectedMoment.season && (
                      <>
                        <dt>Season:</dt>
                        <dd>{selectedMoment.season}</dd>
                      </>
                    )}

                    {selectedMoment.episode && (
                      <>
                        <dt>Episode:</dt>
                        <dd>{selectedMoment.episode}</dd>
                      </>
                    )}

                    {selectedMoment.episodeTitle && (
                      <>
                        <dt>Episode Title:</dt>
                        <dd>{selectedMoment.episodeTitle}</dd>
                      </>
                    )}

                    <dt>Genre:</dt>
                    <dd>{selectedMoment.genre || 'N/A'}</dd>

                    <dt>Rating:</dt>
                    <dd>{selectedMoment.rating || 'N/A'}</dd>

                    <dt>Type:</dt>
                    <dd>{selectedMoment.contentType === 'live' ? 'Live TV' : 'On-Demand'}</dd>
                  </dl>
                </div>

                <div className="detail-section">
                  <h3>Pause Event Details</h3>
                  <dl>
                    <dt>Publisher:</dt>
                    <dd>{selectedMoment.publisher}</dd>

                    <dt>App:</dt>
                    <dd>{selectedMoment.appName || 'N/A'}</dd>

                    <dt>Platform:</dt>
                    <dd>{selectedMoment.platform || 'N/A'}</dd>

                    <dt>Pause Time:</dt>
                    <dd>{new Date(selectedMoment.pauseTimestamp).toLocaleString()}</dd>

                    {selectedMoment.playbackPositionMs && (
                      <>
                        <dt>Playback Position:</dt>
                        <dd>{formatPlaybackTime(selectedMoment.playbackPositionMs)}</dd>
                      </>
                    )}

                    {selectedMoment.playbackPercentage && (
                      <>
                        <dt>Progress:</dt>
                        <dd>{selectedMoment.playbackPercentage}% complete</dd>
                      </>
                    )}

                    <dt>Session ID:</dt>
                    <dd style={{ fontSize: '11px', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                      {selectedMoment.sessionId}
                    </dd>
                  </dl>
                </div>

                <div className="detail-section">
                  <h3>Engagement Status</h3>
                  <dl>
                    <dt>QR Scan:</dt>
                    <dd>
                      {selectedMoment.scanId ? (
                        <span className="badge-success">✓ Yes</span>
                      ) : (
                        <span className="badge-neutral">— No scan detected</span>
                      )}
                    </dd>

                    <dt>Conversion:</dt>
                    <dd>
                      {selectedMoment.conversionOccurred ? (
                        <span className="badge-success">✓ Converted</span>
                      ) : (
                        <span className="badge-neutral">— No conversion</span>
                      )}
                    </dd>

                    {selectedMoment.qrCodeId && (
                      <>
                        <dt>QR Campaign:</dt>
                        <dd><span className="qr-badge">{selectedMoment.qrCodeId}</span></dd>
                      </>
                    )}
                  </dl>
                </div>
              </div>

              <div className="verification-notice">
                <strong>✓ Verified Pause Event</strong>
                <p>
                  This pause occurred at the specified moment in {selectedMoment.programTitle} and
                  produced {selectedMoment.conversionOccurred ? 'a conversion' : 'engagement'}.
                  All data is contextual, not personal.
                </p>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn secondary" onClick={() => setSelectedMoment(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
