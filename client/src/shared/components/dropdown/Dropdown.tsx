import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { cn } from '../../lib/cn';
import styles from './dropdown.module.css';

export type DropdownOption = {
  value: string;
  label: ReactNode;
};

type Props = {
  value: string;
  options: DropdownOption[];
  onValueChange: (value: string) => void;
  'aria-label': string;
  /** Optional visible label before the trigger (e.g. “Holidays:”) */
  label?: ReactNode;
  /** Panel alignment relative to trigger */
  align?: 'start' | 'end';
  className?: string;
  /** Wrapper around trigger + panel (when `label` is set) */
  controlClassName?: string;
  triggerClassName?: string;
};

function useCloseOnOutsideAndEscape(
  open: boolean,
  setOpen: (v: boolean) => void,
  rootRef: RefObject<HTMLDivElement | null>,
) {
  useEffect(() => {
    if (!open) return;

    const onDocMouseDown = (e: MouseEvent) => {
      const el = rootRef.current;
      if (el && !el.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const onKey = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', onDocMouseDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocMouseDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, setOpen, rootRef]);
}

export function Dropdown({
  value,
  options,
  onValueChange,
  'aria-label': ariaLabel,
  label,
  align = 'start',
  className,
  controlClassName,
  triggerClassName,
}: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const labelId = useId();
  const listboxId = useId();

  useCloseOnOutsideAndEscape(open, setOpen, rootRef);

  const selected = options.find((o) => o.value === value);
  const display = selected?.label ?? value;

  const toggle = useCallback(() => setOpen((o) => !o), []);

  const onTriggerKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLButtonElement>) => {
      if (e.key === 'Escape') {
        if (open) {
          e.preventDefault();
          setOpen(false);
        }
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setOpen(true);
      }
    },
    [open],
  );

  const pick = useCallback(
    (v: string) => {
      onValueChange(v);
      setOpen(false);
    },
    [onValueChange],
  );

  const panel = open ? (
    <ul
      id={listboxId}
      className={cn(
        styles.panel,
        align === 'end' ? styles.panelEnd : styles.panelStart,
      )}
      role="listbox"
      aria-label={ariaLabel}
    >
      {options.map((o) => (
        <li key={o.value} className={styles.item} role="presentation">
          <button
            type="button"
            role="option"
            aria-selected={o.value === value}
            className={cn(
              styles.option,
              o.value === value && styles.optionSelected,
            )}
            onClick={() => pick(o.value)}
          >
            {o.label}
          </button>
        </li>
      ))}
    </ul>
  ) : null;

  const trigger = (
    <button
      type="button"
      className={cn(
        styles.trigger,
        open && styles.triggerOpen,
        triggerClassName,
      )}
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-controls={open ? listboxId : undefined}
      aria-label={label ? undefined : ariaLabel}
      aria-labelledby={label ? labelId : undefined}
      onClick={toggle}
      onKeyDown={onTriggerKeyDown}
    >
      <span className={styles.triggerText}>{display}</span>
      <span
        className={cn(styles.chevron, open && styles.chevronUp)}
        aria-hidden
      />
    </button>
  );

  if (label != null) {
    return (
      <div className={cn(styles.field, className)}>
        <span className={styles.labelText} id={labelId}>
          {label}
        </span>
        <div
          className={cn(styles.control, controlClassName)}
          ref={rootRef}
        >
          {trigger}
          {panel}
        </div>
      </div>
    );
  }

  return (
    <div className={cn(styles.rootOnly, className)} ref={rootRef}>
      {trigger}
      {panel}
    </div>
  );
}
