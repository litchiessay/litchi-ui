"use client"

import * as React from "react"
import { ChevronDown, CircleAlert } from "lucide-react"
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

interface ThinkingLabel {
  text: string
  status: ThinkingLoaderProps["status"]
}

function ThinkingSpinner() {
  return (
    <svg
      aria-hidden="true"
      className="lui-thinking-spinner absolute inset-0 size-4 text-[var(--lui-fg-muted)]"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="1.7"
    >
      {Array.from({ length: 8 }, (_, index) => (
        <path
          key={index}
          className="lui-thinking-ray"
          d="M8 1.8v2.6"
          transform={`rotate(${index * 45} 8 8)`}
          style={{ animationDelay: `${index * 100 - 800}ms` }}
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
  const [labels, setLabels] = React.useState<{
    shown: ThinkingLabel
    leaving: ThinkingLabel | null
    revision: number
  }>(() => ({
    shown: { text, status },
    leaving: null,
    revision: 0,
  }))

  if (text !== labels.shown.text || status !== labels.shown.status) {
    setLabels({ shown: { text, status }, leaving: labels.shown, revision: labels.revision + 1 })
  }

  useWidthMorph(capsuleRef, labels.revision, { duration: 460 })

  const capsule = (
    <span
      ref={capsuleRef}
      className={cn(
        "lui-thinking-capsule inline-flex h-9 max-w-full min-w-0 items-center gap-2 overflow-hidden rounded-[var(--lui-radius-pill)]",
        "bg-[var(--lui-surface)] pr-4 pl-3 text-[14px] [box-shadow:var(--lui-shadow-paper)]",
        canExpand && "group-hover:bg-[var(--lui-surface-hover)]"
      )}
    >
      <span aria-hidden="true" className="lui-thinking-icons relative size-4 shrink-0" data-status={status}>
        <ThinkingSpinner />
        <svg className="lui-thinking-check absolute inset-0 size-4 text-[var(--lui-accent-signal)]" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="m3.5 8 3 3 6-6" pathLength="1" />
        </svg>
        {status === "error" ? <CircleAlert className="lui-blur-in absolute inset-0 size-4 text-[var(--lui-danger-signal)]" strokeWidth={1.7} /> : null}
      </span>
      <span role="status" className="lui-thinking-slot min-w-0">
        {labels.leaving ? (
          <span
            key={`leaving:${labels.revision}`}
            aria-hidden="true"
            className="lui-thinking-label lui-thinking-leaving"
            data-status={labels.leaving.status}
            onAnimationEnd={() => setLabels((current) =>
              current.revision === labels.revision ? { ...current, leaving: null } : current
            )}
          >
            {labels.leaving.text}
          </span>
        ) : null}
        <span
          key={`shown:${labels.revision}`}
          className={cn("lui-thinking-label", labels.revision > 0 && "lui-thinking-enter")}
          data-status={labels.shown.status}
          data-text={labels.shown.status === "thinking" ? labels.shown.text : undefined}
        >
          {labels.shown.text}
        </span>
      </span>
      {canExpand ? (
        <ChevronDown
          aria-hidden="true"
          className="size-3 shrink-0 text-[var(--lui-fg-muted)] transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none"
          strokeWidth={1.6}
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
          <Collapsible.Trigger className="lui-focus-ring group flex max-w-full cursor-pointer items-center rounded-[var(--lui-radius-pill)] text-left max-md:min-h-11">
            {capsule}
          </Collapsible.Trigger>
          <Collapsible.Content className="lui-ai-disclosure">
            <div className="mt-3 border-l border-[var(--lui-border)] py-1 pl-3.5 text-sm leading-relaxed tracking-[-0.01em] text-[var(--lui-fg-muted)] [overflow-wrap:anywhere]">
              {children}
            </div>
          </Collapsible.Content>
        </>
      ) : capsule}
    </Collapsible.Root>
  )
}
