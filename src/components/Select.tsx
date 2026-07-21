import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
}

interface SelectProps<T extends string> {
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  /** Render values in font-mono (codes, currencies). */
  mono?: boolean;
  /** Header/filter variant: text-xs, tighter padding, auto width. */
  compact?: boolean;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
}

/** Custom dropdown styled exactly like the text inputs — use this for EVERY
    dropdown instead of a native <select> (native pickers break the visual system).
    The popover renders in a body portal with fixed positioning so it overlays
    scroll containers (modals!) instead of stretching them, and flips upward when
    there is no room below. Keyboard: Enter/Space/↓ open, ↑↓ move, Enter select, Esc close. */
export function Select<T extends string>({ value, options, onChange, mono, compact, disabled, className = '', 'aria-label': ariaLabel }: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [pos, setPos] = useState<{ left: number; top: number; width: number } | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const popRef = useRef<HTMLDivElement | null>(null);
  const selected = options.find((o) => o.value === value) ?? null;

  /* Position the portal popover under (or above) the trigger; follow scroll/resize. */
  useLayoutEffect(() => {
    if (!open) { setPos(null); return; }
    const place = () => {
      const r = btnRef.current?.getBoundingClientRect();
      if (!r) return;
      const h = popRef.current?.offsetHeight ?? 0;
      const spaceBelow = window.innerHeight - r.bottom;
      const top = spaceBelow >= h + 8 || spaceBelow >= r.top
        ? r.bottom + 4
        : Math.max(8, r.top - h - 4);
      setPos({ left: r.left, top, width: r.width });
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true); // capture: any ancestor scroll
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open, options.length]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!btnRef.current?.contains(t) && !popRef.current?.contains(t)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  useEffect(() => {
    if (open) {
      const idx = options.findIndex((o) => o.value === value);
      setHighlight(idx < 0 ? 0 : idx);
    }
  }, [open, options, value]);

  useEffect(() => {
    if (!open) return;
    popRef.current?.children[highlight]?.scrollIntoView({ block: 'nearest' });
  }, [open, highlight]);

  const pick = (v: T) => {
    onChange(v);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (!open && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown')) {
      e.preventDefault();
      setOpen(true);
      return;
    }
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setHighlight((h) => Math.min(options.length - 1, h + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHighlight((h) => Math.max(0, h - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); const o = options[highlight]; if (o) pick(o.value); }
    else if (e.key === 'Tab') setOpen(false);
  };

  return (
    <div className={`${compact ? 'inline-block' : 'block w-full'} ${className}`}>
      <button
        ref={btnRef}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={onKeyDown}
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] border bg-white text-left outline-none ${
          compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-1.5 text-[13px]'
        } ${
          open ? 'border-accent ring-3 ring-accent/15' : 'border-mist-200'
        } ${disabled ? 'cursor-default bg-mist-50 text-mist-400' : 'focus:border-accent focus:ring-3 focus:ring-accent/15'}`}
      >
        <span className={`truncate ${mono ? 'font-mono' : ''} ${selected ? '' : 'text-mist-400'}`}>{selected?.label ?? '—'}</span>
        <span className={`flex-none text-[9px] text-mist-400 transition-transform ${open ? 'rotate-180' : ''}`}>▼</span>
      </button>
      {open && createPortal(
        <div
          ref={popRef}
          role="listbox"
          style={{
            position: 'fixed',
            left: pos?.left ?? 0,
            top: pos?.top ?? 0,
            width: pos?.width ?? undefined,
            visibility: pos ? 'visible' : 'hidden',
          }}
          className="z-[60] max-h-56 overflow-auto rounded-[10px] border border-mist-200 bg-white p-1 shadow-pop"
        >
          {options.map((o, i) => {
            const isSel = o.value === value;
            return (
              <button
                key={o.value}
                type="button"
                role="option"
                aria-selected={isSel}
                onMouseEnter={() => setHighlight(i)}
                onClick={(e) => {
                  e.preventDefault();
                  pick(o.value);
                }}
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] border-0 px-2.5 py-1.5 text-left ${
                  compact ? 'text-xs' : 'text-[12.5px]'
                } ${i === highlight ? 'bg-primary-50' : 'bg-transparent'} ${isSel ? 'font-medium text-primary' : 'text-ink'}`}
              >
                <span className={`truncate ${mono ? 'font-mono' : ''}`}>{o.label}</span>
                {isSel && <span className="flex-none text-[10px] text-primary">✓</span>}
              </button>
            );
          })}
        </div>,
        document.body,
      )}
    </div>
  );
}

/** Shorthand for string-only option lists: opts(['a','b']) or opts({a:'Label A'}). */
export function opts<T extends string>(source: readonly T[] | Record<T, string>): SelectOption<T>[] {
  return Array.isArray(source)
    ? source.map((v) => ({ value: v, label: v }))
    : (Object.entries(source) as [T, string][]).map(([value, label]) => ({ value, label }));
}
