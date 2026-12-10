import polyfill from 'webextension-polyfill';
// Capa mínima: `browser.*` en ambos navegadores vía webextension-polyfill.
export const ext = polyfill;
export const CHANNEL = 'cookiezero.v1';
export type Strategy = 'api' | 'button' | 'heuristic' | 'none';
export interface PageStatus { cmp?: string; method: Strategy; detail?: string; unavailable?: boolean; url?: string; }
export interface Settings { enabled: boolean; disabledSites: string[]; aggressiveSites: string[]; manualRules: Record<string, string[]>; counter: number; }
export const DEFAULT_SETTINGS: Settings = { enabled: true, disabledSites: [], aggressiveSites: [], manualRules: {}, counter: 0 };
