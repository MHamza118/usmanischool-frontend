// src/pages/SpotlightDashboard.jsx
import React, { useEffect, useState, useContext } from 'react';
import api from '../services/api';
import './SpotlightDashboard.css';
import { QueueContext } from '../context/QueueContext';

export default function SpotlightDashboard() {
  const { setActiveTab, setSpotlightReportData } = useContext(QueueContext);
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

  // Modal states for Metric Info
  const [showA2ARModal, setShowA2ARModal] = useState(false);
  const [showARVModal, setShowARVModal] = useState(false);
  const [showACIModal, setShowACIModal] = useState(false);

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

  return (
    <div className="spotlight-dashboard">
      <header className="spotlight-header">
        <div>
          <h1>📺 Spotlight - Pause Moments</h1>
          <p>Verified pause events and A2AR tracking</p>
        </div>
        <div className="header-actions">
          <button onClick={generateTestData} className="btn secondary">
            🧪 Generate Test Data
          </button>
          <button onClick={fetchSpotlightData} className="btn secondary">
            ↻ Refresh
          </button>
        </div>
      </header>

      {/* Attention Spotlight Section */}
      <div className="a2ar-section">
        <div className="spotlight-section-header">
          <div className="header-content">
            <h2>Attention Spotlight</h2>
            <p>Learnings are AGGREGATED from VERIFIED TIMESTAMP EVENTS and UPDATED in REAL TIME</p>
            <div className="last-update-info">
              <span className="last-update-label">LAST UPDATE:</span>
              <span className="last-update-date">{new Date().toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: '2-digit' })}</span>
              <span className="last-update-time-label">TIME</span>
              <span className="last-update-time">{new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}</span>
            </div>
          </div>
          <div className="header-buttons">
            <button className="btn-back">← BACK</button>
            <button className="btn-queue">ADD TO QUEUE</button>
          </div>
        </div>

        <table className="spotlight-table">
          <thead>
            <tr>
              <th>Metric</th>
              <th>Result</th>
              <th>Performance</th>
              <th>View Details</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Attention to Action Rate (A2AR)</td>
              <td className="spotlight-result-cell">
                <span className="spotlight-pill spotlight-result-pill">
                  {a2arMetrics?.a2ar?.percentage || '0.00'}%
                </span>
              </td>
              <td className="spotlight-performance-cell">
                <span className="spotlight-pill spotlight-performance-pill">
                  {a2arMetrics?.a2ar?.label || 'Low'}
                </span>
              </td>
              <td className="spotlight-details-cell">
                <button className="spotlight-icon-btn" onClick={() => setShowA2ARModal(true)}>
                  <InfoIcon />
                </button>
              </td>
            </tr>
            <tr>
              <td>Attention Response Velocity (ARV)</td>
              {/* Note: using ASV data for ARV as per backend naming */}
              <td className="spotlight-result-cell">
                <span className="spotlight-pill spotlight-result-pill">
                  {a2arMetrics?.asv?.averageSeconds || '0.0'} sec
                </span>
              </td>
              <td className="spotlight-performance-cell">
                <span className="spotlight-pill spotlight-performance-pill">
                  {a2arMetrics?.asv?.label || 'N/A'}
                </span>
              </td>
              <td className="spotlight-details-cell">
                <button className="spotlight-icon-btn" onClick={() => setShowARVModal(true)}>
                  <InfoIcon />
                </button>
              </td>
            </tr>
            <tr>
              <td>Attention Composite Index (ACI)</td>
              <td className="spotlight-result-cell">
                <span className="spotlight-pill spotlight-result-pill">
                  {a2arMetrics?.aci?.score || '0.0'}
                </span>
              </td>
              <td className="spotlight-performance-cell">
                <span className="spotlight-pill spotlight-performance-pill">
                  {a2arMetrics?.aci?.label || 'N/A'}
                </span>
              </td>
              <td className="spotlight-details-cell">
                <button className="spotlight-icon-btn" onClick={() => setShowACIModal(true)}>
                  <InfoIcon />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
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

      {/* A2AR Info Modal */}
      {showA2ARModal && (
        <div className="modal-overlay" onClick={() => setShowA2ARModal(false)}>
          <div className="modal-content info-modal" onClick={(e) => e.stopPropagation()}>
            <div className="info-modal-header">
              <h3>Attention-to-Action Rate (A2AR)</h3>
            </div>
            <div className="info-explanation">
              <p>Measures the percentage of viewers who convert their attention into a verified QR action after the QR code appears</p>
            </div>

            <table className="info-tier-table">
              <thead>
                <tr>
                  <th>Range</th>
                  <th>Performance</th>
                  <th>Interpretation</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>2.6% +</td>
                  <td>Exceptional</td>
                  <td>Top-tier attention to action; very high engagement.</td>
                </tr>
                <tr>
                  <td>1.6% - 2.5%</td>
                  <td>Strong</td>
                  <td>Strong viewer engagement; well above average.</td>
                </tr>
                <tr>
                  <td>0.8% - 1.5%</td>
                  <td>Average</td>
                  <td>Good engagement matching healthy Pause campaign.</td>
                </tr>
                <tr>
                  <td>0.5% - 0.7%</td>
                  <td>Fair</td>
                  <td>Moderate engagement; opportunity to optimize.</td>
                </tr>
                <tr>
                  <td>0.2% - 0.4%</td>
                  <td>Low</td>
                  <td>Needs immediate improvement; low attention conversion.</td>
                </tr>
                <tr>
                  <td>Gaps (0.0-0.19, 0.41-0.49, 0.71-0.79, 1.51-1.59, 2.51-2.59)</td>
                  <td>Between</td>
                  <td>These values are auto-snapped to nearest tier for continuity.</td>
                </tr>
              </tbody>
            </table>
            <div className="info-modal-footer"></div>
            <button className="close-btn modal-absolute-close" onClick={() => setShowA2ARModal(false)}>✕</button>
          </div>
        </div>
      )}

      {/* ARV Info Modal */}
      {showARVModal && (
        <div className="modal-overlay" onClick={() => setShowARVModal(false)}>
          <div className="modal-content info-modal" onClick={(e) => e.stopPropagation()}>
            <div className="info-modal-header">
              <h3>Attention Response Velocity (ARV)</h3>
            </div>
            <div className="info-explanation">
              <p>Measures the time between the QR appearance and the QR Scan</p>
            </div>

            <table className="info-tier-table">
              <thead>
                <tr>
                  <th>Range</th>
                  <th>Performance</th>
                  <th>Interpretation</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>1-2 sec</td>
                  <td>Exceptional</td>
                  <td>Immediate Reaction, very strong attention & curiosity</td>
                </tr>
                <tr>
                  <td>2.1-4.5 sec</td>
                  <td>Very Strong</td>
                  <td>Highly engage viewer, strong intent</td>
                </tr>
                <tr>
                  <td>4.6-6 sec</td>
                  <td>Average</td>
                  <td>Viewer interested, needed a moment to act</td>
                </tr>
                <tr>
                  <td>6.1-8 sec</td>
                  <td>Weak</td>
                  <td>Limited engagement, hesitation before action</td>
                </tr>
                <tr>
                  <td>8.1-10 sec</td>
                  <td>Late</td>
                  <td>Last second engagement as interest was fading</td>
                </tr>
              </tbody>
            </table>
            <div className="info-modal-footer"></div>
            <button className="close-btn modal-absolute-close" onClick={() => setShowARVModal(false)}>✕</button>
          </div>
        </div>
      )}

      {/* ACI Info Modal */}
      {showACIModal && (
        <div className="modal-overlay" onClick={() => setShowACIModal(false)}>
          <div className="modal-content info-modal" onClick={(e) => e.stopPropagation()}>
            <div className="info-modal-header">
              <h3>Attention Composite Index - (ACI)</h3>
            </div>
            <div className="info-explanation">
              <p>Measures the overall attention score combining viewer response rate and response speed to measure the strength and health of audience attention to the pause ad.</p>
            </div>

            <table className="info-tier-table">
              <thead>
                <tr>
                  <th>Range</th>
                  <th>Performance</th>
                  <th>Interpretation</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>4.5-5.0</td>
                  <td>Exceptional</td>
                  <td>Extremely strong attention and rapid consumer response</td>
                </tr>
                <tr>
                  <td>3.5-4.4</td>
                  <td>Strong</td>
                  <td>Highly engage and constant viewer reaction</td>
                </tr>
                <tr>
                  <td>2.5-3.4</td>
                  <td>Average</td>
                  <td>Moderate attention and typical response behavior</td>
                </tr>
                <tr>
                  <td>1.5-2.4</td>
                  <td>Weak</td>
                  <td>Limited engagement and slower response patterns</td>
                </tr>
                <tr>
                  <td>1.0-1.4</td>
                  <td>Very Weak</td>
                  <td>Minimal attention and response to the Pause ad</td>
                </tr>
              </tbody>
            </table>
            <div className="info-modal-footer"></div>
            <button className="close-btn modal-absolute-close" onClick={() => setShowACIModal(false)}>✕</button>
          </div>
        </div>
      )}
    </div>
  );
}
