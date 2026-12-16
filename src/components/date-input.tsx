import { Combobox } from "@base-ui/react/combobox";
import { Temporal } from "@js-temporal/polyfill";
import { cn } from "cn";
import { useEffect, useId, useRef, useState } from "react";

import { TextInput } from "./text-input";

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
].map((name, index) => ({ name, label: name.slice(0, 3), value: index + 1 }));
const passwordManagerIgnore = {
  "data-1p-ignore": "true",
  "data-bwignore": "true",
  "data-form-type": "other",
};

type DateParts = { year: string; month: string; day: string };

type DateInputProps = {
  name?: string;
  className?: string;
  required?: boolean;
  disabled?: boolean;
  /** ID of the form field's validation message for the invalid control. */
  errorMessageId?: string;
  /** Opt in to birthdate autofill with "bday". Defaults to "off". */
  autoComplete?: "bday" | "off";
  /** An ISO calendar date, or null for an empty picker. Supports years 0000 through 9999. */
  value: Temporal.PlainDate | null;
  /** Receives a complete date, or null when the input becomes incomplete or invalid. */
  onValueChange: (value: Temporal.PlainDate | null) => void;
  /** Reports the first visible date error, or null when there is none. */
  onValidationChange?: (error: string | null) => void;
};

function getParts(value: Temporal.PlainDate | null): DateParts {
  const date = value?.withCalendar("iso8601");
  return {
    year: date ? String(date.year).padStart(4, "0") : "",
    month: date ? (months[date.month - 1]?.label ?? "") : "",
    day: date ? String(date.day) : "",
  };
}

function matchesMonthNumber(month: number, query: string) {
  const number = String(month);
  return query === number || query === number.padStart(2, "0");
}

function findMonth(text: string) {
  const query = text.trim().toLowerCase();
  return months.find(
    ({ name, label, value }) =>
      name.toLowerCase() === query ||
      label.toLowerCase() === query ||
      matchesMonthNumber(value, query),
  );
}

function getMonth({ year, month }: DateParts) {
  const monthNumber = findMonth(month)?.value;
  if (!/^\d{4}$/.test(year) || monthNumber === undefined) return null;
  return new Temporal.PlainDate(Number(year), monthNumber, 1);
}

function getDate(parts: DateParts) {
  const month = getMonth(parts);
  const day = Number(parts.day);
  if (!month || !Number.isInteger(day) || day < 1 || day > month.daysInMonth) return null;
  return month.with({ day });
}

function MonthOptions() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ top: false, bottom: false });

  useEffect(() => {
    const scroll = scrollRef.current;
    const content = contentRef.current;
    if (!scroll || !content) return;

    const updateEdges = () => {
      const top = scroll.scrollTop > 1;
      const bottom = scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop > 1;
      setEdges((previous) =>
        previous.top === top && previous.bottom === bottom ? previous : { top, bottom },
      );
    };

    const resize = new ResizeObserver(updateEdges);
    resize.observe(scroll);
    resize.observe(content);
    scroll.addEventListener("scroll", updateEdges, { passive: true });
    updateEdges();
    return () => {
      resize.disconnect();
      scroll.removeEventListener("scroll", updateEdges);
    };
  }, []);

  const fadeClass =
    "pointer-events-none absolute inset-x-0 h-12 from-ui-background/80 to-transparent";

  return (
    <Combobox.Popup className="relative min-w-24 overflow-hidden rounded-(--ui-radius) border border-ui-border bg-ui-background text-sm text-ui-foreground shadow-md">
      <div
        ref={scrollRef}
        className="max-h-[min(16rem,calc(var(--available-height)-2px))] scroll-py-12 [scrollbar-width:thin] [scrollbar-color:var(--ui-border)_transparent] overflow-y-auto"
      >
        <div ref={contentRef} className="p-1">
          <Combobox.Empty>
            <span className="block px-2 py-1.5 text-ui-muted-foreground">No matching month</span>
          </Combobox.Empty>
          <Combobox.List>
            {(item: (typeof months)[number]) => (
              <Combobox.Item
                key={item.value}
                value={item}
                className="ui-pressable cursor-default rounded-md px-2 py-1.5 data-highlighted:bg-ui-muted data-selected:font-semibold"
              >
                {item.label}
              </Combobox.Item>
            )}
          </Combobox.List>
        </div>
      </div>
      {edges.top && <div aria-hidden="true" className={cn(fadeClass, "top-0 bg-linear-to-b")} />}
      {edges.bottom && (
        <div aria-hidden="true" className={cn(fadeClass, "bottom-0 bg-linear-to-t")} />
      )}
    </Combobox.Popup>
  );
}

function DateInput({
  autoComplete = "off",
  className,
  disabled,
  errorMessageId,
  name,
  onValidationChange,
  onValueChange,
  required,
  value,
}: DateInputProps) {
  const id = useId();
  const source = value?.toString() ?? null;
  const [monthTouched, setMonthTouched] = useState(false);
  const [draft, setDraft] = useState(() => ({ source, published: source, parts: getParts(value) }));
  // Retain partial edits when the caller echoes the value we just published.
  const parts =
    source === draft.source || source === draft.published ? draft.parts : getParts(value);
  if (source !== draft.source) {
    setDraft({ source, published: source, parts });
  }

  function updateParts(next: DateParts) {
    const date = getDate(next);
    const published = date?.toString() ?? null;
    setDraft({ source, published, parts: next });
    if (published !== source) onValueChange(date);
  }

  const month = findMonth(parts.month);
  const invalidMonth = parts.month !== "" && !month;
  const monthError = "Enter a month from Jan to Dec or 1 to 12.";
  const showMonthError = monthTouched && invalidMonth;
  const date = getDate(parts);
  const maxDay = getMonth(parts)?.daysInMonth ?? 31;
  const invalidDay =
    parts.day !== "" &&
    (!Number.isInteger(Number(parts.day)) || Number(parts.day) < 1 || Number(parts.day) > maxDay);
  const dayError = invalidDay ? `Enter a day from 1 to ${maxDay}.` : null;
  const validationError = showMonthError ? monthError : dayError;
  const completeRequired = required || Boolean(parts.year || parts.month || parts.day);
  const birthdayAutofill = autoComplete === "bday";
  const ignoreAutofill = birthdayAutofill ? undefined : passwordManagerIgnore;

  useEffect(() => {
    onValidationChange?.(validationError);
  }, [onValidationChange, validationError]);

  return (
    <div
      className={cn("flex w-fit max-w-full min-w-0 gap-2 text-ui-foreground", className)}
      data-slot="date-input"
    >
      <TextInput
        {...ignoreAutofill}
        id={`${id}-year`}
        aria-label="Year"
        autoComplete={birthdayAutofill ? "bday-year" : "off"}
        className="w-[calc(4ch+1.5rem+2px)] text-center tabular-nums"
        disabled={disabled}
        inputMode="numeric"
        maxLength={4}
        pattern="[0-9]{4}"
        placeholder="Year"
        required={completeRequired}
        value={parts.year}
        onChange={(event) => updateParts({ ...parts, year: event.currentTarget.value })}
      />
      <div className="w-17 min-w-0">
        <Combobox.Root
          autoComplete="off"
          items={months}
          itemToStringLabel={(item) => item.label}
          itemToStringValue={(item) => String(item.value)}
          filter={(item, text) => {
            const query = text.trim().toLowerCase();
            return (
              item.name.toLowerCase().startsWith(query) || matchesMonthNumber(item.value, query)
            );
          }}
          value={month ?? null}
          inputValue={parts.month}
          disabled={disabled}
          autoHighlight
          openOnInputClick
          onInputValueChange={(text, details) => {
            if (details.reason === "input-change") updateParts({ ...parts, month: text });
          }}
          onValueChange={(item, details) => {
            if (details.reason === "item-press" && item)
              updateParts({ ...parts, month: item.label });
          }}
        >
          <Combobox.Input
            {...ignoreAutofill}
            id={`${id}-month`}
            aria-label="Month"
            autoComplete={birthdayAutofill ? "bday-month" : "off"}
            className="px-2 text-center"
            render={<TextInput />}
            placeholder="Month"
            required={completeRequired}
            aria-invalid={showMonthError || undefined}
            aria-describedby={showMonthError ? errorMessageId : undefined}
            ref={(input) => {
              input?.setCustomValidity(invalidMonth ? monthError : "");
            }}
            onBlur={() => {
              setMonthTouched(true);
              if (month && parts.month !== month.label)
                updateParts({ ...parts, month: month.label });
            }}
            onInvalid={() => setMonthTouched(true)}
          />
          <Combobox.Portal>
            <Combobox.Positioner align="start" sideOffset={4} className="z-50">
              <MonthOptions />
            </Combobox.Positioner>
          </Combobox.Portal>
        </Combobox.Root>
      </div>
      <div className="w-15 min-w-0">
        <TextInput
          {...ignoreAutofill}
          id={`${id}-day`}
          aria-label="Day"
          autoComplete={birthdayAutofill ? "bday-day" : "off"}
          className="[appearance:textfield] text-center [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          disabled={disabled}
          type="number"
          inputMode="numeric"
          min={1}
          max={maxDay}
          placeholder="Day"
          required={completeRequired}
          value={parts.day}
          aria-invalid={invalidDay || undefined}
          aria-describedby={invalidDay && !showMonthError ? errorMessageId : undefined}
          onChange={(event) => updateParts({ ...parts, day: event.currentTarget.value })}
        />
      </div>
      {name && <input type="hidden" name={name} value={date?.toString() ?? ""} />}
    </div>
  );
}

export { DateInput };
export type { DateInputProps };
