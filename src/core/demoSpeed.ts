/** Explanations always run at the quick pace (there is no speed switch): pauses are halved. */
const PAUSE_FACTOR = 2;

/** Shorten a demo pause or animation time to the quick pace. */
export const scaled = (ms: number) => ms / PAUSE_FACTOR;
/** Relaxed speech on every device, the same as the approved mockups (Bimo 2026-12-26). */
export const speechRate = () => 0.9;
