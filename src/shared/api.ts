import polyfill from 'webextension-polyfill';
// Capa mínima: `browser.*` en ambos navegadores vía webextension-polyfill.
export const ext = polyfill;
export { CHANNEL } from './channel';
export type Strategy = 'api' | 'button' | 'heuristic' | 'none';
export interface PageStatus { cmp?: string; method: Strategy; detail?: string; unavailable?: boolean; url?: string; }
export interface Stats { total: number; api: number; button: number; heuristic: number }
export interface Memory { method: Strategy; cmp?: string; ts: number }
export interface Settings { enabled: boolean; disabledSites: string[]; aggressiveSites: string[]; manualRules: Record<string, string[]>; counter: number; hideWalls: boolean; stats: Stats; memory: Record<string, Memory> }
export const DEFAULT_SETTINGS: Settings = { enabled: true, disabledSites: [], aggressiveSites: [], manualRules: {}, counter: 0, hideWalls: true, stats: { total: 0, api: 0, button: 0, heuristic: 0 }, memory: {} };
/** Lee ajustes con valores por defecto (incluidos los anidados). */
export async function loadSettings(): Promise<Settings> { const s = ((await ext.storage.local.get('settings')).settings ?? {}) as Partial<Settings>; return { ...DEFAULT_SETTINGS, ...s, stats: { ...DEFAULT_SETTINGS.stats, ...(s.stats ?? {}) }, memory: s.memory ?? {} }; }
