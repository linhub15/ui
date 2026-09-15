import { Input as InputPrimitive } from "@base-ui/react/input";
import type * as React from "react";

import { cn } from "@/lib/utils";

type TextInputProps = React.ComponentProps<typeof InputPrimitive>;

function TextInput({ className, type = "text", ...props }: TextInputProps) {
  return (
    <InputPrimitive
      data-slot="text-input"
      type={type}
      className={cn(
        "flex h-10 w-full min-w-0 rounded-[var(--ui-radius)] border border-ui-input bg-ui-background px-3 py-2 text-sm text-ui-foreground shadow-xs outline-none transition-[border-color,box-shadow] placeholder:text-ui-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 focus-visible:border-ui-ring focus-visible:ring-[3px] focus-visible:ring-ui-ring/25 data-[invalid]:border-ui-destructive data-[invalid]:ring-ui-destructive/20",
        className,
      )}
      {...props}
    />
  );
}

export { TextInput };
export type { TextInputProps };
