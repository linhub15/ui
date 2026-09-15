import { cn } from "cn";
import type * as React from "react";

type Props = React.ComponentProps<"div">;

function FormField({ className, ...props }: Props) {
  return <div data-slot="form-field" className={cn("grid w-full gap-2", className)} {...props} />;
}

export { FormField };
