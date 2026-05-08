import React, { useEffect, useContext } from 'react';
import { QueueContext } from '../context/QueueContext';

export default function Messages() {
  const { setActiveTab } = useContext(QueueContext);

  useEffect(() => {
    setActiveTab('messages');
    return () => setActiveTab(null);
  }, [setActiveTab]);

  return (
    <div style={{ textAlign: 'center', height: 'calc(100vh - 200px)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <div>
        <h1 style={{ fontSize: '48px', fontWeight: '800', color: '#1f2937', marginBottom: '16px' }}>Message Center</h1>
        <p style={{ fontSize: '24px', color: '#6b7280', fontWeight: '500' }}>Coming Soon...</p>
      </div>
    </div>
  );
}
