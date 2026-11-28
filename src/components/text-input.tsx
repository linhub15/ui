import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "cn";
import type * as React from "react";

type Props = React.ComponentProps<typeof InputPrimitive>;

function TextInput({ className, type = "text", ...props }: Props) {
  return (
    <InputPrimitive
      data-slot="text-input"
      type={type}
      className={cn("ui-input", className)}
      {...props}
    />
  );
}

export { TextInput };
