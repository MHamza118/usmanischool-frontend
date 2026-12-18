import qrCodeIdVideo from "../assets/qrcodeid.mp4";
import stbks001SVideo from "../assets/stbsk-001(S).mp4";
import stbks001Video from "../assets/stbks-001.mp4";
import wingstopVideo from "../assets/wingstop.mp4";
import wingstop001Video from "../assets/wingstop001.mp4";
import pringlesVideo from "../assets/pringles.mp4";
import tieinVideo from "../assets/tiein.mp4";
import axeVideo from "../assets/axe.mp4";
import axe002Video from "../assets/axe002.mp4";
import campbellVideo from "../assets/campbell.mp4";
import tacobellVideo from "../assets/tacobell.mp4";
import sourpatchVideo from "../assets/sourpatch001.mp4";
import bigelowVideo from "../assets/bigelow001.mp4";
import dairyqueenVideo from "../assets/dairyqueen001.mp4";
import oreoVideo from "../assets/oreo001.mp4";
import oreo002Video from "../assets/oreo002.mp4";
import pauziVideo from "../assets/pauzi.mp4";
import bodyarmorVideo from "../assets/bodyarmor.mp4";
import promoqrVideo from "../assets/promoqr.mp4";
import basketballVideo from "../assets/basketball.mp4";

/**
 * Map a QR Scan ID label to its micro-com video in src/assets.
 * Uses a compact alphanumeric key so spaced IDs like "Sour Patch 001"
 * still match "sourpatch001.mp4".
 */
export const resolveQrVideoSrc = (qrCode) => {
  const id = String(qrCode || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
  const compact = id.replace(/[^a-z0-9]/g, "");

  if (compact.includes("bodyarmor")) return bodyarmorVideo;
  // iPause Promo 001 → src/assets/promoqr.mp4
  if (
    compact.includes("ipausepromo") ||
    (compact.includes("ipause") && compact.includes("promo"))
  ) {
    return promoqrVideo;
  }
  if (compact.includes("wingstop001")) return wingstop001Video;
  if (compact.includes("wingstop")) return wingstopVideo;
  // Pauzi Sports Promo Pringles 001 → basketball.mp4 (before generic pringles/pauzi)
  if (
    compact.includes("pauzisportspromopringles") ||
    (compact.includes("pauzi") &&
      compact.includes("sportspromo") &&
      compact.includes("pringles")) ||
    (compact.includes("pauzi") && compact.includes("pringles"))
  ) {
    return basketballVideo;
  }
  if (compact.includes("pringles") || compact.includes("pingles"))
    return pringlesVideo;
  // Match "Campbell 001" / "Campbells 001" before the short "axe" token check
  if (
    id.includes("campbell") ||
    compact.includes("campbell") ||
    compact.includes("cambells")
  ) {
    return campbellVideo;
  }
  // Axe 002 / Oreo 002 before generic brand matches
  if (compact.includes("axe002")) return axe002Video;
  if (compact.includes("oreo002")) return oreo002Video;
  if (compact.includes("axe")) return axeVideo;
  if (compact.includes("taco")) return tacobellVideo;
  if (compact.includes("tiein") || id.includes("tie-in")) return tieinVideo;
  if (compact.includes("sourpatch")) return sourpatchVideo;
  if (compact.includes("bigelow")) return bigelowVideo;
  if (compact.includes("dairyqueen")) return dairyqueenVideo;
  if (compact.includes("oreo")) return oreoVideo;
  if (compact.includes("pauzi") || compact.includes("sportspromo"))
    return pauziVideo;
  if (
    compact.includes("stbks") &&
    (id.includes("(s)") || compact.includes("stbkss"))
  ) {
    return stbks001SVideo;
  }
  if (compact.includes("stbks")) return stbks001Video;
  return qrCodeIdVideo;
};

export default resolveQrVideoSrc;
