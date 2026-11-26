import { cn } from "cn";
import { useId, useState } from "react";
import type * as React from "react";

import { getBirthdateAge, getBirthdateBounds } from "./birthdate-input.utils";

type BirthdateInputProps = Omit<
  React.ComponentProps<"input">,
  "children" | "defaultValue" | "max" | "min" | "onChange" | "type" | "value"
> & {
  /** Marks the field invalid and overrides the built-in validation message when nonempty. */
  errorMessage?: string;
  label?: string;
  /** An ISO calendar date (YYYY-MM-DD), or an empty string. */
  value: string;
  /** Called with a valid date aged 0 to 130, or an empty string for cleared or invalid input. */
  onValueChange: (value: string) => void;
};

function BirthdateInput({
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  className,
  disabled,
  errorMessage,
  id: providedId,
  label = "Birthdate",
  name = "birthdate",
  onBlur,
  onValueChange,
  required,
  value,
  ...props
}: BirthdateInputProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const messageId = `${id}-message`;
  const ageId = `${id}-age`;
  // Keep invalid edits visible for correction without publishing an invalid value.
  const [invalidDraft, setInvalidDraft] = useState<{ source: string; value: string } | null>(null);
  const [previousValue, setPreviousValue] = useState(value);
  if (previousValue !== value) {
    setPreviousValue(value);
    setInvalidDraft(null);
  }
  const [touched, setTouched] = useState(false);
  const draft = invalidDraft?.source === value ? invalidDraft : null;
  const displayedValue = draft?.value ?? value;
  const today = new Date();
  const { min, max } = getBirthdateBounds(today);
  const age = getBirthdateAge(displayedValue, today);
  const invalid =
    Boolean(errorMessage) ||
    draft !== null ||
    (displayedValue !== "" && age === null) ||
    (touched && required && displayedValue === "");
  const message =
    displayedValue > max
      ? "Birthdate cannot be in the future."
      : displayedValue && displayedValue < min
        ? "Age must be 130 or younger."
        : "Enter a complete, valid birthdate.";

  return (
    <div data-slot="birthdate-input" className={cn("grid w-full gap-2", className)}>
      <label className="text-sm font-medium text-ui-foreground" htmlFor={id}>
        {label}
        {required && (
          <span className="ml-1 text-ui-destructive" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div className="relative flex h-10 w-full rounded-(--ui-radius) border border-ui-input bg-ui-background text-sm shadow-xs transition-[border-color,box-shadow] focus-within:border-ui-ring focus-within:ring-[3px] focus-within:ring-ui-ring/25 has-disabled:opacity-50 has-aria-invalid:border-ui-destructive has-aria-invalid:ring-[3px] has-aria-invalid:ring-ui-destructive/20">
        <input
          {...props}
          id={id}
          name={name}
          type="date"
          autoComplete={props.autoComplete ?? "bday"}
          min={min}
          max={max}
          required={required}
          disabled={disabled}
          value={displayedValue}
          aria-invalid={invalid || ariaInvalid || undefined}
          aria-describedby={
            [ariaDescribedBy, age !== null ? ageId : undefined, invalid ? messageId : undefined]
              .filter(Boolean)
              .join(" ") || undefined
          }
          className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2 text-base font-normal text-ui-foreground tabular-nums outline-none disabled:cursor-not-allowed"
          onChange={(event) => {
            const input = event.currentTarget;
            const nextValue = input.value;
            if (
              input.validity.badInput ||
              (nextValue !== "" && getBirthdateAge(nextValue) === null)
            ) {
              // Preserve the edit when the parent accepts the cleared controlled value.
              setPreviousValue("");
              setInvalidDraft({ source: "", value: nextValue });
              onValueChange("");
              return;
            }
            setInvalidDraft(null);
            onValueChange(nextValue);
          }}
          onBlur={(event) => {
            setTouched(true);
            onBlur?.(event);
          }}
        />
        {age !== null && (
          <span
            id={ageId}
            className="pointer-events-none absolute inset-y-1 right-10 flex items-center bg-ui-background pl-2 text-ui-muted-foreground tabular-nums"
            role="status"
          >
            Age {age}
          </span>
        )}
      </div>
      {invalid && (
        <p id={messageId} className="m-0 text-xs text-ui-destructive" role="alert">
          {errorMessage || message}
        </p>
      )}
    </div>
  );
}

export { BirthdateInput };
export type { BirthdateInputProps };
