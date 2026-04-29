import React, { useState, useEffect, useContext, useRef } from "react";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import "../styles/Layout.css";
import { QueueContext } from "../context/QueueContext";
import { useLocation } from "react-router-dom";

const Layout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [user, setUser] = useState(null);
  const [currentTime, setCurrentTime] = useState("");
  const [currentQueueIndex, setCurrentQueueIndex] = useState(0);
  const [savedItems, setSavedItems] = useState([]);
  const queueContext = useContext(QueueContext);
  const queuedItems = queueContext?.queuedItems || [];
  const showQueueModal = queueContext?.showQueueModal || false;
  const setShowQueueModal = queueContext?.setShowQueueModal || (() => {});
  const pageContainerRef = useRef(null);
  const location = useLocation();

  // Reset scroll to top on every route change
  useEffect(() => {
    window.scrollTo(0, 0);
    if (pageContainerRef.current) {
      pageContainerRef.current.scrollTop = 0;
    }
  }, [location.pathname]);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (e) {
        console.error("Error parsing user data:", e);
      }
    }
  }, []);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const estFormatter = new Intl.DateTimeFormat('en-US', { 
        timeZone: 'America/New_York',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      
      const parts = estFormatter.formatToParts(now);
      const year = parts.find(p => p.type === 'year')?.value || '';
      const month = parts.find(p => p.type === 'month')?.value || '';
      const day = parts.find(p => p.type === 'day')?.value || '';
      const hour = parts.find(p => p.type === 'hour')?.value || '';
      const minute = parts.find(p => p.type === 'minute')?.value || '';
      const second = parts.find(p => p.type === 'second')?.value || '';
      
      const formattedTime = `${year}-${month}-${day} ${hour}:${minute}:${second}`;
      setCurrentTime(formattedTime);
    };
    
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleSave = () => {
    if (queuedItems[currentQueueIndex]) {
      setSavedItems([...savedItems, queuedItems[currentQueueIndex]]);
    }
  };

  const handleRemove = () => {
    if (queuedItems[currentQueueIndex]) {
      const newItems = queuedItems.filter((_, index) => index !== currentQueueIndex);
      queueContext.setQueuedItems(newItems);
      if (currentQueueIndex > 0) {
        setCurrentQueueIndex(currentQueueIndex - 1);
      }
    }
  };

  const handleNext = () => {
    if (currentQueueIndex < queuedItems.length - 1) {
      setCurrentQueueIndex(currentQueueIndex + 1);
    }
  };

  const handleBack = () => {
    if (currentQueueIndex > 0) {
      setCurrentQueueIndex(currentQueueIndex - 1);
    }
  };

  const handleExportAllSaved = () => {
    if (savedItems.length === 0) {
      alert('No saved items to export');
      return;
    }
    // Export logic here - for now just alert
    alert(`Exporting ${savedItems.length} saved items`);
  };

  return (
    <div className={`layout-container ${!isSidebarOpen ? "sidebar-collapsed" : ""}`}>
      <Sidebar isOpen={isSidebarOpen} />
      <div className="main-content">
        <TopBar onToggleSidebar={toggleSidebar} user={user} onQueueClick={() => setShowQueueModal(true)} isSidebarOpen={isSidebarOpen} />
        <main className="page-container" ref={pageContainerRef}>
          {children}
        </main>
        <div className="status-bar">
          <div className="status-bar-content">
            <span className="status-label">Last Update</span>
            <span className="status-time">{currentTime} EST</span>
          </div>
        </div>

        {showQueueModal && (
          <div className="modal-overlay" onClick={() => setShowQueueModal(false)}>
            <div className="modal-large" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '1000px', display: 'flex', height: 'auto', maxHeight: '70vh' }}>
              {/* Main Content */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <header className="modal-header-simple">
                  <div style={{ width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#0f172a' }}>Conversion Logs</h2>
                      <button className="close-btn" onClick={() => setShowQueueModal(false)}>✕</button>
                    </div>
                    <div style={{ borderBottom: '3px solid #3b82f6', width: '100%', marginBottom: '8px' }}></div>
                    <div style={{ marginBottom: '8px' }}>
                      <span style={{ fontSize: '13px', color: '#64748b' }}>Details for {queuedItems.length > 0 ? new Date(queuedItems[0]?.timestamp).toLocaleString() : 'N/A'}</span>
                    </div>
                    <div style={{ borderBottom: '1px solid #e2e8f0', width: '100%' }}></div>
                  </div>
                </header>
                <div className="modal-body" style={{ flex: 1, overflowY: 'auto' }}>
                  <div style={{ padding: '20px' }}>
                    {queuedItems.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
                        No items in queue
                      </div>
                    ) : (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', border: '1px solid #e2e8f0', padding: '20px', borderRadius: '8px' }}>
                        <div>
                          <div style={{ marginBottom: '20px', borderLeft: '4px solid #3b82f6', paddingLeft: '12px' }}>
                            <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>TIMESTAMP</div>
                            <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>{queuedItems[currentQueueIndex]?.timestamp ? new Date(queuedItems[currentQueueIndex].timestamp).toLocaleString() : 'N/A'}</div>
                          </div>
                          <div style={{ marginBottom: '20px', borderLeft: '4px solid #ef4444', paddingLeft: '12px' }}>
                            <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>PROGRAM ID</div>
                            <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>{queuedItems[currentQueueIndex]?.program || 'N/A'}</div>
                          </div>
                          <div style={{ marginBottom: '20px', borderLeft: '4px solid #10b981', paddingLeft: '12px' }}>
                            <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>QR CODE ID</div>
                            <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>{queuedItems[currentQueueIndex]?.qrCode || 'N/A'}</div>
                          </div>
                          <div style={{ marginBottom: '20px', borderLeft: '4px solid #22c55e', paddingLeft: '12px' }}>
                            <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>ENGAGEMENTS STATUS</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div style={{ fontSize: '16px', fontWeight: '600', color: '#22c55e' }}>VERIFIED</div>
                              <img src="/verified.jpeg" alt="Verified" style={{ height: '24px', width: 'auto' }} />
                            </div>
                          </div>
                        </div>
                        <div>
                          <div style={{ marginBottom: '20px', borderLeft: '4px solid #3b82f6', paddingLeft: '12px' }}>
                            <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>IP REGION</div>
                            <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>{queuedItems[currentQueueIndex]?.city || 'N/A'}</div>
                          </div>
                          <div style={{ marginBottom: '20px', borderLeft: '4px solid #3b82f6', paddingLeft: '12px' }}>
                            <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>DEVICE</div>
                            <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>{queuedItems[currentQueueIndex]?.device || 'N/A'}</div>
                          </div>
                          <div style={{ marginBottom: '20px', borderLeft: '4px solid #3b82f6', paddingLeft: '12px' }}>
                            <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>PUBLISHER</div>
                            <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>{queuedItems[currentQueueIndex]?.publisher || 'N/A'}</div>
                          </div>
                          <div style={{ marginBottom: '20px', borderLeft: '4px solid #3b82f6', paddingLeft: '12px' }}>
                            <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>BROWSER</div>
                            <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>{queuedItems[currentQueueIndex]?.browser || 'N/A'}</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Sidebar */}
              <div style={{ width: '200px', backgroundColor: '#ffffff', color: '#1e3a5f', padding: '20px 20px 20px 0px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0px' }}>
                <div style={{ 
                  backgroundColor: '#3d6fa8', 
                  padding: '40px 20px', 
                  borderRadius: '0px',
                  textAlign: 'center', 
                  width: '100%',
                  border: '4px solid #1a2f47',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}>
                  <div style={{ fontSize: '32px', fontWeight: '700', color: '#ffffff', letterSpacing: '3px' }}>QUEUE</div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#ffffff', letterSpacing: '1px', whiteSpace: 'nowrap', marginTop: '8px' }}>CREATE REPORT</div>
                </div>
                
                <div style={{ display: 'flex', gap: '0px', alignItems: 'stretch', justifyContent: 'center', marginTop: '0px', width: '100%' }}>
                  <input type="number" value={currentQueueIndex + 1} readOnly style={{ width: '50px', padding: '10px', textAlign: 'center', border: '2px solid #1a2f47', borderRadius: '0px', backgroundColor: '#ffffff', fontSize: '16px', fontWeight: '600', color: '#000000' }} />
                  <div style={{ padding: '10px 12px 10px 12px', backgroundColor: '#c5dff8', color: '#1a2f47', fontWeight: '600', fontSize: '12px', border: '2px solid #1a2f47', borderLeft: 'none', borderRight: 'none', borderTop: '2px solid #1a2f47', borderBottom: '2px solid #1a2f47' }}>OF</div>
                  <input type="number" value={queuedItems.length} readOnly style={{ width: '50px', padding: '10px', textAlign: 'center', border: '2px solid #1a2f47', borderRadius: '0px', backgroundColor: '#ffffff', fontSize: '16px', fontWeight: '600', color: '#000000' }} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', width: '100%', marginTop: '0px' }}>
                  <button onClick={handleSave} style={{ padding: '12px', backgroundColor: '#2d5a8c', color: 'white', border: '2px solid #1a2f47', borderRadius: '0px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', boxShadow: 'inset 1px 1px 0px rgba(255,255,255,0.2), inset -1px -1px 0px rgba(0,0,0,0.3)' }}>SAVE</button>
                  <button onClick={handleRemove} style={{ padding: '12px', backgroundColor: '#2d5a8c', color: 'white', border: '2px solid #1a2f47', borderRadius: '0px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', boxShadow: 'inset 1px 1px 0px rgba(255,255,255,0.2), inset -1px -1px 0px rgba(0,0,0,0.3)' }}>REMOVE</button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', width: '100%', marginTop: '8px' }}>
                  <button onClick={handleNext} style={{ padding: '12px', backgroundColor: '#2d5a8c', color: 'white', border: '2px solid #1a2f47', borderRadius: '0px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', position: 'relative', clipPath: 'polygon(0 0, calc(100% - 15px) 0, 100% 50%, calc(100% - 15px) 100%, 0 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>NEXT</button>
                  <button onClick={handleBack} style={{ padding: '12px', backgroundColor: '#2d5a8c', color: 'white', border: '2px solid #1a2f47', borderRadius: '0px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', position: 'relative', clipPath: 'polygon(15px 0, 100% 0, 100% 100%, 15px 100%, 0 50%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>BACK</button>
                </div>

                <button onClick={handleExportAllSaved} style={{ padding: '12px', backgroundColor: '#2d5a8c', color: 'white', border: '2px solid #1a2f47', borderRadius: '0px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', width: '100%', marginTop: '8px', boxShadow: 'inset 1px 1px 0px rgba(255,255,255,0.2), inset -1px -1px 0px rgba(0,0,0,0.3)' }}>EXPORT ALL SAVED</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Layout;
