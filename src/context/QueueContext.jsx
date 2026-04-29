import React, { createContext, useState } from 'react';

export const QueueContext = createContext();

export const QueueProvider = ({ children }) => {
  const [queueCount, setQueueCount] = useState(0);
  const [queuedItems, setQueuedItems] = useState([]);
  const [showLedger, setShowLedger] = useState(false);
  const [showQueueModal, setShowQueueModal] = useState(false);

  return (
    <QueueContext.Provider value={{ queueCount, setQueueCount, queuedItems, setQueuedItems, showLedger, setShowLedger, showQueueModal, setShowQueueModal }}>
      {children}
    </QueueContext.Provider>
  );
};
