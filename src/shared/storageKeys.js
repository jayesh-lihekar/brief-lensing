/**
 * Single source of truth for every browser storage key Brief Lensing uses.
 * Keep `public/brief-lensing-theme-bootstrap.js` in sync with THEME and
 * INTRO_SEEN: that script runs before React and cannot import modules.
 */
export const STORAGE_KEYS = Object.freeze({
  THEME: "brief-lensing-theme",
  ACTIVE_BRIEF: "brief-lensing.activeBrief.v1",
  SAVED_BRIEFS: "brief-lensing.savedBriefs.v1",
  INTRO_SEEN: "brief-lensing.intro_seen",
  PROBE: "__brief-lensing_storage_test__",
});
