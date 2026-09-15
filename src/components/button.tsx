import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cn } from "cn";
import type * as React from "react";

const variants = {
  primary: "bg-ui-primary text-ui-primary-foreground shadow-sm hover:bg-ui-primary/90",
  secondary: "bg-ui-secondary text-ui-secondary-foreground hover:bg-ui-secondary/75",
  outline:
    "border border-ui-border bg-ui-background text-ui-foreground shadow-xs hover:bg-ui-muted",
  ghost: "text-ui-foreground hover:bg-ui-muted",
  destructive: "bg-ui-destructive text-white shadow-sm hover:bg-ui-destructive/90",
} as const;

const sizes = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-6 text-base",
  icon: "size-10",
} as const;

type ButtonVariantProps = {
  variant?: keyof typeof variants | null;
  size?: keyof typeof sizes | null;
};

function buttonVariants({ variant, size }: ButtonVariantProps = {}) {
  return cn(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-[var(--ui-radius)] font-medium transition-[color,background-color,border-color,box-shadow,transform] outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ui-ring/35 disabled:pointer-events-none disabled:opacity-50 data-[pressed]:translate-y-px",
    variants[variant ?? "primary"],
    sizes[size ?? "md"],
  );
}

type Props = React.ComponentProps<typeof ButtonPrimitive> & ButtonVariantProps;

function Button({ className, variant, size, ...props }: Props) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };
