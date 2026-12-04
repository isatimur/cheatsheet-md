// Paper sizes in millimetres, portrait. Each paper also fixes the body size
// (pt) and the smallest size the fit script may shrink to (floor, pt), plus
// the default column count for portrait and landscape.
// No body text prints below MIN_BODY_PT on any paper or theme. A sheet that
// cannot fit at that size says so; split it across more sides or cut rows.

export const MIN_BODY_PT = 7;

export const PAPERS = {
  a4: { w: 210, h: 297, label: 'A4', pad: 10, pt: 8.6, floor: MIN_BODY_PT, cols: [3, 4] },
  letter: { w: 215.9, h: 279.4, label: 'US Letter', pad: 10, pt: 8.6, floor: MIN_BODY_PT, cols: [3, 4] },
  pocket: { w: 101.6, h: 152.4, label: 'Pocket card (4 x 6 in)', pad: 5, pt: 7.6, floor: MIN_BODY_PT, cols: [2, 3] },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a4';

export const ORIENTATIONS = ['portrait', 'landscape'];
export const DEFAULT_ORIENTATION = 'portrait';

/** Page size in mm for a paper and an orientation. */
export function pageSize(paperId, orientation = DEFAULT_ORIENTATION) {
  const p = PAPERS[paperId];
  return orientation === 'landscape' ? { w: p.h, h: p.w } : { w: p.w, h: p.h };
}

/** Default column count for a paper and an orientation. */
export function defaultColumns(paperId, orientation = DEFAULT_ORIENTATION) {
  return PAPERS[paperId].cols[orientation === 'landscape' ? 1 : 0];
}
