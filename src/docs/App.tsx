import { Tabs } from "@base-ui/react/tabs";
import type { Temporal } from "@js-temporal/polyfill";
import {
  IconBrandGithub,
  IconCheck,
  IconChevronRight,
  IconClipboard,
  IconCode,
  IconComponents,
  IconDeviceFloppy,
  IconExternalLink,
  IconMenu2,
  IconMoon,
  IconRefresh,
  IconSearch,
  IconSun,
  IconX,
} from "@tabler/icons-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { BirthdateInput } from "../components/birthdate-input";
import { Button } from "../components/button";
import { DateInput } from "../components/date-input";
import { FormField } from "../components/form-field";
import { Label } from "../components/label";
import { Link } from "../components/link";
import { OtpInput } from "../components/otp-input";
import { countries, PhoneInput } from "../components/phone-input";
import type { CountryCode } from "../components/phone-input";
import { SinInput } from "../components/sin-input";
import { TextInput } from "../components/text-input";
import { Textarea } from "../components/textarea";

type ComponentName =
  | "birthdate-input"
  | "button"
  | "date-input"
  | "form-field"
  | "label"
  | "link"
  | "otp-input"
  | "phone-input"
  | "sin-input"
  | "text-input"
  | "textarea";
type TagId = "form-control";
type TabName = "preview" | "code";
type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "destructive";
type ButtonSize = "sm" | "md" | "lg" | "icon";
type OtpValidationType = "numeric" | "alphanumeric" | "alphanumeric-insensitive";

type ComponentTag = {
  id: TagId;
  label: string;
};

type ComponentDefinition = {
  id: ComponentName;
  label: string;
  description: string;
  tags?: TagId[];
};

const componentTags: Record<TagId, ComponentTag> = {
  "form-control": {
    id: "form-control",
    label: "Form Control",
  },
};

const components: ComponentDefinition[] = [
  {
    id: "birthdate-input",
    label: "Birthdate Input",
    description:
      "A controlled birthdate field with an ISO date value, ages 0 to 130, and a read-only age on the right.",
    tags: ["form-control"],
  },
  {
    id: "button",
    label: "Button",
    description: "Displays a button or an element that looks and behaves like one.",
  },
  {
    id: "date-input",
    label: "Date Input",
    description: "Year, month, and day fields with month search and a Temporal value.",
    tags: ["form-control"],
  },
  {
    id: "form-field",
    label: "Form Field",
    description: "Groups a label, control, supporting text, and validation message.",
  },
  {
    id: "label",
    label: "Label",
    description: "An accessible label for a form control.",
  },
  {
    id: "link",
    label: "Link",
    description: "A styled anchor for navigation between pages and resources.",
  },
  {
    id: "otp-input",
    label: "OTP Input",
    description: "A one-time code field with grouped slots, paste support, and autofill.",
    tags: ["form-control"],
  },
  {
    id: "text-input",
    label: "Text Input",
    description: "A field that lets someone enter and edit a single line of text.",
    tags: ["form-control"],
  },
  {
    id: "textarea",
    label: "Textarea",
    description: "A multiline text field with a configurable height and optional character limit.",
    tags: ["form-control"],
  },
  {
    id: "phone-input",
    label: "Phone Input",
    description:
      "A phone number field with automatic spacing, optional country selection, and an unformatted stored value.",
    tags: ["form-control"],
  },
  {
    id: "sin-input",
    label: "SIN Input",
    description:
      "A privacy-conscious Canadian Social Insurance Number field with numeric entry, formatting, and automatic checksum validation.",
    tags: ["form-control"],
  },
];

const buttonVariants: ButtonVariant[] = ["primary", "secondary", "outline", "ghost", "destructive"];
const buttonSizes: ButtonSize[] = ["sm", "md", "lg", "icon"];

function generatePotentialSin() {
  const allowedFirstDigits = [1, 2, 3, 4, 5, 6, 7, 9];
  const values = new Uint32Array(8);
  crypto.getRandomValues(values);
  const digits = [allowedFirstDigits[values[0]! % allowedFirstDigits.length]!];

  for (let index = 1; index < 8; index += 1) {
    digits.push(values[index]! % 10);
  }

  const partialSum = digits.reduce((sum, digit, index) => {
    const adjusted = index % 2 === 1 ? digit * 2 : digit;
    return sum + (adjusted > 9 ? adjusted - 9 : adjusted);
  }, 0);
  digits.push((10 - (partialSum % 10)) % 10);

  return digits.join("").replace(/(\d{3})(?=\d)/g, "$1 ");
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="control-field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

function SwitchField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="switch-field">
      <span>{label}</span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}

function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copyCode() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <div className="code-block">
      <button className="copy-button" type="button" onClick={copyCode}>
        {copied ? <IconCheck size={16} /> : <IconClipboard size={16} />}
        {copied ? "Copied" : "Copy"}
      </button>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function App() {
  const [component, setComponent] = useState<ComponentName>(() => {
    const hash = window.location.hash;
    if (hash === "#date-picker") return "date-input";
    return components.find(({ id }) => `#${id}` === hash)?.id ?? "button";
  });
  const [tab, setTab] = useState<TabName>("preview");
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [search, setSearch] = useState("");
  const [buttonVariant, setButtonVariant] = useState<ButtonVariant>("primary");
  const [buttonSize, setButtonSize] = useState<ButtonSize>("md");
  const [buttonDisabled, setButtonDisabled] = useState(false);
  const [buttonPending, setButtonPending] = useState(false);
  const [buttonIcon, setButtonIcon] = useState(true);
  const [linkVariant, setLinkVariant] = useState<"default" | "subtle">("default");
  const [linkExternal, setLinkExternal] = useState(false);
  const [inputPlaceholder, setInputPlaceholder] = useState("Email address");
  const [inputDisabled, setInputDisabled] = useState(false);
  const [inputInvalid, setInputInvalid] = useState(false);
  const [textareaMaxLength, setTextareaMaxLength] = useState<number | undefined>(500);
  const [textareaRequired, setTextareaRequired] = useState(false);
  const [textareaRows, setTextareaRows] = useState<number | undefined>(4);
  const [labelText, setLabelText] = useState("Email address");
  const [labelRequired, setLabelRequired] = useState(false);
  const [fieldDescription, setFieldDescription] = useState(true);
  const [fieldError, setFieldError] = useState(false);
  const [otpLength, setOtpLength] = useState<number | undefined>(6);
  const [otpValidationType, setOtpValidationType] = useState<OtpValidationType>("numeric");
  const [otpGrouped, setOtpGrouped] = useState(true);
  const [otpDisabled, setOtpDisabled] = useState(false);
  const [otpInvalid, setOtpInvalid] = useState(false);
  const [sinRequired, setSinRequired] = useState(true);
  const [sinDisabled, setSinDisabled] = useState(false);
  const [sinValue, setSinValue] = useState("");
  const [phoneCountryCode, setPhoneCountryCode] = useState(true);
  const [phoneCountry, setPhoneCountry] = useState<CountryCode>("CA");
  const [phoneRequired, setPhoneRequired] = useState(false);
  const [phoneDisabled, setPhoneDisabled] = useState(false);
  const [phoneValue, setPhoneValue] = useState("");
  const [birthdateValue, setBirthdateValue] = useState("");
  const [birthdateRequired, setBirthdateRequired] = useState(false);
  const [birthdateDisabled, setBirthdateDisabled] = useState(false);
  const [birthdateErrorMessage, setBirthdateErrorMessage] = useState("");
  const [dateValue, setDateValue] = useState<Temporal.PlainDate | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);
  const dateErrorId = useId();
  const [dateRequired, setDateRequired] = useState(false);
  const [dateDisabled, setDateDisabled] = useState(false);
  const [dateBirthdayAutofill, setDateBirthdayAutofill] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const active = components.find((item) => item.id === component) ?? components[0]!;
  const filteredComponents = components.filter((item) => {
    const searchValue = search.trim().toLowerCase();
    const tagLabels = item.tags?.map((tagId) => componentTags[tagId].label) ?? [];

    return [item.label, ...tagLabels].some((value) => value.toLowerCase().includes(searchValue));
  });

  const code = useMemo(() => {
    if (component === "otp-input") {
      return `import { FormField } from "@/components/ui/form-field";\nimport { Label } from "@/components/ui/label";\nimport { OtpInput } from "@/components/ui/otp-input";\n\n<FormField>\n  <Label htmlFor="verification-code">Verification code</Label>\n  <OtpInput\n    id="verification-code"\n    name="verificationCode"\n    length={${otpLength ?? 6}}\n    validationType="${otpValidationType}"${otpGrouped ? "\n    groupSize={3}" : ""}${otpDisabled ? "\n    disabled" : ""}${otpInvalid ? '\n    aria-invalid\n    aria-describedby="verification-code-error"' : ""}\n  />${otpInvalid ? '\n  <p id="verification-code-error" role="alert" className="text-xs text-ui-destructive">Enter a valid verification code.</p>' : ""}\n</FormField>`;
    }

    if (component === "textarea") {
      const maxLength = textareaMaxLength === undefined ? "" : ` maxLength={${textareaMaxLength}}`;
      const rows = textareaRows === undefined ? "" : ` rows={${textareaRows}}`;
      const requiredMark = textareaRequired
        ? ' <span className="text-ui-destructive" aria-hidden="true">*</span>'
        : "";
      return `import { FormField } from "@/components/ui/form-field";\nimport { Label } from "@/components/ui/label";\nimport { Textarea } from "@/components/ui/textarea";\n\n<FormField>\n  <Label htmlFor="notes">Notes${requiredMark}</Label>\n  <Textarea id="notes" name="notes"${maxLength}${rows}${textareaRequired ? " required" : ""} />\n</FormField>`;
    }

    if (component === "date-input") {
      return `import type { Temporal } from "@js-temporal/polyfill";\nimport { useId, useState } from "react";\nimport { DateInput } from "@/components/ui/date-input";\nimport { FormField } from "@/components/ui/form-field";\n\nconst [date, setDate] = useState<Temporal.PlainDate | null>(null);\nconst [dateError, setDateError] = useState<string | null>(null);\nconst dateErrorId = useId();\n\n<FormField as="fieldset" label="Date" description="Year / Month / Day" error={dateError} errorId={dateErrorId}${dateRequired ? " required" : ""}>\n  <DateInput${dateRequired ? " required" : ""}${dateDisabled ? " disabled" : ""}${dateBirthdayAutofill ? ' autoComplete="bday"' : ""}\n    errorMessageId={dateErrorId}\n    value={date}\n    onValueChange={setDate}\n    onValidationChange={setDateError}\n  />\n</FormField>`;
    }

    if (component === "birthdate-input") {
      return `import { useState } from "react";\nimport { BirthdateInput } from "@/components/ui/birthdate-input";\n\nconst [birthdate, setBirthdate] = useState("");\n\n<BirthdateInput${birthdateRequired ? " required" : ""}${birthdateDisabled ? " disabled" : ""}\n  value={birthdate}\n  onValueChange={setBirthdate}${birthdateErrorMessage ? `\n  errorMessage={${JSON.stringify(birthdateErrorMessage)}}` : ""}\n/>`;
    }

    if (component === "button") {
      const props = [
        buttonVariant !== "primary" ? `variant="${buttonVariant}"` : "",
        buttonSize !== "md" ? `size="${buttonSize}"` : "",
        buttonDisabled || buttonPending ? "disabled" : "",
        buttonPending ? 'aria-busy="true"' : "",
      ]
        .filter(Boolean)
        .join(" ");
      return `import { Button } from "@/components/ui/button";\nimport { IconDeviceFloppy } from "@tabler/icons-react";\n\n<Button${props ? ` ${props}` : ""}>\n  ${buttonPending ? "Saving…" : `${buttonIcon ? "<IconDeviceFloppy size={16} />\n  " : ""}Save changes`}\n</Button>`;
    }

    if (component === "link") {
      return `import { Link } from "@/components/ui/link";\n\n<Link${linkVariant === "subtle" ? ' variant="subtle"' : ""} href="/docs"${linkExternal ? ' target="_blank" rel="noreferrer"' : ""}>\n  Read the documentation\n</Link>`;
    }

    if (component === "label") {
      return `import { Label } from "@/components/ui/label";\n\n<Label htmlFor="email">\n  ${labelText}${labelRequired ? ' <span aria-hidden="true">*</span>' : ""}\n</Label>`;
    }

    if (component === "form-field") {
      const descriptionIds = [fieldDescription && "email-help", fieldError && "email-error"]
        .filter(Boolean)
        .join(" ");
      return `import { FormField } from "@/components/ui/form-field";\nimport { Label } from "@/components/ui/label";\nimport { TextInput } from "@/components/ui/text-input";\n\n<FormField>\n  <Label htmlFor="email">Email</Label>\n  <TextInput id="email" type="email" autoComplete="email"${fieldError ? " data-invalid aria-invalid" : ""}${descriptionIds ? ` aria-describedby="${descriptionIds}"` : ""} />${fieldDescription ? '\n  <p id="email-help" className="text-sm text-ui-muted-foreground">We’ll never share your email.</p>' : ""}${fieldError ? '\n  <p id="email-error" role="alert" className="text-sm text-ui-destructive">Enter a valid email address.</p>' : ""}\n</FormField>`;
    }

    if (component === "sin-input") {
      return `import { SinInput } from "@/components/ui/sin-input";\n\n<SinInput${sinRequired ? " required" : ""}${sinDisabled ? " disabled" : ""} />`;
    }

    if (component === "phone-input") {
      return `import { PhoneInput } from "@/components/ui/phone-input";\n\n<PhoneInput${phoneCountryCode ? " countryCode" : ""}${phoneRequired ? " required" : ""}${phoneDisabled ? " disabled" : ""} value={phone} onValueChange={setPhone} />`;
    }

    return `import { FormField } from "@/components/ui/form-field";\nimport { Label } from "@/components/ui/label";\nimport { TextInput } from "@/components/ui/text-input";\n\n<FormField>\n  <Label htmlFor="email">Email</Label>\n  <TextInput\n    id="email"\n    type="email"\n    autoComplete="email"\n    placeholder={${JSON.stringify(inputPlaceholder)}}${inputDisabled ? "\n    disabled" : ""}${inputInvalid ? '\n    data-invalid\n    aria-invalid\n    aria-describedby="email-error"' : ""}\n  />${inputInvalid ? '\n  <p id="email-error" role="alert" className="text-sm text-ui-destructive">Please enter a valid email address.</p>' : ""}\n</FormField>`;
  }, [
    birthdateDisabled,
    birthdateErrorMessage,
    birthdateRequired,
    buttonDisabled,
    buttonIcon,
    buttonPending,
    buttonSize,
    buttonVariant,
    component,
    dateBirthdayAutofill,
    dateDisabled,
    dateRequired,
    inputDisabled,
    inputInvalid,
    inputPlaceholder,
    fieldDescription,
    fieldError,
    labelRequired,
    labelText,
    linkExternal,
    linkVariant,
    otpDisabled,
    otpGrouped,
    otpInvalid,
    otpLength,
    otpValidationType,
    phoneCountryCode,
    phoneDisabled,
    phoneRequired,
    sinDisabled,
    sinRequired,
    textareaMaxLength,
    textareaRequired,
    textareaRows,
  ]);

  function closeNavigation() {
    setMenuOpen(false);
    menuButton.current?.focus();
  }

  function selectComponent(id: ComponentName) {
    setComponent(id);
    setTab("preview");
    if (menuOpen) closeNavigation();
    window.history.replaceState(null, "", `#${id}`);
  }

  function renderPreview() {
    if (component === "otp-input") {
      return (
        <FormField className="w-fit max-w-full">
          <Label htmlFor="playground-otp">Verification code</Label>
          <OtpInput
            id="playground-otp"
            name="verificationCode"
            length={otpLength}
            validationType={otpValidationType}
            groupSize={otpGrouped ? 3 : undefined}
            disabled={otpDisabled}
            aria-invalid={otpInvalid || undefined}
            aria-describedby={otpInvalid ? "playground-otp-error" : undefined}
          />
          {otpInvalid && (
            <p id="playground-otp-error" className="field-error" role="alert">
              Enter a valid verification code.
            </p>
          )}
        </FormField>
      );
    }

    if (component === "textarea") {
      return (
        <FormField className="input-example">
          <Label htmlFor="playground-textarea">
            Notes
            {textareaRequired && (
              <span className="text-ui-destructive" aria-hidden="true">
                *
              </span>
            )}
          </Label>
          <Textarea
            id="playground-textarea"
            maxLength={textareaMaxLength}
            required={textareaRequired}
            rows={textareaRows}
          />
        </FormField>
      );
    }

    if (component === "date-input") {
      return (
        <FormField
          as="fieldset"
          className="w-fit max-w-full"
          label="Date"
          description="Year / Month / Day"
          error={dateError}
          errorId={dateErrorId}
          required={dateRequired}
        >
          <DateInput
            errorMessageId={dateErrorId}
            value={dateValue}
            onValueChange={setDateValue}
            onValidationChange={setDateError}
            required={dateRequired}
            disabled={dateDisabled}
            autoComplete={dateBirthdayAutofill ? "bday" : undefined}
          />
        </FormField>
      );
    }

    if (component === "birthdate-input") {
      return (
        <BirthdateInput
          className="input-example"
          value={birthdateValue}
          onValueChange={setBirthdateValue}
          required={birthdateRequired}
          disabled={birthdateDisabled}
          errorMessage={birthdateErrorMessage}
        />
      );
    }

    if (component === "button") {
      return (
        <Button
          variant={buttonVariant}
          size={buttonSize}
          disabled={buttonDisabled || buttonPending}
          aria-busy={buttonPending}
          aria-label={buttonSize === "icon" ? "Save changes" : undefined}
        >
          {buttonPending ? (
            <span className="spinner" aria-hidden="true" />
          ) : buttonIcon ? (
            <IconDeviceFloppy size={buttonSize === "icon" ? 19 : 16} />
          ) : null}
          {buttonSize !== "icon" && (buttonPending ? "Saving…" : "Save changes")}
        </Button>
      );
    }

    if (component === "link") {
      return (
        <Link
          href="#link-example"
          variant={linkVariant}
          target={linkExternal ? "_blank" : undefined}
          rel={linkExternal ? "noreferrer" : undefined}
        >
          Read the documentation
          {linkExternal ? <IconExternalLink size={15} /> : <IconChevronRight size={15} />}
        </Link>
      );
    }

    if (component === "label") {
      return (
        <Label htmlFor="label-example">
          {labelText}
          {labelRequired && (
            <span className="required-mark" aria-hidden="true">
              *
            </span>
          )}
        </Label>
      );
    }

    if (component === "form-field") {
      return (
        <FormField className="input-example">
          <Label htmlFor="form-field-example">Email</Label>
          <TextInput
            id="form-field-example"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            data-invalid={fieldError || undefined}
            aria-invalid={fieldError || undefined}
            aria-describedby={
              [fieldDescription && "form-field-description", fieldError && "form-field-error"]
                .filter(Boolean)
                .join(" ") || undefined
            }
          />
          {fieldDescription && (
            <p id="form-field-description" className="field-description">
              We’ll never share your email.
            </p>
          )}
          {fieldError && (
            <p id="form-field-error" className="field-error" role="alert">
              Enter a valid email address.
            </p>
          )}
        </FormField>
      );
    }

    if (component === "sin-input") {
      return (
        <SinInput
          required={sinRequired}
          disabled={sinDisabled}
          value={sinValue}
          onChange={(event) => setSinValue(event.currentTarget.value)}
        />
      );
    }

    if (component === "phone-input") {
      return (
        <PhoneInput
          className="input-example"
          country={phoneCountry}
          countryCode={phoneCountryCode}
          required={phoneRequired}
          disabled={phoneDisabled}
          value={phoneValue}
          onCountryChange={setPhoneCountry}
          onValueChange={setPhoneValue}
        />
      );
    }

    return (
      <FormField className="input-example">
        <Label htmlFor="playground-input">Email</Label>
        <TextInput
          id="playground-input"
          type="email"
          autoComplete="email"
          placeholder={inputPlaceholder}
          disabled={inputDisabled}
          data-invalid={inputInvalid || undefined}
          aria-invalid={inputInvalid || undefined}
          aria-describedby={inputInvalid ? "playground-input-error" : undefined}
        />
        {inputInvalid && (
          <p id="playground-input-error" className="field-error" role="alert">
            Please enter a valid email address.
          </p>
        )}
      </FormField>
    );
  }

  function renderControls() {
    if (component === "otp-input") {
      return (
        <>
          <label className="control-field">
            <span>Code length</span>
            <input
              type="number"
              min={1}
              placeholder="6"
              value={otpLength ?? ""}
              onChange={(event) => {
                const input = event.currentTarget;
                if (input.validity.valid) {
                  setOtpLength(input.value === "" ? undefined : input.valueAsNumber);
                }
              }}
            />
          </label>
          <SelectField
            label="Character type"
            value={otpValidationType}
            options={["numeric", "alphanumeric", "alphanumeric-insensitive"]}
            onChange={(value) => setOtpValidationType(value as OtpValidationType)}
          />
          <SwitchField label="Grouped slots" checked={otpGrouped} onChange={setOtpGrouped} />
          <SwitchField label="Disabled" checked={otpDisabled} onChange={setOtpDisabled} />
          <SwitchField label="Invalid" checked={otpInvalid} onChange={setOtpInvalid} />
        </>
      );
    }

    if (component === "textarea") {
      return (
        <>
          <label className="control-field">
            <span>Max length</span>
            <input
              type="number"
              min={0}
              value={textareaMaxLength ?? ""}
              onChange={(event) => {
                const input = event.currentTarget;
                if (input.validity.valid) {
                  setTextareaMaxLength(input.value === "" ? undefined : input.valueAsNumber);
                }
              }}
            />
          </label>
          <label className="control-field">
            <span>Rows</span>
            <input
              type="number"
              min={1}
              placeholder="4"
              value={textareaRows ?? ""}
              onChange={(event) => {
                const input = event.currentTarget;
                if (input.validity.valid) {
                  setTextareaRows(input.value === "" ? undefined : input.valueAsNumber);
                }
              }}
            />
          </label>
          <SwitchField label="Required" checked={textareaRequired} onChange={setTextareaRequired} />
        </>
      );
    }

    if (component === "date-input") {
      return (
        <>
          <SwitchField label="Required" checked={dateRequired} onChange={setDateRequired} />
          <SwitchField label="Disabled" checked={dateDisabled} onChange={setDateDisabled} />
          <SwitchField
            label="Birthdate autofill"
            checked={dateBirthdayAutofill}
            onChange={setDateBirthdayAutofill}
          />
        </>
      );
    }

    if (component === "birthdate-input") {
      return (
        <>
          <SwitchField
            label="Required"
            checked={birthdateRequired}
            onChange={setBirthdateRequired}
          />
          <SwitchField
            label="Disabled"
            checked={birthdateDisabled}
            onChange={setBirthdateDisabled}
          />
          <label className="control-field">
            <span>Error message</span>
            <input
              value={birthdateErrorMessage}
              placeholder="Enter a custom error"
              onChange={(event) => setBirthdateErrorMessage(event.target.value)}
            />
          </label>
        </>
      );
    }

    if (component === "button") {
      return (
        <>
          <SelectField
            label="Variant"
            value={buttonVariant}
            options={buttonVariants}
            onChange={(value) => setButtonVariant(value as ButtonVariant)}
          />
          <SelectField
            label="Size"
            value={buttonSize}
            options={buttonSizes}
            onChange={(value) => setButtonSize(value as ButtonSize)}
          />
          <SwitchField label="Disabled" checked={buttonDisabled} onChange={setButtonDisabled} />
          <SwitchField label="Pending" checked={buttonPending} onChange={setButtonPending} />
          <SwitchField label="Leading icon" checked={buttonIcon} onChange={setButtonIcon} />
        </>
      );
    }

    if (component === "link") {
      return (
        <>
          <SelectField
            label="Variant"
            value={linkVariant}
            options={["default", "subtle"]}
            onChange={(value) => setLinkVariant(value as "default" | "subtle")}
          />
          <SwitchField label="Open in new tab" checked={linkExternal} onChange={setLinkExternal} />
        </>
      );
    }

    if (component === "label") {
      return (
        <>
          <label className="control-field">
            <span>Text</span>
            <input value={labelText} onChange={(event) => setLabelText(event.target.value)} />
          </label>
          <SwitchField
            label="Required marker"
            checked={labelRequired}
            onChange={setLabelRequired}
          />
        </>
      );
    }

    if (component === "form-field") {
      return (
        <>
          <SwitchField
            label="Description"
            checked={fieldDescription}
            onChange={setFieldDescription}
          />
          <SwitchField label="Error" checked={fieldError} onChange={setFieldError} />
        </>
      );
    }

    if (component === "sin-input") {
      return (
        <>
          <SwitchField label="Required" checked={sinRequired} onChange={setSinRequired} />
          <SwitchField label="Disabled" checked={sinDisabled} onChange={setSinDisabled} />
        </>
      );
    }

    if (component === "phone-input") {
      return (
        <>
          <SwitchField
            label="Country code"
            checked={phoneCountryCode}
            onChange={(enabled) => {
              setPhoneCountryCode(enabled);
              setPhoneValue((current) => {
                const digits = current.replace(/\D/g, "");
                const selectedCountry = countries.find((item) => item.code === phoneCountry)!;
                const dialDigits = selectedCountry.dialCode.replace(/\D/g, "");
                const nationalNumber =
                  current.startsWith("+") && digits.startsWith(dialDigits)
                    ? digits.slice(dialDigits.length)
                    : digits;
                return enabled && nationalNumber
                  ? `${selectedCountry.dialCode}${nationalNumber}`
                  : nationalNumber;
              });
            }}
          />
          <SwitchField label="Required" checked={phoneRequired} onChange={setPhoneRequired} />
          <SwitchField label="Disabled" checked={phoneDisabled} onChange={setPhoneDisabled} />
        </>
      );
    }

    return (
      <>
        <label className="control-field">
          <span>Placeholder</span>
          <input
            value={inputPlaceholder}
            onChange={(event) => setInputPlaceholder(event.target.value)}
          />
        </label>
        <SwitchField label="Disabled" checked={inputDisabled} onChange={setInputDisabled} />
        <SwitchField label="Invalid" checked={inputInvalid} onChange={setInputInvalid} />
      </>
    );
  }

  return (
    <div className="docs-app">
      <button
        ref={menuButton}
        className="mobile-menu-button"
        type="button"
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        aria-controls="catalog-sidebar"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
        onKeyDown={(event) => {
          if (menuOpen && event.key === "Escape") closeNavigation();
        }}
      >
        {menuOpen ? <IconX /> : <IconMenu2 />}
      </button>

      <aside
        id="catalog-sidebar"
        className={menuOpen ? "sidebar open" : "sidebar"}
        onKeyDown={(event) => {
          if (menuOpen && event.key === "Escape") closeNavigation();
        }}
        onBlur={(event) => {
          const next = event.relatedTarget;
          if (menuOpen && next !== menuButton.current && !event.currentTarget.contains(next)) {
            setMenuOpen(false);
          }
        }}
      >
        <div className="brand">
          <span className="brand-mark">
            <IconComponents size={18} />
          </span>
          <span>Birdy UI</span>
        </div>

        <label className="search-field">
          <IconSearch size={16} />
          <span className="sr-only">Search components</span>
          <input
            type="search"
            placeholder="Search components"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <kbd>/</kbd>
        </label>

        <nav aria-label="Documentation">
          <p className="nav-heading">Components</p>
          {filteredComponents.map((item) => (
            <button
              key={item.id}
              className="nav-link"
              type="button"
              aria-current={component === item.id ? "page" : undefined}
              onClick={() => selectComponent(item.id)}
            >
              {item.label}
            </button>
          ))}
          {filteredComponents.length === 0 && <p className="empty-nav">No components found.</p>}
        </nav>

        <a
          className="github-link"
          href="https://github.com/linhub15/ui"
          target="_blank"
          rel="noreferrer"
        >
          <IconBrandGithub size={17} />
          View source
          <IconExternalLink size={14} />
        </a>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Components <IconChevronRight size={15} /> <strong>{active.label}</strong>
          </div>
          <button
            className="theme-toggle"
            type="button"
            onClick={() => setDark((value) => !value)}
            aria-label={`Use ${dark ? "light" : "dark"} theme`}
          >
            {dark ? <IconSun size={17} /> : <IconMoon size={17} />}
          </button>
        </header>

        <article className="component-page">
          <div className="page-intro">
            <p className="eyebrow">Component</p>
            <h1>{active.label}</h1>
            <p>{active.description}</p>
            {active.tags && active.tags.length > 0 && (
              <ul className="component-tags" aria-label="Component tags">
                {active.tags.map((tagId) => {
                  const tag = componentTags[tagId];

                  return (
                    <li key={tag.id} data-tag-id={tag.id}>
                      {tag.label}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {component === "sin-input" && (
            <aside className="sin-generator" aria-labelledby="sin-generator-title">
              <h2 id="sin-generator-title">Need a test value?</h2>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSinValue(generatePotentialSin())}
              >
                <IconRefresh size={16} />
                Generate SIN
              </Button>
            </aside>
          )}

          <Tabs.Root
            value={tab}
            onValueChange={(value) => {
              if (value === "preview" || value === "code") setTab(value);
            }}
          >
            <Tabs.List className="tabs" aria-label="Component view" activateOnFocus>
              <Tabs.Tab value="preview">
                <IconComponents size={16} /> Preview
              </Tabs.Tab>
              <Tabs.Tab value="code">
                <IconCode size={16} /> Code
              </Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel value="preview" keepMounted>
              <section className="playground" aria-label={`${active.label} playground`}>
                <div className="preview-stage">
                  {renderPreview()}
                  {component === "date-input" && (
                    <footer className="preview-value-footer">
                      <span>Temporal value</span>
                      <code>{dateValue?.toString() ?? "null"}</code>
                    </footer>
                  )}
                  {(component === "phone-input" || component === "birthdate-input") && (
                    <footer className="preview-value-footer">
                      <span>Stored value</span>
                      <code>
                        {(component === "birthdate-input" ? birthdateValue : phoneValue) || '""'}
                      </code>
                    </footer>
                  )}
                </div>
                <aside className="props-panel">
                  <div className="props-heading">
                    <div>
                      <h2>Props</h2>
                      <p>Adjust the preview</p>
                    </div>
                  </div>
                  <div className="props-controls">{renderControls()}</div>
                </aside>
              </section>
            </Tabs.Panel>
            <Tabs.Panel value="code" keepMounted>
              <CodeBlock code={code} />
            </Tabs.Panel>
          </Tabs.Root>

          <section className="usage-section">
            <h2>Usage</h2>
            <p>Copy the source into your app, then import it from your local component path.</p>
            {component === "otp-input" && (
              <p>
                OtpInput defaults to six digits. Set length to change the number of slots and
                groupSize to space slots into groups. Numeric mode requests a number keypad.
                Alphanumeric mode requests a text keyboard and preserves case. Use
                alphanumeric-insensitive to convert letters to uppercase. Use value and
                onValueChange for a controlled code, onValueComplete to act on a full code, or name
                to include the code in form data.
              </p>
            )}
            {component === "textarea" && (
              <p>
                Use maxLength to limit total input and show the live character count. Set rows to
                configure the fixed height. The textarea defaults to four rows.
              </p>
            )}
            {component === "date-input" && (
              <p>
                Copy text-input.tsx alongside date-input.tsx and install @js-temporal/polyfill. Wrap
                DateInput in a FormField with as="fieldset" to label the three controls as a group.
                DateInput emits a Temporal.PlainDate for a complete date or null for an incomplete
                or invalid date. Pass name to submit the date as an ISO string in a form. Search by
                month name or number, such as Dec or 12. Autofill is off by default. Pass
                autoComplete="bday" when the picker is used for a birthdate.
              </p>
            )}
            {component === "birthdate-input" && (
              <p>
                Pass errorMessage to show an external validation error or override the built-in
                message. Clear it to return to built-in validation. This does not change the stored
                date.
              </p>
            )}
            {component === "birthdate-input" && (
              <p>
                Also copy birthdate-input.utils.ts alongside the component. The controlled value is
                YYYY-MM-DD or an empty string. Invalid edits clear the stored value and remain
                visible for correction with an error. Dates use the local calendar. February 29
                birthdays advance on March 1 in non-leap years.
              </p>
            )}
            <CodeBlock code={code} />
          </section>

          {component === "sin-input" && (
            <section className="sin-notes" aria-labelledby="sin-rules-title">
              <h2 id="sin-rules-title">Canadian SIN rules</h2>
              <ul>
                <li>
                  A SIN must contain exactly 9 numeric digits.
                  <sup>
                    <a href="#sin-source-1">1</a>
                  </sup>
                </li>
                <li>
                  A SIN must pass the Modulus 10 (Luhn) check digit formula.
                  <sup>
                    <a href="#sin-source-2">2</a>
                  </sup>
                </li>
                <li>
                  SINs issued to temporary residents start with 9. Other SINs do not have to start
                  with 9.
                  <sup>
                    <a href="#sin-source-3">3</a>
                  </sup>
                </li>
                <li>
                  A SIN that starts with 9 is temporary and expires when the holder’s immigration
                  document expires.
                  <sup>
                    <a href="#sin-source-4">4</a>
                  </sup>
                </li>
              </ul>
              <p className="validation-caveat">
                A passing checksum only confirms a plausible number. It does not prove that Service
                Canada issued it or that it belongs to the person entering it.
              </p>
              <ol className="source-footnotes">
                <li id="sin-source-1">
                  <a
                    href="https://www.canada.ca/en/employment-social-development/programs/ei/ei-list/reports/automated-earnings-reporting-system-guide.html"
                    target="_blank"
                    rel="noreferrer"
                  >
                    [1] Service Canada: Automated Earnings Reporting System guide
                  </a>
                </li>
                <li id="sin-source-2">
                  <a
                    href="https://www.canada.ca/en/revenue-agency/services/e-services/digital-services-businesses/business-account/help-page-download-rejected-tfsa-individual-records.html"
                    target="_blank"
                    rel="noreferrer"
                  >
                    [2] Canada Revenue Agency: Modulus 10 SIN verification
                  </a>
                </li>
                <li id="sin-source-3">
                  <a
                    href="https://www.canada.ca/en/employment-social-development/services/sin/temporary-residents.html"
                    target="_blank"
                    rel="noreferrer"
                  >
                    [3] Service Canada: SINs for temporary residents
                  </a>
                </li>
                <li id="sin-source-4">
                  <a
                    href="https://laws-lois.justice.gc.ca/eng/regulations/SOR-2013-82/page-1.html"
                    target="_blank"
                    rel="noreferrer"
                  >
                    [4] Social Insurance Number Regulations, sections 8 to 10
                  </a>
                </li>
              </ol>
            </section>
          )}
        </article>
      </main>
    </div>
  );
}
