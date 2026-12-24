export type Pulse = 'rest' | 'breathe' | 'work' | 'notice';
export function light(el: HTMLElement, change: { color?: string; level?: number; lean?: number; pulse?: Pulse }): void;
export function appearance(mode?: 'dark' | 'light' | 'auto'): string | undefined;
export function toast(message: string, options?: { action?: string; onAction?: () => void; icon?: string; light?: string; time?: number }): () => void;
export function roll(el: HTMLElement, to: number, options?: { format?: (n: number) => string; time?: number }): void;
