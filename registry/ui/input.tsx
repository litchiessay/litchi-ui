import * as React from "react"

import { useImeComposition } from "@/lib/use-ime-composition"
import { cn } from "@/lib/utils"

export interface InputProps extends React.ComponentProps<"input"> {
  /**
   * Fires when Enter is pressed outside of an active CJK IME composition session.
   */
  onEnterPress?: (event: React.KeyboardEvent<HTMLInputElement>) => void
}

function Input({
  className,
  type = "text",
  onCompositionStart,
  onCompositionEnd,
  onKeyDown,
  onEnterPress,
  ref,
  ...props
}: InputProps) {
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
      data-slot="input"
      onCompositionStart={handleCompositionStart}
      onCompositionEnd={handleCompositionEnd}
      onKeyDown={handleKeyDown}
      className={cn(
        "lui-field-surface lui-input-responsive flex h-9.5 max-md:min-h-11 w-full min-w-0 rounded-[var(--lui-radius-pill)] px-4 py-1.5 text-sm",
        "placeholder:text-[var(--lui-fg-subtle)]",
        "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[var(--lui-fg)]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Input }
