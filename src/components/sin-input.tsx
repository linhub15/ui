import { IconAlertCircle, IconCircleCheck, IconEye, IconEyeOff } from "@tabler/icons-react";
import { cn } from "cn";
import { useId, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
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
  onInvalid,
  onValidityChange,
  ref,
  required,
  value,
  ...props
}: SinInputProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const messageId = `${id}-message`;
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current!, []);
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(() => getDigits(String(defaultValue ?? "")));
  const [touched, setTouched] = useState(false);
  const [visible, setVisible] = useState(false);
  const digits = getDigits(String(isControlled ? value : internalValue));
  const complete = digits.length === 9;
  const valid = isValidSin(digits);
  const validationMessage = complete
    ? "Enter a SIN with a valid checksum."
    : "A SIN must contain exactly 9 digits.";
  const hasValue = digits.length > 0;
  const showStatus = complete || (touched && (required || hasValue));
  const invalid = showStatus && !valid;
  const nativeError = hasValue && !valid ? validationMessage : "";

  useLayoutEffect(() => {
    inputRef.current?.setCustomValidity(nativeError);
  }, [nativeError]);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const nextValue = getDigits(event.currentTarget.value);
    if (!isControlled) setInternalValue(nextValue);

    event.currentTarget.value = nextValue;
    onChange?.(event);

    if (nextValue.length === 9) {
      onValidityChange?.(isValidSin(nextValue));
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
          className="absolute inset-y-0 left-0 z-10 flex w-10 items-center justify-center rounded-l-(--ui-radius) text-ui-muted-foreground transition-colors focus-visible:ring-[3px] focus-visible:ring-ui-ring focus-visible:outline-none focus-visible:ring-inset enabled:hover:text-ui-foreground disabled:opacity-50"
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
          pattern="[0-9]*"
          autoComplete="off"
          maxLength={9}
          disabled={disabled}
          required={required}
          value={digits}
          ref={inputRef}
          aria-invalid={invalid || undefined}
          aria-describedby={
            [ariaDescribedBy, showStatus ? messageId : undefined].filter(Boolean).join(" ") ||
            undefined
          }
          className="ui-input px-10 tabular-nums"
          placeholder="123456789"
          onChange={handleChange}
          onBlur={(event) => {
            setTouched(true);
            onValidityChange?.(event.currentTarget.validity.valid);
            onBlur?.(event);
          }}
          onInvalid={(event) => {
            setTouched(true);
            onInvalid?.(event);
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
          {valid ? "Checksum valid" : validationMessage}
        </p>
      )}
    </div>
  );
}

export { SinInput };
export type { SinInputProps };
