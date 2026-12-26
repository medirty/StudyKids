export interface Item { name: string; description: string; own: boolean }
export function parseFrontmatter(text: string): { name?: string; description?: string; model?: string };
export function readBackend(root: string): { skills: Item[]; agents: Item[]; commands: Item[] };
export function phaseComplete(
  features: { done: boolean }[],
  tasks: { done: boolean; text: string; subs: { done: boolean }[] }[],
): boolean;
export function currentPhase(
  phases: {
    n: number;
    features: { done: boolean }[];
    tasks: { done: boolean; subs: { done: boolean }[] }[];
  }[],
): number;
