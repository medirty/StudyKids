/** Explanations always run at the quick pace (there is no speed switch): pauses are halved and speech is brisk. */
const PAUSE_FACTOR = 2;

/** Shorten a demo pause or animation time to the quick pace. */
export const scaled = (ms: number) => ms / PAUSE_FACTOR;
/** Speech rate for explanations. */
export const speechRate = () => 1.25;
