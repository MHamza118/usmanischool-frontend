/**
 * PAUSE DEVICE — only two inputs, never mixed:
 * 1) source !== "stream"  → always CTV   (camera / printed QR → /qr/{id})
 * 2) source === "stream"  → Mobile on phone, CTV on laptop  (Tap → /qr/join/{id})
 */
const isStreamJoinNow = (scan) => {
  if (!scan || typeof scan !== "object") return false;
  if (String(scan.source || "").toLowerCase() === "stream") return true;
  if (String(scan.medium || "").toLowerCase() === "stream") return true;
  if (scan.meta?.pausePath === "join") return true;
  const qSrc = String(scan.meta?.query?.src || "").toLowerCase();
  return qSrc === "stream";
};

const isMobileClicker = (scan) => {
  if (!scan) return false;
  if (scan.deviceInfo?.isMobile || scan.deviceInfo?.isTablet) return true;
  const type = String(scan.deviceInfo?.deviceType || "").toLowerCase();
  if (type === "mobile" || type === "tablet") return true;
  const blob = [
    typeof scan === "string" ? scan : scan.device,
    scan.deviceInfo?.os,
    scan.deviceInfo?.device,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return /android|ios|iphone|ipad|mobile|tablet/.test(blob);
};

export const getDeviceCategory = (scan) => {
  if (!scan) return "N/A";
  if (!isStreamJoinNow(scan)) return "CTV";
  return isMobileClicker(scan) ? "Mobile" : "CTV";
};

export default getDeviceCategory;
