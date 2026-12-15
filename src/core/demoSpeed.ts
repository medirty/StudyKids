/** One shared "faster" switch for every explanation: demos, pauses and speech all read it. */
let fast = false;
const FAST_FACTOR = 2;

export const isFast = () => fast;
export const setFast = (on: boolean) => { fast = on; };
/** Shorten a pause or animation time when the child asked for faster explanations. */
export const scaled = (ms: number) => (fast ? ms / FAST_FACTOR : ms);
/** Speech rate for explanations: normal 0.92, faster 1.25. */
export const speechRate = () => (fast ? 1.25 : 0.92);
