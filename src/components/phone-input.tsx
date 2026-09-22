import { cn } from "cn";
import { useId, useState } from "react";
import type * as React from "react";

const countries = [
  { code: "CA", name: "Canada", flag: "🇨🇦", dialCode: "+1", maxLength: 10 },
  { code: "US", name: "United States", flag: "🇺🇸", dialCode: "+1", maxLength: 10 },
  { code: "MX", name: "Mexico", flag: "🇲🇽", dialCode: "+52", maxLength: 10 },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧", dialCode: "+44", maxLength: 11 },
  { code: "FR", name: "France", flag: "🇫🇷", dialCode: "+33", maxLength: 9 },
  { code: "DE", name: "Germany", flag: "🇩🇪", dialCode: "+49", maxLength: 11 },
  { code: "IT", name: "Italy", flag: "🇮🇹", dialCode: "+39", maxLength: 11 },
  { code: "ES", name: "Spain", flag: "🇪🇸", dialCode: "+34", maxLength: 9 },
  { code: "NL", name: "Netherlands", flag: "🇳🇱", dialCode: "+31", maxLength: 9 },
  { code: "BE", name: "Belgium", flag: "🇧🇪", dialCode: "+32", maxLength: 9 },
  { code: "CH", name: "Switzerland", flag: "🇨🇭", dialCode: "+41", maxLength: 9 },
  { code: "AT", name: "Austria", flag: "🇦🇹", dialCode: "+43", maxLength: 10 },
  { code: "SE", name: "Sweden", flag: "🇸🇪", dialCode: "+46", maxLength: 9 },
  { code: "NO", name: "Norway", flag: "🇳🇴", dialCode: "+47", maxLength: 8 },
  { code: "DK", name: "Denmark", flag: "🇩🇰", dialCode: "+45", maxLength: 8 },
  { code: "FI", name: "Finland", flag: "🇫🇮", dialCode: "+358", maxLength: 10 },
  { code: "IE", name: "Ireland", flag: "🇮🇪", dialCode: "+353", maxLength: 9 },
  { code: "PT", name: "Portugal", flag: "🇵🇹", dialCode: "+351", maxLength: 9 },
  { code: "PL", name: "Poland", flag: "🇵🇱", dialCode: "+48", maxLength: 9 },
  { code: "CN", name: "China", flag: "🇨🇳", dialCode: "+86", maxLength: 11 },
  { code: "JP", name: "Japan", flag: "🇯🇵", dialCode: "+81", maxLength: 10 },
  { code: "KR", name: "South Korea", flag: "🇰🇷", dialCode: "+82", maxLength: 10 },
  { code: "TW", name: "Taiwan", flag: "🇹🇼", dialCode: "+886", maxLength: 9 },
  { code: "HK", name: "Hong Kong", flag: "🇭🇰", dialCode: "+852", maxLength: 8 },
  { code: "PH", name: "Philippines", flag: "🇵🇭", dialCode: "+63", maxLength: 10 },
  { code: "IN", name: "India", flag: "🇮🇳", dialCode: "+91", maxLength: 10 },
] as const;

type CountryCode = (typeof countries)[number]["code"];

type PhoneInputProps = Omit<
  React.ComponentProps<"input">,
  "children" | "inputMode" | "maxLength" | "pattern" | "type"
> & {
  country?: CountryCode;
  countryCode?: boolean;
  defaultCountry?: CountryCode;
  label?: string;
  onCountryChange?: (country: CountryCode) => void;
  onValueChange?: (value: string) => void;
};

function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

function findCountry(code: CountryCode) {
  return countries.find((country) => country.code === code) ?? countries[0];
}

function inferCountry(value: string, preferredCountry: (typeof countries)[number]) {
  if (!value.trim().startsWith("+")) return undefined;
  const digits = digitsOnly(value);
  if (digits.startsWith(digitsOnly(preferredCountry.dialCode))) return preferredCountry;
  return [...countries]
    .sort((a, b) => b.dialCode.length - a.dialCode.length)
    .find((country) => digits.startsWith(digitsOnly(country.dialCode)));
}

function getNationalNumber(value: string, country: (typeof countries)[number]) {
  const digits = digitsOnly(value);
  const dialDigits = digitsOnly(country.dialCode);
  const withoutDialCode =
    value.trim().startsWith("+") && digits.startsWith(dialDigits)
      ? digits.slice(dialDigits.length)
      : digits;
  return withoutDialCode.slice(0, country.maxLength);
}

function PhoneInput({
  className,
  country,
  countryCode = false,
  defaultCountry = "CA",
  defaultValue,
  disabled,
  id: providedId,
  label = "Phone number",
  name = "phone",
  onChange,
  onCountryChange,
  onValueChange,
  required,
  value,
  ...props
}: PhoneInputProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const isControlled = value !== undefined;
  const [internalCountry, setInternalCountry] = useState<CountryCode>(defaultCountry);
  const selectedCountry = findCountry(country ?? internalCountry);
  const [internalValue, setInternalValue] = useState(() => String(defaultValue ?? ""));
  const sourceValue = String(isControlled ? value : internalValue);
  const nationalNumber = countryCode
    ? getNationalNumber(sourceValue, selectedCountry)
    : digitsOnly(sourceValue).slice(0, 15);
  const rawValue =
    countryCode && nationalNumber ? `${selectedCountry.dialCode}${nationalNumber}` : nationalNumber;

  function selectCountry(nextCode: CountryCode, currentNationalNumber = nationalNumber) {
    const nextCountry = findCountry(nextCode);
    const nextNational = currentNationalNumber.slice(0, nextCountry.maxLength);
    const nextValue =
      countryCode && nextNational ? `${nextCountry.dialCode}${nextNational}` : nextNational;
    if (country === undefined) setInternalCountry(nextCode);
    if (!isControlled) setInternalValue(nextValue);
    onCountryChange?.(nextCode);
    onValueChange?.(nextValue);
  }

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const inferredCountry = inferCountry(event.currentTarget.value, selectedCountry);
    const nextCountry = inferredCountry ?? selectedCountry;
    const nextNational = getNationalNumber(event.currentTarget.value, nextCountry);
    const nextValue =
      countryCode && nextNational ? `${nextCountry.dialCode}${nextNational}` : nextNational;

    if (inferredCountry && inferredCountry.code !== selectedCountry.code) {
      if (country === undefined) setInternalCountry(inferredCountry.code);
      onCountryChange?.(inferredCountry.code);
    }
    if (!isControlled) setInternalValue(nextValue);
    onValueChange?.(nextValue);
    onChange?.(event);
  }

  return (
    <div data-slot="phone-input" className={cn("grid w-full gap-2", className)}>
      <label className="text-sm font-medium text-ui-foreground" htmlFor={id}>
        {label}
        {required && (
          <span className="ml-1 text-ui-destructive" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div className="flex h-10 w-full rounded-(--ui-radius) border border-ui-input bg-ui-background text-sm shadow-xs transition-[border-color,box-shadow] focus-within:border-ui-ring focus-within:ring-[3px] focus-within:ring-ui-ring/25 has-disabled:opacity-50">
        {countryCode && (
          <div className="relative w-20 shrink-0 border-r border-ui-input">
            <select
              aria-label="Country code"
              className="absolute inset-0 z-10 h-full w-full cursor-pointer appearance-none border-0 bg-transparent text-transparent outline-none disabled:cursor-not-allowed [&>option]:text-ui-foreground"
              disabled={disabled}
              value={selectedCountry.code}
              onChange={(event) => selectCountry(event.target.value as CountryCode)}
              onFocus={(event) => {
                try {
                  event.currentTarget.showPicker();
                } catch {
                  // Browsers without programmatic picker support still open it when clicked.
                }
              }}
            >
              {countries.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.flag} {item.dialCode} {item.name}
                </option>
              ))}
            </select>
            <span
              className="pointer-events-none absolute inset-0 flex items-center justify-between px-3 text-ui-foreground"
              aria-hidden="true"
            >
              <span>{selectedCountry.flag}</span>
              <span className="tabular-nums">{selectedCountry.dialCode}</span>
            </span>
          </div>
        )}
        <input
          {...props}
          id={id}
          type="tel"
          inputMode="tel"
          pattern="[0-9]*"
          autoComplete="tel-national"
          maxLength={countryCode ? 18 : 15}
          disabled={disabled}
          required={required}
          value={nationalNumber}
          className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2 text-ui-foreground tabular-nums outline-none placeholder:text-ui-muted-foreground disabled:cursor-not-allowed"
          placeholder={"0".repeat(Math.min(selectedCountry.maxLength, 10))}
          onChange={handleChange}
        />
        <input type="hidden" name={name} value={rawValue} />
      </div>
    </div>
  );
}

export { PhoneInput, countries };
export type { CountryCode, PhoneInputProps };
