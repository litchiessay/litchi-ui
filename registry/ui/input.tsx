import * as React from "react"

import { useImeComposition } from "@/lib/use-ime-composition"
import { cn } from "@/lib/utils"

const inputSizes = {
  sm: "h-8 min-h-8",
  md: "h-9.5 min-h-9.5",
  lg: "h-11 min-h-11",
}

export interface InputProps extends Omit<React.ComponentProps<"input">, "size"> {
  /** Control height. Numeric values keep the native HTML size attribute. */
  size?: keyof typeof inputSizes | number
  /**
   * Fires when Enter is pressed outside of an active CJK IME composition session.
   */
  onEnterPress?: (event: React.KeyboardEvent<HTMLInputElement>) => void
}

function Input({
  className,
  type = "text",
  size = "md",
  onCompositionStart,
  onCompositionEnd,
  onKeyDown,
  onEnterPress,
  ref,
  ...props
}: InputProps) {
  const controlSize = typeof size === "number" ? "md" : size
  const { handleCompositionStart, handleCompositionEnd, handleKeyDown } =
    useImeComposition<HTMLInputElement>({
      onCompositionStart,
      onCompositionEnd,
      onKeyDown,
      onEnterPress,
    })

  return (
    <input
      ref={ref}
      type={type}
      size={typeof size === "number" ? size : undefined}
      data-slot="input"
      data-size={controlSize}
      onCompositionStart={handleCompositionStart}
      onCompositionEnd={handleCompositionEnd}
      onKeyDown={handleKeyDown}
      className={cn(
        "lui-field-surface lui-input-responsive box-border flex w-full min-w-0 rounded-[var(--lui-radius-pill)] px-4 text-sm",
        "placeholder:text-[var(--lui-fg-subtle)]",
        "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[var(--lui-fg)]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        inputSizes[controlSize],
        className
      )}
      {...props}
    />
  )
}

export { Input }
