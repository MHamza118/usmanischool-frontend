/**
 * Pringles 002 MEID modal image (PZ-20 Animation composition).
 */
const PRINGLES_MEID_IMAGE = "Pringles - PZ-20 Animation.png";

function publicPhoneUrl(filename) {
  if (!filename) return null;
  return `/genre-phones/${encodeURIComponent(filename)}`;
}

export function pauziNumberFromCode(pauzi) {
  const m = String(pauzi || "").match(/PZ-?\s*(\d+)/i);
  return m ? Number(m[1]) : null;
}

export function resolvePringlesGenrePhoneSrc({ pauzi, genre } = {}) {
  void pauzi;
  void genre;
  return publicPhoneUrl(PRINGLES_MEID_IMAGE);
}

export function pringlesGenrePhoneLabel({ pauzi, genre } = {}) {
  const n = pauziNumberFromCode(pauzi);
  if (n != null) return `PZ-${n}${genre ? ` - ${genre}` : ""}`;
  return genre || pauzi || "MEID-PRINGLES-002";
}

export default resolvePringlesGenrePhoneSrc;
