/**
 * Map Pauzi genre (from iPause-Player before AXE 001 ad)
 * to phone mockup images in /public/genre-phones/
 * Source folder: "20 genres with phone"
 */
const PZ_IMAGE_FILES = {
  0: "Axe - PZ-0 Spanish.png",
  1: "Axe - PZ-1 Comedy Sitcom.png",
  2: "Axe - PZ-2 Romantic Comedy.png",
  3: "Axe - PZ-3 Action.png",
  4: "Axe - PZ-4 Adventure.png",
  5: "Axe - PZ-5 Drama.png",
  6: "Axe - PZ-6 Crime.png",
  7: "Axe - PZ-7 Mystery.png",
  8: "Axe - PZ-8 Thriller.png",
  9: "Axe - PZ-9 Horror.png",
  10: "Axe - PZ-10 Science Fiction.png",
  11: "Axe - PZ-11 Fantasy.png",
  12: "Axe - PZ-12 Romance.png",
  13: "Axe - PZ-13 Western.png",
  14: "Axe - PZ-14 Documentary.png",
  15: "Axe - PZ-15 Reality TV.png",
  16: "Axe - PZ-16 Game Show.png",
  17: "Axe - PZ-17 Cooking.png",
  18: "Axe - PZ-18 Travel.png",
  19: "Axe - PZ-19 Music Musical.png",
};

const GENRE_TO_PZ = {
  spanish: 0,
  comedysitcom: 1,
  comedy: 1,
  sitcom: 1,
  romanticcomedy: 2,
  romcom: 2,
  action: 3,
  adventure: 4,
  drama: 5,
  crime: 6,
  mystery: 7,
  thriller: 8,
  horror: 9,
  sciencefiction: 10,
  scifi: 10,
  fantasy: 11,
  romance: 12,
  western: 13,
  documentary: 14,
  realitytv: 15,
  reality: 15,
  gameshow: 16,
  cooking: 17,
  travel: 18,
  musicmusical: 19,
  music: 19,
  musical: 19,
};

function publicPhoneUrl(filename) {
  if (!filename) return null;
  return `/genre-phones/${encodeURIComponent(filename)}`;
}

function compactKey(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/** Extract PZ number from "PZ-1", "PZ-01", etc. */
export function pauziNumberFromCode(pauzi) {
  const m = String(pauzi || "").match(/PZ-?\s*(\d+)/i);
  return m ? Number(m[1]) : null;
}

/**
 * Resolve phone image URL for AXE MEID click.
 * Prefer pauzi code (PZ-n) from scan; fall back to genre name.
 */
export function resolveAxeGenrePhoneSrc({ pauzi, genre } = {}) {
  let n = pauziNumberFromCode(pauzi);
  if (n == null || !PZ_IMAGE_FILES[n]) {
    const g = compactKey(genre);
    if (g && GENRE_TO_PZ[g] != null) n = GENRE_TO_PZ[g];
    else if (g) {
      const hit = Object.keys(GENRE_TO_PZ).find(
        (k) => g.includes(k) || k.includes(g),
      );
      if (hit) n = GENRE_TO_PZ[hit];
    }
  }
  if (n == null || !PZ_IMAGE_FILES[n]) return null;
  return publicPhoneUrl(PZ_IMAGE_FILES[n]);
}

export function axeGenrePhoneLabel({ pauzi, genre } = {}) {
  const n = pauziNumberFromCode(pauzi);
  if (n != null && PZ_IMAGE_FILES[n]) {
    return PZ_IMAGE_FILES[n].replace(/^Axe - /i, "").replace(/\.png$/i, "");
  }
  return genre || pauzi || "Genre phone";
}

export default resolveAxeGenrePhoneSrc;
