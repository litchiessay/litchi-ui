import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

const alignment = {
  start: "justify-start",
  end: "justify-end",
  between: "justify-between",
}

export interface ActionBarProps extends ComponentProps<"div"> {
  align?: keyof typeof alignment
  stackOnMobile?: boolean
  compact?: boolean
}

export function ActionBar({
  align = "start",
  stackOnMobile = false,
  compact = false,
  className,
  ref,
  ...props
}: ActionBarProps) {
  return (
    <div
      ref={ref}
      data-slot="action-bar"
      className={cn(
        "flex flex-wrap items-center",
        alignment[align],
        compact ? "gap-2" : "gap-2.5",
        stackOnMobile && "max-sm:flex-col max-sm:justify-start max-sm:[&>*]:w-full",
        className
      )}
      {...props}
    />
  )
}
