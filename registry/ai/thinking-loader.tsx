"use client"

import * as React from "react"
import { Check, ChevronDown, CircleAlert } from "lucide-react"
import { Collapsible } from "radix-ui"

import { useWidthMorph } from "@/lib/motion"
import { cn } from "@/lib/utils"

export interface ThinkingLoaderProps extends React.ComponentProps<"div"> {
  status: "thinking" | "done" | "error"
  /** Custom status text. During thinking, phases take precedence. */
  label?: string
  /** Progress labels shown in order, with the final label held until status changes. */
  phases?: readonly string[]
  phaseIntervalMs?: number
  durationMs?: number
}

function ThinkingSpinner() {
  return (
    <svg
      aria-hidden="true"
      className="lui-spinner size-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="2.5"
    >
      {Array.from({ length: 8 }, (_, index) => (
        <path
          key={index}
          d="M12 3v4"
          transform={`rotate(${index * 45} 12 12)`}
          opacity={(index + 1) / 8}
        />
      ))}
    </svg>
  )
}

export function ThinkingLoader({
  status,
  label,
  phases,
  phaseIntervalMs = 850,
  durationMs,
  children,
  className,
  ...props
}: ThinkingLoaderProps) {
  const [phase, setPhase] = React.useState(0)
  const capsuleRef = React.useRef<HTMLSpanElement>(null)
  const phaseCount = phases?.length ?? 0

  React.useEffect(() => {
    setPhase(0)
    if (status !== "thinking" || phaseCount < 2) return

    let nextPhase = 0
    const timer = window.setInterval(() => {
      nextPhase += 1
      setPhase(nextPhase)
      if (nextPhase === phaseCount - 1) window.clearInterval(timer)
    }, Math.max(100, phaseIntervalMs))
    return () => window.clearInterval(timer)
  }, [status, phaseCount, phaseIntervalMs])

  const defaults = {
    thinking: "Thinking…",
    done: durationMs === undefined ? "Thought complete" : `Thought for ${(Math.max(0, durationMs) / 1000).toFixed(1)}s`,
    error: "Thinking failed",
  }
  const text = (status === "thinking" ? phases?.[phase] : undefined) ?? label ?? defaults[status]
  const canExpand = children != null && children !== false
  const transitionKey = `${status}:${text}`
  useWidthMorph(capsuleRef, transitionKey)

  const capsule = (
    <span
      ref={capsuleRef}
      className={cn(
        "inline-flex min-h-8 max-w-full min-w-0 items-center gap-2 overflow-hidden rounded-[var(--lui-radius-pill)]",
        "border border-[var(--lui-border-strong)] bg-[var(--lui-surface)] px-3 py-1 text-[13px] font-medium [box-shadow:var(--lui-shadow-xs)]",
        canExpand && "group-hover:bg-[var(--lui-surface-hover)] max-md:min-h-10"
      )}
    >
      <span
        key={status}
        aria-hidden="true"
        className={cn(
          "lui-blur-in flex size-4 shrink-0 items-center justify-center",
          status === "thinking" && "text-[var(--lui-fg-secondary)]",
          status === "done" && "text-[var(--lui-success)]",
          status === "error" && "text-[var(--lui-destructive)]"
        )}
      >
        {status === "thinking" ? <ThinkingSpinner /> : null}
        {status === "done" ? <Check className="size-4" /> : null}
        {status === "error" ? <CircleAlert className="size-4" /> : null}
      </span>
      <span role="status" className="min-w-0 text-[var(--lui-fg-secondary)]">
        <span
          key={transitionKey}
          className={cn("lui-blur-in block truncate", status === "thinking" && "lui-thinking-shimmer")}
        >
          {text}
        </span>
      </span>
      {canExpand ? (
        <ChevronDown
          aria-hidden="true"
          className="size-3.5 shrink-0 text-[var(--lui-fg-muted)] transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none"
        />
      ) : null}
    </span>
  )

  return (
    <Collapsible.Root
      data-slot="thinking-loader"
      data-status={status}
      className={cn("min-w-0 max-w-full", className)}
      {...props}
    >
      {canExpand ? (
        <>
          <Collapsible.Trigger className="lui-focus-ring group flex max-w-full cursor-pointer rounded-[var(--lui-radius-pill)] text-left">
            {capsule}
          </Collapsible.Trigger>
          <Collapsible.Content className="lui-ai-disclosure">
            <div className="mt-2 border-l border-[var(--lui-border-strong)] py-1 pl-3 text-sm leading-relaxed text-[var(--lui-fg-secondary)] [overflow-wrap:anywhere]">
              {children}
            </div>
          </Collapsible.Content>
        </>
      ) : capsule}
    </Collapsible.Root>
  )
}
