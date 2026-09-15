import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/utils";

const linkVariants = cva(
  "inline-flex items-center gap-1 rounded-sm font-medium outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ui-ring/35",
  {
    variants: {
      variant: {
        default: "text-ui-primary underline-offset-4 hover:underline",
        subtle: "text-ui-muted-foreground hover:text-ui-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

type LinkProps = React.ComponentProps<"a"> & VariantProps<typeof linkVariants>;

function Link({ className, variant, ...props }: LinkProps) {
  return <a data-slot="link" className={cn(linkVariants({ variant }), className)} {...props} />;
}

export { Link, linkVariants };
export type { LinkProps };
