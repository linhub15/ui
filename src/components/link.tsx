import { cn } from "cn";
import type * as React from "react";

const variants = {
  default: "text-ui-primary underline-offset-4 hover:underline",
  subtle: "text-ui-muted-foreground hover:text-ui-foreground",
} as const;

type LinkVariantProps = {
  variant?: keyof typeof variants | null;
};

function linkVariants({ variant }: LinkVariantProps = {}) {
  return cn(
    "inline-flex items-center gap-1 rounded-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ui-ring/35",
    variants[variant ?? "default"],
  );
}

type Props = React.ComponentProps<"a"> & LinkVariantProps;

function Link({ className, variant, ...props }: Props) {
  return <a data-slot="link" className={cn(linkVariants({ variant }), className)} {...props} />;
}

export { Link, linkVariants };
