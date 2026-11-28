import { cn } from "cn";
import { useId } from "react";
import type * as React from "react";

type Props =
  | (React.ComponentProps<"div"> & { as?: "div" })
  | (React.ComponentProps<"fieldset"> & {
      as: "fieldset";
      label: React.ReactNode;
      description?: string;
      error?: string | null;
      errorId?: string;
      required?: boolean;
    });

function FormField(props: Props) {
  const id = useId();
  if (props.as === "fieldset") {
    const {
      as: _as,
      "aria-describedby": describedBy,
      children,
      className,
      description,
      error,
      errorId: providedErrorId,
      label,
      required,
      ...fieldsetProps
    } = props;
    const descriptionId = description ? `${id}-description` : undefined;
    const errorId = error ? (providedErrorId ?? `${id}-error`) : undefined;

    return (
      <fieldset
        {...fieldsetProps}
        data-slot="form-field"
        className={cn("grid min-w-0 gap-2 text-ui-foreground", className)}
        aria-describedby={
          [describedBy, descriptionId, errorId].filter(Boolean).join(" ") || undefined
        }
      >
        <legend className="mb-2 text-sm font-medium">
          {label}
          {required && (
            <span className="ml-1 text-ui-destructive" aria-hidden="true">
              *
            </span>
          )}
        </legend>
        {children}
        {descriptionId && (
          <p id={descriptionId} className="text-xs text-ui-muted-foreground">
            {description}
          </p>
        )}
        {errorId && (
          <p id={errorId} className="text-xs text-ui-destructive" role="alert">
            {error}
          </p>
        )}
      </fieldset>
    );
  }

  const { as: _as, className, ...divProps } = props;
  return (
    <div data-slot="form-field" className={cn("grid w-full gap-2", className)} {...divProps} />
  );
}

export { FormField };
