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
        "lui-focus-ring inline-flex min-h-8 min-w-0 max-w-full cursor-pointer items-center gap-1.5 rounded-[var(--lui-radius-pill)] bg-[var(--lui-surface)] px-3 py-1 text-[length:var(--lui-text-meta)] font-medium tracking-[var(--lui-tracking-meta)] text-[var(--lui-fg-secondary)] [box-shadow:var(--lui-shadow-paper)]",
        "hover:bg-[var(--lui-surface-hover)] hover:text-[var(--lui-fg)] aria-pressed:bg-[var(--lui-subtle)] aria-pressed:text-[var(--lui-fg)] max-md:min-h-11 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) onSelect(event)
      }}
      {...props}
    >
      {index === undefined ? <Link2 aria-hidden="true" className="size-3.5 shrink-0" /> : (
        <span className="shrink-0 font-mono lui-text-caption text-[var(--lui-fg-muted)] tabular-nums">{index}</span>
      )}
      <span className="truncate" title={snippet ? undefined : label}>{label}</span>
    </button>
  )

  if (!snippet) return button
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent className="rounded-[var(--lui-radius-menu)] px-3.5 py-2 [overflow-wrap:anywhere]">
          {snippet}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
