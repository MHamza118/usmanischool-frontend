import React, { createContext, useState } from 'react';

export const QueueContext = createContext();

export const QueueProvider = ({ children }) => {
  const [queueCount, setQueueCount] = useState(0);
  const [queuedItems, setQueuedItems] = useState([]);
  const [showLedger, setShowLedger] = useState(false);
  const [showQueueModal, setShowQueueModal] = useState(false);
  const [activeTab, setActiveTab] = useState(null);
  const [pauseReportData, setPauseReportData] = useState(null);
  const [spotlightReportData, setSpotlightReportData] = useState(null);
  const [walletReportData, setWalletReportData] = useState(null);
  const [onBackCallback, setOnBackCallback] = useState(null);
  const [selectedMetric, setSelectedMetric] = useState(null);

  return (
    <QueueContext.Provider value={{ queueCount, setQueueCount, queuedItems, setQueuedItems, showLedger, setShowLedger, showQueueModal, setShowQueueModal, activeTab, setActiveTab, pauseReportData, setPauseReportData, spotlightReportData, setSpotlightReportData, walletReportData, setWalletReportData, onBackCallback, setOnBackCallback, selectedMetric, setSelectedMetric }}>
      {children}
    </QueueContext.Provider>
  );
};
