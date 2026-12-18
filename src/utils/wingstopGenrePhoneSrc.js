/**
 * Wingstop 001 MEID modal image (PZ-14 Documentary composition).
 */
const WINGSTOP_MEID_IMAGE = "Wingstop - PZ-14 Documentary.png";

function publicPhoneUrl(filename) {
  if (!filename) return null;
  return `/genre-phones/${encodeURIComponent(filename)}`;
}

export function pauziNumberFromCode(pauzi) {
  const m = String(pauzi || "").match(/PZ-?\s*(\d+)/i);
  return m ? Number(m[1]) : null;
}

export function resolveWingstopGenrePhoneSrc({ pauzi, genre } = {}) {
  void pauzi;
  void genre;
  return publicPhoneUrl(WINGSTOP_MEID_IMAGE);
}

export function wingstopGenrePhoneLabel({ pauzi, genre } = {}) {
  const n = pauziNumberFromCode(pauzi);
  if (n != null) return `PZ-${n}${genre ? ` - ${genre}` : ""}`;
  return genre || pauzi || "MEID-WINGSTOP-001";
}

export default resolveWingstopGenrePhoneSrc;
