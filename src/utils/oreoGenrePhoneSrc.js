/**
 * Oreo 002 MEID modal image (PZ-21 MCBK composition from brand deck).
 */
const OREO_MEID_IMAGE = "Oreo - PZ-21 MCBK.png";

function publicPhoneUrl(filename) {
  if (!filename) return null;
  return `/genre-phones/${encodeURIComponent(filename)}`;
}

export function pauziNumberFromCode(pauzi) {
  const m = String(pauzi || "").match(/PZ-?\s*(\d+)/i);
  return m ? Number(m[1]) : null;
}

/**
 * Resolve Oreo MEID image. Prefer PZ-21; fall back to Sports genre / any Oreo 002 row.
 */
export function resolveOreoGenrePhoneSrc({ pauzi, genre } = {}) {
  const n = pauziNumberFromCode(pauzi);
  const g = String(genre || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  if (n === 21 || g.includes("sport") || g.includes("basketball") || !pauzi) {
    return publicPhoneUrl(OREO_MEID_IMAGE);
  }
  // Still show the Oreo MEID composition for Oreo 002 rows
  return publicPhoneUrl(OREO_MEID_IMAGE);
}

export function oreoGenrePhoneLabel({ pauzi, genre } = {}) {
  const n = pauziNumberFromCode(pauzi);
  if (n != null) return `PZ-${n}${genre ? ` - ${genre}` : ""}`;
  return genre || pauzi || "MEID-OREO-002";
}

export default resolveOreoGenrePhoneSrc;
