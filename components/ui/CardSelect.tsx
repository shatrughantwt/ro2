"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type CardSelectOption = {
  value: string;
  label: string;
  description?: string;
  trailing?: ReactNode;
  preview?: ReactNode;
};

export function CardSelect({
  name,
  label,
  ariaLabel,
  value,
  defaultValue = "",
  placeholder,
  options,
  onValueChange,
  required = false,
  disabled = false,
  className = "",
}: {
  name?: string;
  label?: string;
  ariaLabel?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  options: CardSelectOption[];
  onValueChange?: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [innerValue, setInnerValue] = useState(value ?? defaultValue);
  const rootRef = useRef<HTMLDivElement>(null);
  const selectedValue = value ?? innerValue;
  const selected = options.find((option) => option.value === selectedValue);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div className={`app-card-select${open ? " is-open" : ""} ${className}`.trim()} ref={rootRef}>
      {name ? <input type="hidden" name={name} value={selectedValue} readOnly /> : null}
      {label ? <span className="app-card-select-label">{label}</span> : null}
      <button
        className="app-card-select-trigger"
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-required={required || undefined}
        aria-label={ariaLabel ? `${ariaLabel}: ${selected?.label ?? placeholder ?? "Select an option"}` : undefined}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{selected?.label ?? placeholder ?? "Select an option"}</span>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7.5 5 5 5-5" /></svg>
      </button>
      {open ? (
        <div className="app-card-select-popover" role="listbox" aria-label={ariaLabel ?? label ?? "Choose an option"}>
          {options.map((option) => (
            <button
              className="app-card-select-option"
              type="button"
              role="option"
              aria-selected={option.value === selectedValue}
              key={option.value}
              onClick={() => {
                setInnerValue(option.value);
                onValueChange?.(option.value);
                setOpen(false);
              }}
            >
              {option.preview ? <span className="app-card-select-preview">{option.preview}</span> : null}
              <span className="app-card-select-copy">
                <strong>{option.label}</strong>
                {option.description ? <small>{option.description}</small> : null}
              </span>
              {option.trailing ? <span className="app-card-select-trailing">{option.trailing}</span> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
