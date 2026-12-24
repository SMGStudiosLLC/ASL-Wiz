'use client';
import { Children, Fragment, cloneElement, createContext, forwardRef, isValidElement, useCallback, useContext, useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import type { AnchorHTMLAttributes, ForwardedRef, ReactElement, ButtonHTMLAttributes, CSSProperties, ElementType, FormEvent, HTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { iconData, type IconName } from './icon-data.js';
import type { ObjectName } from './object-names.js';
import type { LightName } from './tokens.js';
import type { Pulse } from './behavior';
import './behavior.js';
import { chart as drawChart } from './chart.js';

import { countdown, light as setLight, toast as rawToast } from './behavior.js';
import type { Countdown } from './behavior';
export { light, appearance, clock, countdown, roll } from './behavior.js';
const svg = (name: IconName) => `<svg class="sill-icon" viewBox="0 0 24 24" aria-hidden="true">${iconData[name]}</svg>`;
/** Say one thing, offer one way back. Returns a function that closes it. */
export const toast = (message: string, { icon, ...rest }: { icon?: IconName; action?: string; onAction?: () => void; light?: LightName; time?: number } = {}) => rawToast(message, { ...rest, icon: icon && svg(icon) });
export { tokens } from './tokens.js';
export type { IconName, ObjectName, LightName, Pulse };

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');
const on = (v: unknown) => (v ? '' : undefined);
type Div = HTMLAttributes<HTMLElement>;

/* ------------------------------------------------------------------ light */

export interface LightProps {
  /** What this is about, or its state: "good", "caution", "alert". */
  light?: LightName | undefined;
  /** How high the light stands, 0 to 1. Pass a real measurement when there is one. */
  level?: number | undefined;
  /** Which side it favors, -1 to 1. */
  lean?: number | undefined;
  /** rest, breathe (listening), work (busy), notice (once, look here). */
  pulse?: Pulse | undefined;
}
const lit = ({ light, level, lean, pulse }: LightProps, style?: CSSProperties) => ({
  'data-light': light, 'data-pulse': pulse === 'rest' ? undefined : pulse,
  style: { ...(level !== undefined && { '--level': level }), ...(lean !== undefined && { '--lean': lean }), ...style } as CSSProperties,
});

/** People miss a silent color change at the edge of their sight, so a new color arrives with one swell. */
function useSwell(outer: ForwardedRef<HTMLElement>, light: string | undefined, pulse: Pulse | undefined) {
  const inner = useRef<HTMLElement>(null), was = useRef(light); useImperativeHandle(outer, () => inner.current!, []);
  useEffect(() => { if (was.current === light) return; was.current = light; if (inner.current && (!pulse || pulse === 'rest')) setLight(inner.current, { pulse: 'notice' }); }, [light, pulse]);
  return inner;
}

/** Color everything inside with one light. */
export function Light({ light, as: Tag = 'div', ...rest }: { light: LightName; as?: ElementType } & Div) { return <Tag data-light={light} {...rest} />; }

/** A surface that groups things. Give it a level and light rises from its lower edge. */
export const Pane = forwardRef<HTMLElement, LightProps & Div & { as?: ElementType; flush?: boolean }>(function Pane({ as: Tag = 'section', light, level, lean, pulse, flush, className, style, ...rest }, ref) {
  return <Tag ref={useSwell(ref, light, pulse)} className={cx('sill-pane', className)} data-lit={on(level !== undefined)} data-flush={on(flush)} {...lit({ light, level, lean, pulse }, style)} {...rest} />;
});

/** Dark glass in either appearance. For the one live thing on a screen. */
export const Instrument = forwardRef<HTMLElement, LightProps & Div & { as?: ElementType; flush?: boolean }>(function Instrument({ as: Tag = 'section', light, level, lean, pulse, flush, className, style, children, ...rest }, ref) {
  return <Tag ref={useSwell(ref, light, pulse)} className={cx('sill-instrument', className)} data-flush={on(flush)} {...lit({ light, level, lean, pulse }, style)} {...rest}><i className="sill-grain" />{children}</Tag>;
});

/* ------------------------------------------------------------------ pictures */

/** A line icon, for things you do and places you go. Hidden from screen readers unless you give it a label. */
export function Icon({ name, on: isOn, label, className, ...rest }: { name: IconName; on?: boolean; label?: string } & Omit<HTMLAttributes<SVGElement>, 'name'>) {
  return <svg className={cx('sill-icon', className)} viewBox="0 0 24 24" data-on={on(isOn)} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} dangerouslySetInnerHTML={{ __html: iconData[name] }} {...rest} />;
}

const ObjectPath = createContext('/objects/');
/** Tell Object where the rendered files are served from. Default "/objects/". */
export const ObjectsFrom = ({ path, children }: { path: string; children: ReactNode }) => <ObjectPath.Provider value={path.replace(/\/?$/, '/')}>{children}</ObjectPath.Provider>;

/** A rendered object, for things a person owns, keeps, or cares about. glow lets it catch the light around it. */
export function Object3D({ name, size = 48, glow = 0, alt = '', className, style, ...rest }: { name: ObjectName; size?: number; glow?: number | boolean; alt?: string } & HTMLAttributes<HTMLSpanElement>) {
  const path = useContext(ObjectPath), g = glow === true ? 0.85 : +glow;
  return (
    <span className={cx('sill-object', className)} style={{ '--_s': `${size}px`, '--glow-level': g, ...style } as CSSProperties} {...rest}>
      <img src={`${path}${name}.webp`} alt={alt} width={size} height={size} decoding="async" loading="lazy" draggable={false} />{g > 0 && <i style={{ maskImage: `url("${path}${name}.glow.webp")` }} />}
    </span>
  );
}

/* ------------------------------------------------------------------ words */

/** Say a fact as a sentence. <b> marks the facts, the rest is glue. */
// a number never parts from its unit: "75 kg" stays on one line
const UNIT = '(?:kg|g|mg|lb|oz|km|m|cm|mm|mi|ft|l|ml|h|min|s|ms|km/h|mph|bpm|kcal|kW|kWh|GB|MB|AM|PM|am|pm|%|°C|°F)(?![\\p{L}/])', TIE = new RegExp(`(\\d) (?=${UNIT})`, 'gu'), LEAD = new RegExp(`^ (?=${UNIT})`, 'u');
const tie = (n: ReactNode): ReactNode => {
  if (typeof n === 'string') return n.replace(TIE, '$1\u00a0');
  if (Array.isArray(n)) { let end = false; return Children.map(n, c => { const out = typeof c === 'string' && end ? c.replace(LEAD, '\u00a0') : c; end = typeof c === 'number' || (typeof c === 'string' && /\d$/.test(c)); return tie(out); }); }
  if (isValidElement(n) && n.type === 'b') { const e = n as ReactElement<{ children?: ReactNode }>; return cloneElement(e, undefined, tie(e.props.children)); }
  return n;
};
export function Readout({ as: Tag = 'p', size = 'm', lines, busy, className, children, ...rest }: { /** Use h1 when it is the title of the page. */ as?: 'p' | 'h1' | 'h2' | 'div'; size?: 's' | 'm' | 'l' | 'xl'; /** Each entry becomes its own line. */ lines?: ReactNode[]; busy?: boolean } & HTMLAttributes<HTMLElement>) {
  return <Tag className={cx('sill-readout', className)} data-size={size} aria-busy={busy || undefined} {...rest}>{lines ? lines.map((l, i) => <Fragment key={i}>{i > 0 && <br />}<span>{tie(l)}</span></Fragment>) : busy ? <span>{tie(children)}</span> : tie(children)}</Tag>;
}
export function Stat({ label, value, note, ...rest }: { label: ReactNode; value: ReactNode; note?: ReactNode } & HTMLAttributes<HTMLDListElement>) {
  return <dl className="sill-stat" {...rest}><dt>{label}</dt><dd>{value}</dd>{note && <dd className="sill-stat-note">{note}</dd>}</dl>;
}

/* ------------------------------------------------------------------ actions */

interface ButtonLook { /** solid: the one thing this view is for. quiet: everything else. plain: the way out. alert: removes something. */ kind?: 'solid' | 'quiet' | 'plain' | 'alert'; size?: 's' | 'm' | 'l'; wide?: boolean; /** Already asked, about to do something that cannot be undone. */ confirm?: boolean }
type ButtonProps = ButtonLook & { icon?: IconName; busy?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>;
const look = ({ kind = 'quiet', size = 'm', wide, confirm }: ButtonLook) => ({ 'data-kind': kind === 'quiet' ? undefined : kind, 'data-size': size === 'm' ? undefined : size, 'data-wide': on(wide), 'data-confirm': on(confirm) });

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ kind, size, wide, confirm, icon, busy, className, children, type = 'button', onClick, ...rest }, ref) {
  return <button ref={ref} type={type} className={cx('sill-button', className)} {...look({ kind, size, wide, confirm })} aria-busy={busy || undefined} aria-disabled={busy || undefined} onClick={busy ? e => e.preventDefault() : onClick} {...rest}>{icon && <Icon name={icon} />}{children}</button>;
});
/** Round, icon only. The label is required because someone will hear it instead of seeing it. */
export const IconButton = forwardRef<HTMLButtonElement, Omit<ButtonProps, 'icon' | 'wide'> & { icon: IconName; label: string }>(function IconButton({ icon, label, kind, size, confirm, busy, className, type = 'button', ...rest }, ref) {
  return <button ref={ref} type={type} className={cx('sill-button', className)} {...look({ kind, size, confirm })} data-icon="" aria-label={label} aria-busy={busy || undefined} {...rest}><Icon name={icon} /></button>;
});
export const ButtonLink = forwardRef<HTMLAnchorElement, ButtonLook & { icon?: IconName } & AnchorHTMLAttributes<HTMLAnchorElement>>(function ButtonLink({ kind, size, wide, confirm, icon, className, children, ...rest }, ref) {
  return <a ref={ref} className={cx('sill-button', className)} {...look({ kind, size, wide, confirm })} {...rest}>{icon && <Icon name={icon} />}{children}</a>;
});
export const Buttons = ({ className, ...rest }: Div) => <div className={cx('sill-buttons', className)} {...rest} />;

/** A menu that opens from a button. Items are plain <button> or <a> elements, or <MenuItem>. */
export function Menu({ trigger, children }: { trigger: (props: { popoverTarget: string; style: CSSProperties; 'aria-haspopup': 'menu' }) => ReactNode; children: ReactNode }) {
  const id = 'm' + useId().replace(/[^\w-]/g, ''), anchor = '--' + id;
  return <>{trigger({ popoverTarget: id, style: { anchorName: anchor } as CSSProperties, 'aria-haspopup': 'menu' })}<div id={id} popover="auto" className="sill-menu" style={{ positionAnchor: anchor } as CSSProperties}>{children}</div></>;
}
export const MenuItem = ({ icon, alert, hint, children, ...rest }: { icon?: IconName; alert?: boolean; hint?: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) => <button type="button" data-alert={on(alert)} {...rest}>{icon && <Icon name={icon} />}{children}{hint && <small>{hint}</small>}</button>;

/* ------------------------------------------------------------------ choices */

type Check = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'> & { children?: ReactNode };
/** Takes effect at once. For something that waits for Save, use Checkbox. */
export const Switch = forwardRef<HTMLInputElement, Check>(function Switch({ children, className, ...rest }, ref) { const i = <input ref={ref} type="checkbox" role="switch" className={cx('sill-switch', className)} {...rest} />; return children ? <label className="sill-option" style={{ alignItems: 'center', justifyContent: 'space-between' }}><span>{children}</span>{i}</label> : i; });
export const Checkbox = forwardRef<HTMLInputElement, Check>(function Checkbox({ children, className, ...rest }, ref) { const i = <input ref={ref} type="checkbox" className={cx('sill-check', className)} {...rest} />; return children ? <label className="sill-option">{i}<span>{children}</span></label> : i; });
export const Radio = forwardRef<HTMLInputElement, Check>(function Radio({ children, className, ...rest }, ref) { const i = <input ref={ref} type="radio" className={cx('sill-radio', className)} {...rest} />; return children ? <label className="sill-option">{i}<span>{children}</span></label> : i; });

export interface Choice<T extends string> { value: T; label: ReactNode; icon?: IconName }
/** 2 to 5 choices that swap one view. */
export function Segments<T extends string>({ label, options, value, onChange, ...rest }: { label: string; options: Choice<T>[]; value: T; onChange: (v: T) => void } & Omit<HTMLAttributes<HTMLFieldSetElement>, 'onChange'>) {
  const name = useId();
  return <fieldset className="sill-segments" aria-label={label} {...rest}>{options.map(o => <label key={o.value}><input type="radio" name={name} value={o.value} checked={o.value === value} onChange={() => onChange(o.value)} />{o.icon && <Icon name={o.icon} />}{o.label}</label>)}</fieldset>;
}
export const Chip = ({ pressed, icon, className, children, ...rest }: { pressed?: boolean; icon?: IconName } & ButtonHTMLAttributes<HTMLButtonElement>) => <button type="button" className={cx('sill-chip', className)} aria-pressed={pressed} {...rest}>{icon && <Icon name={icon} />}{children}</button>;
export const Slider = forwardRef<HTMLInputElement, { label: string } & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>>(function Slider({ label, className, style, value, min = 0, max = 100, ...rest }, ref) {
  const v = value === undefined ? undefined : (Number(value) - Number(min)) / (Number(max) - Number(min) || 1);
  return <input ref={ref} type="range" aria-label={label} className={cx('sill-slider', className)} min={min} max={max} value={value} style={{ ...(v !== undefined && { '--v': v }), ...style } as CSSProperties} {...rest} />;
});
export function Stepper({ label, value, onChange, min = 0, max = Infinity, step = 1, format = n => n.toLocaleString() }: { label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; /** What to show for a value: n => `${n} kg` */ format?: (n: number) => string }) {
  const go = (by: number) => onChange(+Math.min(max, Math.max(min, value + by)).toFixed(6));
  return <div className="sill-stepper" role="group" aria-label={label}><button type="button" aria-label="Less" disabled={value <= min} onClick={() => go(-step)}><Icon name="minus" /></button><output aria-live="polite">{format(value)}</output><button type="button" aria-label="More" disabled={value >= max} onClick={() => go(step)}><Icon name="plus" /></button></div>;
}

/* ------------------------------------------------------------------ fields */

interface FieldText { label: ReactNode; /** Keep the label for screen readers only. For a search field beside a heading that already says it. */ hideLabel?: boolean; optional?: boolean; hint?: ReactNode; error?: ReactNode }
function useField(id: string | undefined, f: FieldText) { const auto = useId(), key = id ?? auto; return { id: key, wrap: (c: ReactNode) => <div className="sill-field" data-quiet={on(f.hideLabel)}><label htmlFor={key}>{f.label}{f.optional && <small>Optional</small>}</label>{c}{f.error ? <p className="sill-error" id={key + 'e'}><Icon name="error" />{f.error}</p> : f.hint ? <p className="sill-hint" id={key + 'h'}>{f.hint}</p> : null}</div>, aria: { id: key, 'aria-invalid': f.error ? true : undefined, 'aria-describedby': f.error ? key + 'e' : f.hint ? key + 'h' : undefined } as const }; }
export const Field = forwardRef<HTMLInputElement, FieldText & { icon?: IconName; suffix?: ReactNode } & InputHTMLAttributes<HTMLInputElement>>(function Field({ label, hideLabel, optional, hint, error, icon, suffix, className, id, ...rest }, ref) {
  const f = useField(id, { label, hideLabel, optional, hint, error }), i = <input ref={ref} className={cx('sill-input', className)} {...f.aria} {...rest} />;
  return f.wrap(icon || suffix ? <div className="sill-input-wrap">{icon && <Icon name={icon} />}{i}{suffix && <span className="sill-suffix">{suffix}</span>}</div> : i);
});
export const TextArea = forwardRef<HTMLTextAreaElement, FieldText & TextareaHTMLAttributes<HTMLTextAreaElement>>(function TextArea({ label, optional, hint, error, className, id, ...rest }, ref) { const f = useField(id, { label, optional, hint, error }); return f.wrap(<textarea ref={ref} className={cx('sill-input', className)} {...f.aria} {...rest} />); });
export const Select = forwardRef<HTMLSelectElement, FieldText & SelectHTMLAttributes<HTMLSelectElement>>(function Select({ label, optional, hint, error, className, id, children, ...rest }, ref) { const f = useField(id, { label, optional, hint, error }); return f.wrap(<span className="sill-select-wrap"><select ref={ref} className={cx('sill-input sill-select', className)} {...f.aria} {...rest}>{children}</select></span>); });

/** Where you say what you want. Enter sends, Shift+Enter starts a new line. */
export const Prompt = forwardRef<HTMLTextAreaElement, { onSend: (text: string) => void; onAttach?: () => void; busy?: boolean; onStop?: () => void } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onSubmit'>>(function Prompt({ onSend, onAttach, busy, onStop, placeholder = 'Ask or describe anything', className, ...rest }, ref) {
  const box = useRef<HTMLTextAreaElement>(null); useImperativeHandle(ref, () => box.current!);
  const submit = (e: FormEvent) => { e.preventDefault(); const t = box.current?.value.trim(); if (t && !busy) { onSend(t); if (rest.value === undefined && box.current) box.current.value = ''; } };
  return <form className={cx('sill-prompt', className)} onSubmit={submit}>{onAttach && <IconButton icon="plus" label="Add a file" kind="plain" onClick={onAttach} />}<textarea ref={box} rows={1} placeholder={placeholder} aria-label={placeholder} {...rest} />{busy && onStop ? <IconButton icon="pause" label="Stop" onClick={onStop} /> : <IconButton icon="arrow-up" label="Send" kind="solid" type="submit" busy={busy} />}</form>;
});

/* ------------------------------------------------------------------ lists */

export const List = ({ title, note, spaced, className, children, ...rest }: { title?: ReactNode; note?: ReactNode; spaced?: boolean } & Omit<HTMLAttributes<HTMLDivElement>, 'title'>) => <section>{title && <h2 className="sill-list-title">{title}</h2>}<div className={cx('sill-list', className)} data-spaced={on(spaced)} {...rest}>{children}</div>{note && <p className="sill-list-note">{note}</p>}</section>;
type RowProps = { icon?: IconName; object?: ObjectName; title: ReactNode; detail?: ReactNode; value?: ReactNode; /** The value is something to do, like Connect. */ action?: boolean; trailing?: ReactNode; href?: string; onClick?: () => void; /** Hide the chevron. */ plain?: boolean; label?: boolean };
export function Row({ icon, object, title, detail, value, action, trailing, href, onClick, plain, label }: RowProps) {
  const inside = <>{object ? <Object3D name={object} size={28} /> : icon ? <Icon name={icon} /> : null}<span className="sill-row-text">{title}{detail && <small>{detail}</small>}</span>{value !== undefined && <span className="sill-row-value" data-action={on(action)}>{value}</span>}{trailing}</>;
  const p = { className: 'sill-row', 'data-plain': on(plain) };
  return href ? <a {...p} href={href}>{inside}</a> : onClick ? <button type="button" {...p} onClick={onClick}>{inside}</button> : label ? <label {...p}>{inside}</label> : <div {...p}>{inside}</div>;
}
export interface Column<R> { key: string; label: string; /** Figures: lines up on the right. */ num?: boolean; /** On a phone this stays beside the name. */ main?: boolean; sort?: (a: R, b: R) => number; render?: (row: R) => ReactNode }
/** Rows of figures. Sorts by its headers, and on a phone each line becomes a small card. */
export function Table<R>({ label, columns, rows, rowKey, actions, foot, dense, initialSort }: { label: string; columns: Column<R>[]; rows: R[]; rowKey: (row: R) => string | number; /** Small buttons for one line. */ actions?: (row: R) => ReactNode; foot?: ReactNode; dense?: boolean; initialSort?: { key: string; down?: boolean } }) {
  const [sort, setSort] = useState(initialSort), by = columns.find(c => c.key === sort?.key)?.sort, list = by ? [...rows].sort((a, b) => (sort?.down ? -1 : 1) * by(a, b)) : rows;
  const cell = (c: Column<R>, r: R): ReactNode => (c.render ? c.render(r) : String((r as Record<string, unknown>)[c.key] ?? ''));
  return <div className="sill-table-wrap" data-stack="" tabIndex={0} role="group" aria-label={label}><table className="sill-table" data-dense={on(dense)}><thead><tr>
    {columns.map(c => <th key={c.key} data-num={on(c.num)} aria-sort={c.sort ? (sort?.key === c.key ? (sort.down ? 'descending' : 'ascending') : 'none') : undefined}>{c.sort ? <button type="button" className="sill-sort" onClick={() => setSort(s => ({ key: c.key, down: s?.key === c.key ? !s.down : !!c.num }))}>{c.label}</button> : c.label}</th>)}{actions && <th><span className="sill-visually-hidden">Actions</span></th>}</tr></thead>
    <tbody>{list.map(r => <tr key={rowKey(r)}>{columns.map((c, i) => <td key={c.key} data-num={on(c.num)} data-main={on(c.main)} data-label={i && !c.main ? c.label : undefined}>{cell(c, r)}</td>)}{actions && <td><Buttons>{actions(r)}</Buttons></td>}</tr>)}</tbody>{foot && <tfoot>{foot}</tfoot>}</table></div>;
}
/** Rows the size of real ones while a list loads. */
export const ListLoading = ({ rows = 3, label = 'Loading' }: { rows?: number; label?: string }) => <div className="sill-list" role="status" aria-label={label}>{Array.from({ length: rows }, (_, i) => <div key={i} className="sill-row" aria-busy="true" />)}</div>;
export const Filters = ({ className, ...rest }: Div) => <div className={cx('sill-filters', className)} {...rest} />;
export const Disclosure = ({ title, icon, object, children, ...rest }: { title: ReactNode; icon?: IconName; object?: ObjectName; children: ReactNode; open?: boolean; name?: string }) => <details className="sill-more" {...rest}><summary className="sill-row">{object ? <Object3D name={object} size={28} /> : icon ? <Icon name={icon} /> : null}<span className="sill-row-text">{title}</span></summary><div>{children}</div></details>;

/* ------------------------------------------------------------------ telling */

const STATE = { good: 'check-circle', caution: 'warning', alert: 'error', info: 'info' } as const satisfies Record<string, IconName>;
type State = keyof typeof STATE;
const stateLight = (s: State): LightName => (s === 'info' ? 'moon' : s);
/** Icon, word and color together. The word is required. */
export const Status = ({ state, boxed, children, ...rest }: { state: State; boxed?: boolean; children: ReactNode } & HTMLAttributes<HTMLSpanElement>) => <span className="sill-status" data-light={stateLight(state)} data-boxed={on(boxed)} {...rest}><Icon name={STATE[state]} />{children}</span>;
export const Notice = ({ state, title, actions, children, ...rest }: { state: State; title: ReactNode; actions?: ReactNode } & Omit<HTMLAttributes<HTMLDivElement>, 'title'>) => <div className="sill-notice" role={state === 'alert' ? 'alert' : 'status'} data-light={stateLight(state)} {...rest}><Icon name={STATE[state]} /><strong>{title}</strong>{children && <p>{children}</p>}{actions && <Buttons>{actions}</Buttons>}</div>;
export const Badge = (p: HTMLAttributes<HTMLSpanElement>) => <span className="sill-badge" {...p} />;
export const Progress = ({ value, label, note }: { value?: number; label: string; note?: ReactNode }) => { const bar = <progress className="sill-progress" value={value} max={1} aria-label={label} />; return note === undefined ? bar : <div className="sill-progress-line">{bar}{note}</div>; };
export const Ring = ({ value, size = 72, label, children }: { value: number; size?: number; label: string; children?: ReactNode }) => <div className="sill-ring" role="img" aria-label={label} style={{ '--v': Math.min(1, Math.max(0, value)), '--_s': `${size}px` } as CSSProperties}><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="32" /><circle cx="36" cy="36" r="32" pathLength={100} /></svg>{children}</div>;
export interface Step { text: ReactNode; state: 'done' | 'now' | 'next' | 'failed'; note?: string }
/** Shows the work while something is being done for the person. */
export const Steps = ({ steps }: { steps: Step[] }) => <ol className="sill-steps">{steps.map((s, i) => <li key={i} data-state={s.state} aria-current={s.state === 'now' ? 'step' : undefined}>{s.state !== 'now' && <Icon name={s.state === 'done' ? 'check' : s.state === 'failed' ? 'error' : 'clock'} label={s.state === 'done' ? 'Done' : s.state === 'failed' ? 'Failed' : 'Up next'} />}<span>{s.text}</span>{s.note && <time>{s.note}</time>}</li>)}</ol>;
export const Empty = ({ object, title, children, action }: { object: ObjectName; title: ReactNode; children?: ReactNode; action?: ReactNode }) => <div className="sill-empty"><Object3D name={object} size={112} glow />{<h2 className="sill-title-3">{title}</h2>}{children && <p>{children}</p>}{action}</div>;
export const Avatar = ({ name, src, light }: { name: string; src?: string; light?: LightName }) => <span className="sill-avatar" data-light={light} role="img" aria-label={name}>{src ? <img src={src} alt="" /> : name.split(/\s+/).map(w => w[0]).slice(0, 2).join('')}</span>;

export interface ChartProps { type?: 'bars' | 'line'; /** What it shows, for the title of the table and for screen readers. */ label: string; labels: string[]; /** One series. */ values?: (number | null)[]; /** Up to five, each named. */ series?: { name: string; values: (number | null)[] }[]; /** The one the sentence is about. */ lit?: number; target?: { name: string; value: number }; unit?: string; format?: (n: number) => string; height?: number }
/** Bars or lines. Say what they show in a readout above. */
/** A countdown that is still right after the phone was locked. `share` goes from 1 to 0, ready to be a light's level.
 *  const rest = useCountdown({ awake: true, onEnd }); rest.start(90); rest.add(30); rest.left; rest.share */
export function useCountdown({ onEnd, awake = false }: { onEnd?: () => void; /** Keep the screen on while it runs. */ awake?: boolean } = {}) {
  const idle = { left: 0, share: 0, running: false }, [now, set] = useState(idle), ref = useRef<Countdown | null>(null), end = useRef(onEnd);
  useEffect(() => { end.current = onEnd; }); useEffect(() => () => ref.current?.stop(), []);
  const stop = useCallback(() => { ref.current?.stop(); ref.current = null; set(idle); }, []);
  const start = useCallback((seconds: number) => { ref.current?.stop(); ref.current = countdown(seconds, { awake, tick: (left, share) => set({ left, share, running: left > 0 }), end: () => { ref.current = null; set(idle); end.current?.(); } }); }, [awake]);
  const add = useCallback((seconds: number) => ref.current?.add(seconds), []);
  return { ...now, start, stop, add };
}

export function Chart(o: ChartProps) {
  const ref = useRef<HTMLDivElement>(null), key = JSON.stringify(o);
  useEffect(() => { const c = drawChart(ref.current!, { type: 'bars', ...o }); return () => c.stop(); }, [key]);
  return <div ref={ref} />;
}

/* ------------------------------------------------------------------ overlays */

interface OverlayProps { open: boolean; onClose: () => void; title: ReactNode; children?: ReactNode }
function useModal(open: boolean) { const ref = useRef<HTMLDialogElement>(null); useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) { d.showModal(); (d.querySelector('.sill-dialog-actions > :is(button, a):not([data-confirm])') as HTMLElement | null)?.focus({ preventScroll: true }); } if (!open && d.open) d.close(); }, [open]); return ref; }
/** Asks one question. Reach for undo first; use this when there is no undo. Focus starts on the first action without `confirm`, so Enter never deletes. */
export function Dialog({ open, onClose, title, object, children, actions, must }: OverlayProps & { object?: ObjectName; actions: ReactNode; /** The person has to choose. */ must?: boolean }) {
  const ref = useModal(open), id = useId();
  return <dialog ref={ref} className="sill-dialog" aria-labelledby={id} data-must={on(must)} {...({ closedby: must ? 'closerequest' : 'any' } as object)} onClose={onClose}>{object && <Object3D name={object} size={88} glow />}<h2 id={id} className="sill-title-3">{title}</h2>{children && <p>{children}</p>}<div className="sill-dialog-actions">{actions}</div></dialog>;
}
export function Sheet({ open, onClose, title, children }: OverlayProps) {
  const ref = useModal(open), id = useId();
  return <dialog ref={ref} className="sill-sheet" aria-labelledby={id} {...({ closedby: 'any' } as object)} onClose={onClose}><span className="sill-grab" aria-hidden="true" /><header className="sill-sheet-head"><h2 id={id} className="sill-title-2">{title}</h2><IconButton icon="close" label="Close" size="s" onClick={() => ref.current?.close()} /></header>{children}</dialog>;
}

/* ------------------------------------------------------------------ layout */

export interface Place { href: string; label: string; icon: IconName; current?: boolean; onClick?: (e: React.MouseEvent) => void }
/** The bar at the bottom. Places on the left, the one thing to do on the right. It never moves. */
export const SillBar = ({ places, action, children, label = 'Main', fixed = true }: { places?: Place[]; action?: ReactNode; children?: ReactNode; label?: string; fixed?: boolean }) => <div className="sill-bar" data-static={on(!fixed)}>{places && <nav className="sill-glass" aria-label={label}>{places.map(p => <a key={p.href} href={p.href} aria-current={p.current ? 'page' : undefined} onClick={p.onClick}><Icon name={p.icon} />{p.label}</a>)}</nav>}{children}{action}</div>;
/** One live thing fills the screen, one card at a time sits over it, the sill stays put. */
export const Stage = ({ canvas, card, sill, className, ...rest }: { canvas: ReactNode; card?: ReactNode; sill?: ReactNode } & Div) => <main className={cx('sill-stage', className)} {...rest}><div className="sill-canvas">{canvas}</div>{card && <div className="sill-over">{card}</div>}{sill}</main>;
export const Page = ({ wide, className, ...rest }: { wide?: boolean } & Div) => <main className={cx('sill-page', className)} data-wide={on(wide)} {...rest} />;
export const Stack = ({ gap, className, ...rest }: { gap?: 2 | 4 | 6 | 8 } & Div) => <div className={cx('sill-stack', className)} data-gap={gap} {...rest} />;
export const Tiles = ({ min, className, style, ...rest }: { min?: number } & Div) => <div className={cx('sill-tiles', className)} style={{ ...(min && { '--tile': `${min}px` }), ...style } as CSSProperties} {...rest} />;
export const Strip = ({ className, ...rest }: Div) => <div className={cx('sill-strip', className)} tabIndex={0} {...rest} />;
