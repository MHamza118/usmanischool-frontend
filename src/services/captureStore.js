let capturedSnapshot = null;

export const setCapturedSnapshot = (dataUrl) => {
  capturedSnapshot = dataUrl;
};

export const getCapturedSnapshot = () => capturedSnapshot;
