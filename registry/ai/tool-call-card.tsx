"use client"

import * as React from "react"
import { Check, ChevronDown, CircleAlert, Layers, LoaderCircle, RotateCcw, Wrench } from "lucide-react"
import { Collapsible } from "radix-ui"

import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/ui/code-block"
import { cn } from "@/lib/utils"

export interface ToolCallCardProps extends React.ComponentProps<"div"> {
  name: string
  summary?: string
  icon?: React.ReactNode
  status: "running" | "success" | "error"
  args?: unknown
  result?: unknown
  error?: string
  /** Start timestamp in epoch milliseconds. Pass it to retain elapsed time across remounts. */
  startedAt?: number
  durationMs?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  openOnError?: boolean
  onRetry?: () => void
}

function formatDuration(ms: number) {
  return `${(Math.max(0, ms) / 1000).toFixed(1)}s`
}

function formatPayload(value: unknown): string {
  try {
    const payload = typeof value === "string" ? JSON.parse(value) as unknown : value
    return JSON.stringify(payload, null, 2) ?? String(payload)
  } catch {
    return String(value)
  }
}

function ToolElapsed({ startedAt }: { startedAt?: number }) {
  const [elapsed, setElapsed] = React.useState(0)

  React.useEffect(() => {
    const start = startedAt ?? Date.now()
    const update = () => setElapsed(Date.now() - start)
    update()
    const timer = window.setInterval(update, 100)
    return () => window.clearInterval(timer)
  }, [startedAt])

  return <span aria-label="Elapsed time" className="tabular-nums">{formatDuration(elapsed)}</span>
}

const statusPresentation = {
  running: { label: "Running", icon: LoaderCircle, className: "lui-spinner text-[var(--lui-fg-secondary)]" },
  success: { label: "Succeeded", icon: Check, className: "text-[var(--lui-success)]" },
  error: { label: "Failed", icon: CircleAlert, className: "text-[var(--lui-destructive)]" },
}

export function ToolCallCard({
  name,
  summary,
  icon = <Wrench className="size-4" />,
  status,
  args,
  result,
  error,
  startedAt,
  durationMs,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  openOnError = false,
  onRetry,
  className,
  children,
  ...props
}: ToolCallCardProps) {
  const expandForError = openOnError && status === "error"
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen || expandForError)
  const previousError = React.useRef(false)
  const open = controlledOpen ?? internalOpen

  const changeOpen = React.useCallback((next: boolean) => {
    if (controlledOpen === undefined) setInternalOpen(next)
    onOpenChange?.(next)
  }, [controlledOpen, onOpenChange])

  React.useEffect(() => {
    const enteredError = expandForError && !previousError.current
    previousError.current = expandForError
    if (enteredError && !open) changeOpen(true)
  }, [expandForError, open, changeOpen])

  const { label, icon: StatusIcon, className: statusClass } = statusPresentation[status]

  return (
    <Collapsible.Root
      open={open}
      onOpenChange={changeOpen}
      data-slot="tool-call-card"
      data-status={status}
      className={cn(
        "min-w-0 rounded-[var(--lui-radius-menu)] border border-[var(--lui-border-strong)] bg-[var(--lui-surface)] text-[var(--lui-fg)] [box-shadow:var(--lui-shadow-card)]",
        className
      )}
      {...props}
    >
      <Collapsible.Trigger className="lui-focus-ring group flex min-h-12 w-full min-w-0 cursor-pointer items-center gap-2 rounded-[var(--lui-radius-menu)] px-2.5 py-2 text-left transition-colors hover:bg-[var(--lui-surface-hover)] motion-reduce:transition-none sm:gap-2.5 sm:px-3">
        <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-[var(--lui-radius-item)] border border-[var(--lui-border)] bg-[var(--lui-surface-muted)] text-[var(--lui-fg-secondary)]">
          {icon}
        </span>
        <span className="flex min-w-0 flex-1 items-baseline gap-2">
          <span className={cn("shrink-0 truncate font-mono text-[12px] font-semibold", summary ? "max-w-[65%]" : "max-w-full")} title={name}>{name}</span>
          {summary ? <span className="min-w-0 truncate text-[12px] text-[var(--lui-fg-secondary)]" title={summary}>{summary}</span> : null}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-[12px] text-[var(--lui-fg-secondary)]">
          <StatusIcon aria-hidden="true" className={cn("size-3.5", statusClass)} />
          <span className="sr-only">{label}</span>
          {status === "running" ? <ToolElapsed startedAt={startedAt} /> : null}
          {status !== "running" && durationMs !== undefined ? (
            <span className="tabular-nums">{formatDuration(durationMs)}</span>
          ) : null}
        </span>
        <ChevronDown aria-hidden="true" className="size-3.5 shrink-0 text-[var(--lui-fg-muted)] transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
      </Collapsible.Trigger>

      <Collapsible.Content className="lui-ai-disclosure">
        <div className="flex min-w-0 flex-col gap-2.5 border-t border-[var(--lui-border)] p-2.5 sm:p-3">
          {summary ? <p className="text-[13px] text-[var(--lui-fg-secondary)] [overflow-wrap:anywhere]">{summary}</p> : null}
          {args !== undefined ? (
            <CodeBlock filename="Arguments" code={formatPayload(args)} maxCollapsedLines={7} wrapLines />
          ) : null}
          {result !== undefined ? (
            <CodeBlock filename="Result" code={formatPayload(result)} maxCollapsedLines={7} wrapLines />
          ) : null}
          {status === "error" ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--lui-radius-item)] border border-[var(--lui-destructive-border)] bg-[var(--lui-destructive-soft)] p-2.5">
              <p className="min-w-0 flex-1 text-[13px] text-[var(--lui-fg)] [overflow-wrap:anywhere]">{error || "Tool call failed."}</p>
              {onRetry ? <Button variant="secondary" size="sm" icon={<RotateCcw aria-hidden="true" />} onClick={onRetry}>Retry</Button> : null}
            </div>
          ) : null}
          {children}
          {status === "running" && result === undefined ? (
            <p className="text-[13px] text-[var(--lui-fg-secondary)]">Waiting for a result…</p>
          ) : null}
        </div>
      </Collapsible.Content>
    </Collapsible.Root>
  )
}

export interface ToolCallGroupProps extends Omit<React.ComponentProps<"div">, "children"> {
  calls: readonly (ToolCallCardProps & { id: string })[]
  durationMs?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

export function ToolCallGroup({
  calls,
  durationMs,
  open,
  defaultOpen,
  onOpenChange,
  className,
  ...props
}: ToolCallGroupProps) {
  const running = calls.some((call) => call.status === "running")
  const label = `${running ? "Using" : "Used"} ${calls.length} ${calls.length === 1 ? "tool" : "tools"}`

  return (
    <Collapsible.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      data-slot="tool-call-group"
      className={cn("min-w-0", className)}
      {...props}
    >
      <Collapsible.Trigger className="lui-focus-ring group inline-flex min-h-9 max-w-full cursor-pointer flex-wrap items-center gap-2 rounded-[var(--lui-radius-pill)] border border-[var(--lui-border)] bg-[var(--lui-surface-subtle)] px-3 py-1.5 text-[13px] font-medium text-[var(--lui-fg-secondary)] hover:bg-[var(--lui-surface-hover)] max-md:min-h-10">
        <Layers aria-hidden="true" className="size-3.5 shrink-0" />
        <span>{label}{durationMs === undefined ? "" : ` · ${formatDuration(durationMs)}`}</span>
        <ChevronDown aria-hidden="true" className="size-3.5 shrink-0 transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
      </Collapsible.Trigger>
      <Collapsible.Content className="lui-ai-disclosure">
        <div className="flex min-w-0 flex-col gap-2 border-l border-[var(--lui-border-strong)] pb-1 pl-2.5 pt-2.5">
          {calls.map(({ id, ...call }) => <ToolCallCard key={id} {...call} />)}
        </div>
      </Collapsible.Content>
    </Collapsible.Root>
  )
}
