import { cn } from "cn";
import type * as React from "react";

type Props = React.ComponentProps<"label">;

function Label({ className, ...props }: Props) {
  return (
    <label
      data-slot="label"
      className={cn(
        "flex w-fit items-center gap-1.5 text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Label };
