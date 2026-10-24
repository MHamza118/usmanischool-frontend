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
  const [conversionsReportData, setConversionsReportData] = useState(null);
  const [onBackCallback, setOnBackCallback] = useState(null);
  const [selectedMetric, setSelectedMetric] = useState(null);
  const [showQRCodeVideoModal, setShowQRCodeVideoModal] = useState(false);
  const [selectedQRCodeId, setSelectedQRCodeId] = useState(null);
  const [modalVideoSrc, setModalVideoSrc] = useState(null);
  const [spotlightMetricInModal, setSpotlightMetricInModal] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [breadcrumbOverride, setBreadcrumbOverride] = useState(null);
  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(true);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  // Sidebar Account Profile "UPDATE" — unread message whose text includes "account"
  const [showAccountProfileUpdate, setShowAccountProfileUpdate] = useState(false);
  const [showInlineMessages, setShowInlineMessages] = useState(false);
  const [conversionsPage, setConversionsPage] = useState(1);
  const [conversionsTotalPages, setConversionsTotalPages] = useState(1);
  const [conversionsPageCount, setConversionsPageCount] = useState(0);
  const [totalScansCount, setTotalScansCount] = useState(0);
  const [todayScansCount, setTodayScansCount] = useState(0);
  const [conversionsTotalCount, setConversionsTotalCount] = useState(0);
  const [currentView, setCurrentView] = useState('MAIN_TABLE');
  const [messageCenterSelectedMessage, setMessageCenterSelectedMessage] = useState(null);

  return (
    <QueueContext.Provider value={{ queueCount, setQueueCount, queuedItems, setQueuedItems, showLedger, setShowLedger, showQueueModal, setShowQueueModal, activeTab, setActiveTab, pauseReportData, setPauseReportData, spotlightReportData, setSpotlightReportData, walletReportData, setWalletReportData, conversionsReportData, setConversionsReportData, onBackCallback, setOnBackCallback, selectedMetric, setSelectedMetric, showQRCodeVideoModal, setShowQRCodeVideoModal, selectedQRCodeId, setSelectedQRCodeId, modalVideoSrc, setModalVideoSrc, spotlightMetricInModal, setSpotlightMetricInModal, selectedDate, setSelectedDate, breadcrumbOverride, setBreadcrumbOverride, hasUnreadNotifications, setHasUnreadNotifications, unreadNotificationCount, setUnreadNotificationCount, showAccountProfileUpdate, setShowAccountProfileUpdate, showInlineMessages, setShowInlineMessages, conversionsPage, setConversionsPage, conversionsTotalPages, setConversionsTotalPages, conversionsPageCount, setConversionsPageCount, totalScansCount, setTotalScansCount, todayScansCount, setTodayScansCount, conversionsTotalCount, setConversionsTotalCount, currentView, setCurrentView, messageCenterSelectedMessage, setMessageCenterSelectedMessage }}>
      {children}
    </QueueContext.Provider>
  );
};
