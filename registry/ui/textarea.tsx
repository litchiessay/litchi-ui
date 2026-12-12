import * as React from "react"

import { useImeComposition } from "@/lib/use-ime-composition"
import { cn } from "@/lib/utils"

export interface TextareaProps extends React.ComponentProps<"textarea"> {
  /** Desktop text size. The field stays multiline at every size. */
  size?: "sm" | "md" | "lg"
  /**
   * Fires when Enter is pressed outside of an active CJK IME composition session.
   * Shift+Enter inserts a newline unless `allowShiftNewline` is set to false.
   */
  onEnterPress?: (event: React.KeyboardEvent<HTMLTextAreaElement>) => void
  /** Allow Shift+Enter to insert a newline instead of calling onEnterPress. Defaults to true. */
  allowShiftNewline?: boolean
}

function Textarea({
  className,
  size = "md",
  onCompositionStart,
  onCompositionEnd,
  onKeyDown,
  onEnterPress,
  allowShiftNewline = true,
  ref,
  ...props
}: TextareaProps) {
  const { handleCompositionStart, handleCompositionEnd, handleKeyDown } =
    useImeComposition<HTMLTextAreaElement>({
      onCompositionStart,
      onCompositionEnd,
      onKeyDown,
      onEnterPress,
      allowShiftNewline,
    })

  return (
    <textarea
      ref={ref}
      data-slot="textarea"
      data-size={size}
      onCompositionStart={handleCompositionStart}
      onCompositionEnd={handleCompositionEnd}
      onKeyDown={handleKeyDown}
      className={cn(
        "lui-field-surface lui-input-responsive flex min-h-22 w-full rounded-[var(--lui-radius-field)] px-4 py-3",
        "placeholder:text-[var(--lui-fg-subtle)]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
