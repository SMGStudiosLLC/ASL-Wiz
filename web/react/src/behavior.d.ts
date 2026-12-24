export type Pulse = 'rest' | 'breathe' | 'work' | 'notice';
export function light(el: HTMLElement, change: { color?: string; level?: number; lean?: number; pulse?: Pulse }): void;
export function clock(seconds: number): string;
export interface Countdown { stop(): void; add(seconds: number): void; readonly left: number }
export function countdown(seconds: number, options?: { tick?: (left: number, share: number) => void; end?: () => void; awake?: boolean }): Countdown;
export function appearance(mode?: 'dark' | 'light' | 'auto'): string | undefined;
export function toast(message: string, options?: { action?: string; onAction?: () => void; icon?: string; light?: string; time?: number }): () => void;
export function roll(el: HTMLElement, to: number, options?: { format?: (n: number) => string; time?: number }): void;
