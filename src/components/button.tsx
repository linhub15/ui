import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 select-none items-center justify-center gap-2 rounded-[var(--ui-radius)] font-medium outline-none transition-[color,background-color,border-color,box-shadow,transform] disabled:pointer-events-none disabled:opacity-50 focus-visible:ring-[3px] focus-visible:ring-ui-ring/35 data-[pressed]:translate-y-px",
  {
    variants: {
      variant: {
        primary: "bg-ui-primary text-ui-primary-foreground shadow-sm hover:bg-ui-primary/90",
        secondary: "bg-ui-secondary text-ui-secondary-foreground hover:bg-ui-secondary/75",
        outline:
          "border border-ui-border bg-ui-background text-ui-foreground shadow-xs hover:bg-ui-muted",
        ghost: "text-ui-foreground hover:bg-ui-muted",
        destructive: "bg-ui-destructive text-white shadow-sm hover:bg-ui-destructive/90",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-11 px-6 text-base",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type ButtonProps = React.ComponentProps<typeof ButtonPrimitive> &
  VariantProps<typeof buttonVariants>;

function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };
export type { ButtonProps };
