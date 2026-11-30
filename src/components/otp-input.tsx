import { OTPField } from "@base-ui/react/otp-field";
import { cn } from "cn";
import type * as React from "react";

type OtpInputProps = Omit<
  React.ComponentProps<typeof OTPField.Root>,
  "children" | "length" | "validationType"
> & {
  /** Number of characters in the code. Defaults to six. */
  length?: number;
  /** Number of slots per group. Omit to display all slots in one group. */
  groupSize?: number;
  /** Defaults to numeric. Use alphanumeric-insensitive to normalize letters to uppercase. */
  validationType?: OTPField.Root.ValidationType | "alphanumeric-insensitive";
};

function OtpInput({
  "aria-invalid": ariaInvalid,
  className,
  length = 6,
  groupSize = length,
  validationType = "numeric",
  normalizeValue,
  ...props
}: OtpInputProps) {
  const slots = Number.isInteger(length) && length > 0 ? length : 0;
  const slotsPerGroup = Number.isInteger(groupSize) && groupSize > 0 ? groupSize : slots || 1;
  const caseInsensitive = validationType === "alphanumeric-insensitive";
  const normalizeCode = caseInsensitive
    ? (value: string) => {
        const uppercase = value.toUpperCase();
        return normalizeValue?.(uppercase).toUpperCase() ?? uppercase;
      }
    : normalizeValue;

  return (
    <OTPField.Root
      data-slot="otp-input"
      length={length}
      validationType={caseInsensitive ? "alphanumeric" : validationType}
      normalizeValue={normalizeCode}
      aria-invalid={ariaInvalid}
      className={
        typeof className === "function"
          ? (state) => cn("ui-otp-input", className(state))
          : cn("ui-otp-input", className)
      }
      {...props}
    >
      {Array.from({ length: Math.ceil(slots / slotsPerGroup) }, (_, group) => {
        const start = group * slotsPerGroup;
        const count = Math.min(slotsPerGroup, slots - start);

        return (
          <div key={start} className="ui-otp-input-group">
            {Array.from({ length: count }, (_, offset) => {
              const index = start + offset;

              return (
                <OTPField.Input
                  key={index}
                  data-slot="otp-input-slot"
                  className="ui-otp-input-slot"
                  autoCapitalize="off"
                  aria-label={index > 0 ? `Character ${index + 1} of ${slots}` : undefined}
                  aria-invalid={ariaInvalid}
                />
              );
            })}
          </div>
        );
      })}
    </OTPField.Root>
  );
}

export { OtpInput };
export type { OtpInputProps };
