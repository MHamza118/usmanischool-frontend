/**
 * PAUSE DEVICE rules (single source of truth):
 * 1) Manual camera QR scan          → always "CTV"
 * 2) Tap to Join from stream phone  → "Mobile"
 * 3) Tap to Join from stream laptop → "CTV"
 *
 * Join Now must be tagged source/medium "stream" (e.g. ?src=stream).
 * Anything that is not an explicit stream join is treated as a camera scan.
 */

const STREAM_TAGS = ["stream", "player", "ipausead", "testqr", "pause-ad", "join"];

const isStreamJoinNow = (scan) => {
  if (!scan || typeof scan !== "object") return false;

  const source = String(scan.source || "").toLowerCase();
  const medium = String(scan.medium || "").toLowerCase();
  if (source === "stream" || medium === "stream") return true;
  if (STREAM_TAGS.some((t) => source === t || medium === t)) return true;

  const q = scan.meta?.query || {};
  const qSrc = String(
    q.src || q.source || q.pauseSource || q.utm_medium || "",
  ).toLowerCase();
  if (qSrc === "stream" || STREAM_TAGS.some((t) => qSrc === t || qSrc.includes(t))) {
    return true;
  }
  if (q.sessionId || q.session_id || q.sid) return true;

  return false;
};

const isMobileClicker = (scan) => {
  if (!scan) return false;

  const deviceString = typeof scan === "string" ? scan : scan.device;
  const blob = [
    deviceString,
    scan?.deviceInfo?.deviceType,
    scan?.deviceInfo?.os,
    scan?.deviceInfo?.device,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (
    scan?.deviceInfo?.isMobile ||
    scan?.deviceInfo?.isTablet ||
    String(scan?.deviceInfo?.deviceType || "").toLowerCase() === "mobile" ||
    String(scan?.deviceInfo?.deviceType || "").toLowerCase() === "tablet"
  ) {
    return true;
  }

  if (!blob.trim()) return false;

  return (
    blob.includes("android") ||
    blob.includes("ios") ||
    blob.includes("iphone") ||
    blob.includes("ipad") ||
    blob.includes("mobile") ||
    blob.includes("tablet")
  );
};

export const getDeviceCategory = (scan) => {
  if (!scan) return "N/A";

  // Manual camera scan → always CTV
  if (!isStreamJoinNow(scan)) return "CTV";

  // Tap to Join from stream → Mobile on phone, CTV on laptop/desktop
  return isMobileClicker(scan) ? "Mobile" : "CTV";
};

export default getDeviceCategory;
