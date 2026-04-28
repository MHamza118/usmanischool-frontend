import React, { createContext, useState } from 'react';

export const QueueContext = createContext();

export const QueueProvider = ({ children }) => {
  const [queueCount, setQueueCount] = useState(0);

  return (
    <QueueContext.Provider value={{ queueCount, setQueueCount }}>
      {children}
    </QueueContext.Provider>
  );
};
