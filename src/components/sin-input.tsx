import { IconAlertCircle, IconCircleCheck, IconEye, IconEyeOff } from "@tabler/icons-react";
import { cn } from "cn";
import { useId, useState } from "react";
import type * as React from "react";

type SinInputProps = Omit<
  React.ComponentProps<"input">,
  "children" | "inputMode" | "maxLength" | "pattern" | "type"
> & {
  label?: string;
  onValidityChange?: (valid: boolean) => void;
};

function getDigits(value: string) {
  return value.replace(/\D/g, "").slice(0, 9);
}

function formatSin(value: string) {
  return getDigits(value).replace(/(\d{3})(?=\d)/g, "$1 ");
}

function isValidSin(value: string) {
  const digits = getDigits(value);

  if (digits.length !== 9) return false;

  const checksum = [...digits].reduce((sum, character, index) => {
    let digit = Number(character);
    if (index % 2 === 1) digit *= 2;
    return sum + (digit > 9 ? digit - 9 : digit);
  }, 0);

  return checksum % 10 === 0;
}

function SinInput({
  "aria-describedby": ariaDescribedBy,
  className,
  defaultValue,
  disabled,
  id: providedId,
  label = "Social Insurance Number (SIN)",
  name = "sin",
  onBlur,
  onChange,
  onValidityChange,
  required,
  value,
  ...props
}: SinInputProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const messageId = `${id}-message`;
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(() => formatSin(String(defaultValue ?? "")));
  const [touched, setTouched] = useState(false);
  const [visible, setVisible] = useState(false);
  const displayValue = formatSin(String(isControlled ? value : internalValue));
  const digits = getDigits(displayValue);
  const complete = digits.length === 9;
  const valid = complete && isValidSin(digits);
  const showStatus = touched || complete;
  const invalid = showStatus && !valid;

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const formatted = formatSin(event.currentTarget.value);
    if (!isControlled) setInternalValue(formatted);

    event.currentTarget.value = formatted;
    onChange?.(event);

    if (getDigits(formatted).length === 9) {
      onValidityChange?.(isValidSin(formatted));
    }
  }

  return (
    <div data-slot="sin-input" className={cn("grid w-full gap-2", className)}>
      <label className="text-sm font-medium text-ui-foreground" htmlFor={id}>
        {label}
        {required && (
          <span className="ml-1 text-ui-destructive" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div className="relative">
        <button
          type="button"
          className="absolute inset-y-0 left-0 z-10 flex w-10 items-center justify-center rounded-l-(--ui-radius) text-ui-muted-foreground transition-colors focus-visible:ring-[3px] focus-visible:ring-ui-ring/25 focus-visible:outline-none focus-visible:ring-inset enabled:hover:text-ui-foreground disabled:opacity-50"
          aria-label={visible ? "Hide SIN" : "Show SIN"}
          aria-pressed={visible}
          disabled={disabled}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? <IconEyeOff size={18} /> : <IconEye size={18} />}
        </button>
        <input
          {...props}
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          inputMode="numeric"
          pattern="[0-9 ]*"
          autoComplete="off"
          maxLength={11}
          disabled={disabled}
          required={required}
          value={displayValue}
          aria-invalid={invalid || undefined}
          aria-describedby={
            [ariaDescribedBy, showStatus ? messageId : undefined].filter(Boolean).join(" ") ||
            undefined
          }
          className="flex h-10 w-full rounded-(--ui-radius) border border-ui-input bg-ui-background py-2 pr-10 pl-10 text-sm tracking-[0.12em] text-ui-foreground tabular-nums shadow-xs transition-[border-color,box-shadow] outline-none placeholder:tracking-normal placeholder:text-ui-muted-foreground focus-visible:border-ui-ring focus-visible:ring-[3px] focus-visible:ring-ui-ring/25 disabled:opacity-50 aria-invalid:border-ui-destructive aria-invalid:ring-[3px] aria-invalid:ring-ui-destructive/20"
          placeholder="123 456 789"
          onChange={handleChange}
          onBlur={(event) => {
            setTouched(true);
            onValidityChange?.(isValidSin(event.currentTarget.value));
            onBlur?.(event);
          }}
        />
        {showStatus && (
          <span
            className={cn(
              "pointer-events-none absolute inset-y-0 right-3 flex items-center",
              valid ? "text-emerald-600" : "text-ui-destructive",
            )}
            aria-hidden="true"
          >
            {valid ? <IconCircleCheck size={18} /> : <IconAlertCircle size={18} />}
          </span>
        )}
      </div>
      {showStatus && (
        <p
          id={messageId}
          className={cn("m-0 text-xs", valid ? "text-emerald-700" : "text-ui-destructive")}
          role={invalid ? "alert" : "status"}
        >
          {valid
            ? "Checksum valid"
            : complete
              ? "Enter a SIN with a valid checksum."
              : "A SIN must contain exactly 9 digits."}
        </p>
      )}
    </div>
  );
}

export { SinInput };
export type { SinInputProps };
