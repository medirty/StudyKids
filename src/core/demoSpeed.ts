/** Explanations always run at the quick pace (there is no speed switch): pauses are halved and speech is brisk. */
const PAUSE_FACTOR = 2;

/** Shorten a demo pause or animation time to the quick pace. */
export const scaled = (ms: number) => ms / PAUSE_FACTOR;
/** Speech rate for explanations. Phone and tablet voices read the same rate faster than laptop voices, so touch screens get a slower rate. */
export const speechRate = () => {
  const touch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  return touch ? 0.95 : 1.25;
};
