"use client"

import * as React from "react"
import { Link2 } from "lucide-react"

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

export interface CitationPillProps extends Omit<React.ComponentProps<"button">, "children" | "onSelect"> {
  index?: number | string
  label: string
  snippet?: string
  onSelect: (event: React.MouseEvent<HTMLButtonElement>) => void
}

export function CitationPill({
  index,
  label,
  snippet,
  onSelect,
  onClick,
  className,
  type = "button",
  ...props
}: CitationPillProps) {
  const button = (
    <button
      type={type}
      data-slot="citation-pill"
      className={cn(
        "lui-focus-ring inline-flex min-h-8 min-w-0 max-w-full cursor-pointer items-center gap-1.5 rounded-[var(--lui-radius-pill)] border border-[var(--lui-border-strong)] bg-[var(--lui-surface)] px-2.5 py-1 text-[13px] font-medium text-[var(--lui-fg-secondary)] [box-shadow:var(--lui-shadow-xs)]",
        "hover:bg-[var(--lui-surface-hover)] hover:text-[var(--lui-fg)] aria-pressed:border-[var(--lui-ring-border)] aria-pressed:bg-[var(--lui-surface-active)] aria-pressed:text-[var(--lui-fg)] max-md:min-h-10 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) onSelect(event)
      }}
      {...props}
    >
      {index === undefined ? <Link2 aria-hidden="true" className="size-3.5 shrink-0" /> : (
        <span className="flex min-w-5 shrink-0 items-center justify-center rounded-[var(--lui-radius-pill)] bg-[var(--lui-surface-muted)] px-1 py-0.5 font-mono text-[11px] leading-tight tabular-nums">{index}</span>
      )}
      <span className="truncate" title={snippet ? undefined : label}>{label}</span>
    </button>
  )

  if (!snippet) return button
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent className="rounded-[var(--lui-radius-menu)] px-3.5 py-2 leading-relaxed [overflow-wrap:anywhere]">
          {snippet}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
