import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "cn";
import type * as React from "react";

type Props = React.ComponentProps<typeof InputPrimitive>;

function TextInput({ className, type = "text", ...props }: Props) {
  return (
    <InputPrimitive
      data-slot="text-input"
      type={type}
      className={cn(
        "flex h-10 w-full min-w-0 rounded-(--ui-radius) border border-ui-input bg-ui-background px-3 py-2 text-sm text-ui-foreground shadow-xs transition-[border-color,box-shadow] outline-none placeholder:text-ui-muted-foreground focus-visible:border-ui-ring focus-visible:ring-[3px] focus-visible:ring-ui-ring/25 disabled:cursor-not-allowed disabled:opacity-50 data-invalid:border-ui-destructive data-invalid:ring-ui-destructive/20",
        className,
      )}
      {...props}
    />
  );
}

export { TextInput };
