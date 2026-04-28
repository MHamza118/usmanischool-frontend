import React, { createContext, useState } from 'react';

export const QueueContext = createContext();

export const QueueProvider = ({ children }) => {
  const [queueCount, setQueueCount] = useState(0);
  const [queuedItems, setQueuedItems] = useState([]);

  return (
    <QueueContext.Provider value={{ queueCount, setQueueCount, queuedItems, setQueuedItems }}>
      {children}
    </QueueContext.Provider>
  );
};
