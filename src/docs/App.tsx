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
  IconSearch,
  IconSun,
  IconX,
} from "@tabler/icons-react";
import { useEffect, useMemo, useState } from "react";

import { Button } from "../components/button";
import { FormField } from "../components/form-field";
import { Label } from "../components/label";
import { Link } from "../components/link";
import { TextInput } from "../components/text-input";

type ComponentName = "button" | "form-field" | "label" | "link" | "text-input";
type TabName = "preview" | "code";
type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "destructive";
type ButtonSize = "sm" | "md" | "lg" | "icon";

const components: { id: ComponentName; label: string; description: string }[] = [
  {
    id: "button",
    label: "Button",
    description: "Displays a button or an element that looks and behaves like one.",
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
    id: "text-input",
    label: "Text Input",
    description: "A field that lets someone enter and edit a single line of text.",
  },
];

const buttonVariants: ButtonVariant[] = ["primary", "secondary", "outline", "ghost", "destructive"];
const buttonSizes: ButtonSize[] = ["sm", "md", "lg", "icon"];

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
  const [component, setComponent] = useState<ComponentName>("button");
  const [tab, setTab] = useState<TabName>("preview");
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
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
  const [labelText, setLabelText] = useState("Email address");
  const [labelRequired, setLabelRequired] = useState(false);
  const [fieldDescription, setFieldDescription] = useState(true);
  const [fieldError, setFieldError] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const active = components.find((item) => item.id === component) ?? components[0]!;
  const filteredComponents = components.filter((item) =>
    item.label.toLowerCase().includes(search.toLowerCase()),
  );

  const code = useMemo(() => {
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
      return `import { FormField } from "@/components/ui/form-field";\nimport { Label } from "@/components/ui/label";\nimport { TextInput } from "@/components/ui/text-input";\n\n<FormField>\n  <Label htmlFor="email">Email</Label>\n  <TextInput id="email"${fieldError ? " data-invalid aria-invalid" : ""} />${fieldDescription ? '\n  <p className="text-sm text-ui-muted-foreground">We’ll never share your email.</p>' : ""}${fieldError ? '\n  <p className="text-sm text-ui-destructive">Enter a valid email address.</p>' : ""}\n</FormField>`;
    }

    return `import { FormField } from "@/components/ui/form-field";\nimport { Label } from "@/components/ui/label";\nimport { TextInput } from "@/components/ui/text-input";\n\n<FormField>\n  <Label htmlFor="email">Email</Label>\n  <TextInput\n    id="email"\n    placeholder="${inputPlaceholder}"${inputDisabled ? "\n    disabled" : ""}${inputInvalid ? "\n    data-invalid\n    aria-invalid" : ""}\n  />\n</FormField>`;
  }, [
    buttonDisabled,
    buttonIcon,
    buttonPending,
    buttonSize,
    buttonVariant,
    component,
    inputDisabled,
    inputInvalid,
    inputPlaceholder,
    fieldDescription,
    fieldError,
    labelRequired,
    labelText,
    linkExternal,
    linkVariant,
  ]);

  function selectComponent(id: ComponentName) {
    setComponent(id);
    setTab("preview");
    setMenuOpen(false);
    window.history.replaceState(null, "", `#${id}`);
  }

  function renderPreview() {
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
            placeholder="you@example.com"
            data-invalid={fieldError || undefined}
            aria-invalid={fieldError || undefined}
          />
          {fieldDescription && <p className="field-description">We’ll never share your email.</p>}
          {fieldError && <p className="field-error">Enter a valid email address.</p>}
        </FormField>
      );
    }

    return (
      <FormField className="input-example">
        <Label htmlFor="playground-input">Email</Label>
        <TextInput
          id="playground-input"
          placeholder={inputPlaceholder}
          disabled={inputDisabled}
          data-invalid={inputInvalid || undefined}
          aria-invalid={inputInvalid || undefined}
        />
        {inputInvalid && <p className="field-error">Please enter a valid email address.</p>}
      </FormField>
    );
  }

  function renderControls() {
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
        className="mobile-menu-button"
        type="button"
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? <IconX /> : <IconMenu2 />}
      </button>

      <aside className={menuOpen ? "sidebar open" : "sidebar"}>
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
          </div>

          <div className="tabs" role="tablist" aria-label="Component view">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "preview"}
              onClick={() => setTab("preview")}
            >
              <IconComponents size={16} /> Preview
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "code"}
              onClick={() => setTab("code")}
            >
              <IconCode size={16} /> Code
            </button>
          </div>

          {tab === "preview" ? (
            <section className="playground" aria-label={`${active.label} playground`}>
              <div className="preview-stage">{renderPreview()}</div>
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
          ) : (
            <CodeBlock code={code} />
          )}

          <section className="usage-section">
            <h2>Usage</h2>
            <p>Copy the source into your app, then import it from your local component path.</p>
            <CodeBlock code={code} />
          </section>
        </article>
      </main>
    </div>
  );
}
