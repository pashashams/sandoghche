"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";
import { formatMoney, toLatinDigits, toPersianDigits } from "@/lib/format";

export function Input({
  label,
  hint,
  error,
  className,
  id,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  hint?: string;
  error?: string;
}) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-caption font-medium text-ink-muted">
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={cn(
          "h-11 w-full rounded-md border bg-surface px-3 text-body text-ink",
          "placeholder:text-ink-faint focus:outline-none",
          error ? "border-debit" : "border-border-strong",
          className,
        )}
        {...rest}
      />
      {error ? (
        <p className="text-caption text-debit">{error}</p>
      ) : hint ? (
        <p className="text-caption text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
}

/**
 * Amount input (docs 002 §4): Latin numeric entry, live Persian read-back, quick
 * chips, and min/max validation. Stores the value as a plain digit string; the
 * page converts to an integer base unit when (later) sending intent to the BFF.
 */
export function AmountInput({
  label,
  value,
  onValueChange,
  chips = [],
  min,
  max,
  error,
  unit = "تومان",
}: {
  label: string;
  /** Latin digit string (Toman). */
  value: string;
  onValueChange: (next: string) => void;
  chips?: { label: string; value: string }[];
  min?: number;
  max?: number;
  error?: string;
  unit?: string;
}) {
  const numeric = Number(value || "0");
  const rangeError =
    !error && value !== ""
      ? min !== undefined && numeric < min
        ? `حداقل مبلغ ${toPersianDigits(min.toLocaleString("en-US"))} ${unit} است.`
        : max !== undefined && numeric > max
          ? `حداکثر مبلغ ${toPersianDigits(max.toLocaleString("en-US"))} ${unit} است.`
          : undefined
      : undefined;
  const shownError = error ?? rangeError;

  const readback =
    value === "" ? "" : `${formatMoney(numeric * 10).value} ${unit}`;

  return (
    <div className="flex flex-col gap-2">
      <Input
        label={label}
        inputMode="numeric"
        dir="ltr"
        className="nums text-left"
        value={value}
        onChange={(e) => onValueChange(toLatinDigits(e.target.value).replace(/[^0-9]/g, ""))}
        placeholder="۰"
        error={shownError}
      />
      {readback && (
        <p className="text-caption text-ink-muted" aria-live="polite">
          <bdi dir="ltr" className="nums font-medium text-ink">
            {readback}
          </bdi>
        </p>
      )}
      {chips.length > 0 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {chips.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => onValueChange(c.value)}
              className="shrink-0 rounded-full border border-border-strong bg-surface px-3 py-1.5 text-caption text-ink hover:bg-surface-sunken"
            >
              {c.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
