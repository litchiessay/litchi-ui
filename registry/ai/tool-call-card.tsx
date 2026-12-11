"use client"

import * as React from "react"
import { Check, ChevronDown, CircleAlert, Copy, RotateCcw, Wrench } from "lucide-react"
import { Collapsible } from "radix-ui"

import { Button } from "@/components/ui/button"
import { useClipboard } from "@/lib/clipboard"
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

function formatPayload(value: unknown) {
  try {
    const payload = typeof value === "string" ? JSON.parse(value) as unknown : value
    const text = JSON.stringify(payload, null, 2)
    if (text !== undefined) return { text, isJson: true }
  } catch {
    // Plain text and non-serializable values use their string representation.
  }

  try {
    return { text: String(value), isJson: false }
  } catch {
    return { text: "[Unserializable value]", isJson: false }
  }
}

function highlightJson(text: string) {
  const token = /("(?:\\.|[^"\\])*")(\s*:)?|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|\b(?:true|false|null)\b/g
  const parts: React.ReactNode[] = []
  let end = 0

  for (let match = token.exec(text); match; match = token.exec(text)) {
    const [value, quoted, colon, number] = match
    let kind = "literal"
    if (quoted) kind = colon ? "key" : "string"
    else if (number) kind = "number"

    parts.push(text.slice(end, match.index))
    parts.push(<span key={match.index} data-json-token={kind}>{quoted ?? value}</span>)
    if (colon) parts.push(colon)
    end = match.index + value.length
  }

  parts.push(text.slice(end))
  return parts
}

const collapsedPayloadHeight = 220

function ToolPayload({ label, value }: { label: "Arguments" | "Result"; value: unknown }) {
  const { text, isJson } = formatPayload(value)
  const content = React.useMemo(() => isJson ? highlightJson(text) : text, [isJson, text])
  const { copied, copy } = useClipboard(text)
  const [expanded, setExpanded] = React.useState(false)
  const [overflows, setOverflows] = React.useState(false)
  const preRef = React.useRef<HTMLPreElement>(null)
  const codeId = React.useId()
  const copyLabel = `${copied ? "Copied" : "Copy"} ${label}`

  React.useLayoutEffect(() => {
    const pre = preRef.current
    const code = pre?.firstElementChild
    if (!pre || !code) return

    const measure = () => setOverflows(pre.scrollHeight > collapsedPayloadHeight)
    measure()
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure)
      return () => window.removeEventListener("resize", measure)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(code)
    return () => observer.disconnect()
  }, [text])

  return (
    <div className="min-w-0">
      <div className="mb-1 flex items-center justify-between gap-2 text-[12px] text-[var(--lui-fg-muted)]">
        <span>{label}</span>
        <button
          type="button"
          className="lui-tool-copy lui-focus-ring relative inline-grid size-6 shrink-0 cursor-pointer place-items-center rounded-md hover:bg-[var(--lui-surface-hover)] hover:text-[var(--lui-fg)]"
          aria-label={copyLabel}
          title={copyLabel}
          data-copied={copied ? "" : undefined}
          onClick={copy}
        >
          <Copy aria-hidden="true" strokeWidth={1.6} className="lui-tool-copy-icon absolute size-3.5" />
          <Check aria-hidden="true" strokeWidth={1.8} className="lui-tool-copy-check absolute size-3.5 text-[var(--lui-success)]" />
        </button>
        <span role="status" className="sr-only">{copied ? copyLabel : ""}</span>
      </div>
      <div className="lui-tool-json rounded-[12px]" data-truncated={overflows && !expanded ? "" : undefined}>
        <pre
          ref={preRef}
          id={codeId}
          style={expanded ? undefined : { maxHeight: collapsedPayloadHeight }}
          className="overflow-hidden p-3 font-mono text-[12.5px] leading-[1.6] whitespace-pre-wrap tab-size-2"
        >
          <code className="block">{content}</code>
        </pre>
      </div>
      {overflows ? (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={codeId}
          onClick={() => setExpanded((previous) => !previous)}
          className="lui-focus-ring mt-1 inline-flex cursor-pointer rounded-md px-1.5 py-1 text-[12px] text-[var(--lui-fg-muted)] hover:text-[var(--lui-fg)] hover:underline"
        >
          {expanded ? "Show less" : "Show all"}
        </button>
      ) : null}
    </div>
  )
}

function ToolDisclosure({ open, children, className }: { open: boolean; children: React.ReactNode; className?: string }) {
  const [keepContent, setKeepContent] = React.useState(open)

  React.useEffect(() => {
    if (open) {
      setKeepContent(true)
      return
    }
    if (!keepContent) return
    // Keep the children through the 380ms close transition so it can reverse mid-flight.
    const timer = window.setTimeout(() => setKeepContent(false), 400)
    return () => window.clearTimeout(timer)
  }, [open, keepContent])

  return (
    <Collapsible.Content forceMount inert={!open} aria-hidden={open ? undefined : true} className={className}>
      <div className="lui-tool-disclosure">
        <div className="lui-tool-disclosure-inner">{open || keepContent ? children : null}</div>
      </div>
    </Collapsible.Content>
  )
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

  return <span role="timer" aria-label="Elapsed time" className="font-mono tabular-nums">{formatDuration(elapsed)}</span>
}

const defaultToolIcon = <Wrench strokeWidth={1.6} />

function ToolRunningIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 16 16" fill="none" {...props}>
      <circle cx="8" cy="8" r="6.1" stroke="var(--lui-border-strong)" />
      <path d="M8 1.9A6.1 6.1 0 0 1 14.1 8" stroke="currentColor" strokeLinecap="round" />
    </svg>
  )
}

const statusPresentation = {
  running: { label: "Running", icon: ToolRunningIcon, className: "lui-spinner text-[var(--lui-accent-signal)]" },
  success: { label: "Succeeded", icon: Check, className: "rounded-full bg-[var(--lui-accent-signal)] p-[3px] text-white" },
  error: { label: "Failed", icon: CircleAlert, className: "text-[var(--lui-danger-signal)]" },
}

export function ToolCallCard({
  name,
  summary,
  icon = defaultToolIcon,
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
        "min-w-0 rounded-[var(--lui-radius-menu)] bg-[var(--lui-surface)] text-[var(--lui-fg)] [box-shadow:var(--lui-shadow-paper)]",
        className
      )}
      {...props}
    >
      <Collapsible.Trigger className="lui-focus-ring group flex min-h-12 w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-[var(--lui-radius-menu)] px-3.5 py-2.5 text-left transition-colors hover:text-[var(--lui-fg-secondary)] motion-reduce:transition-none sm:gap-3.5">
        <span aria-hidden="true" className="flex size-4 shrink-0 items-center justify-center text-[var(--lui-fg-muted)] [&_svg]:size-4 [&_svg]:[stroke-width:1.6]">
          {icon}
        </span>
        <span className="flex min-w-0 flex-1 items-baseline gap-2">
          <span className={cn("shrink-0 truncate font-mono text-[13.5px] font-medium tracking-[-0.01em]", summary ? "max-w-[65%]" : "max-w-full")} title={name}>{name}</span>
          {summary ? <span className="min-w-0 truncate text-[13.5px] tracking-[-0.01em] text-[var(--lui-fg-muted)]" title={summary}>{summary}</span> : null}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-[13px] text-[var(--lui-fg-muted)] sm:gap-2">
          <StatusIcon aria-hidden="true" strokeWidth={status === "success" ? 2.5 : 1.7} className={cn("size-4 shrink-0", statusClass)} />
          <span className="sr-only">{label}</span>
          {status === "running" ? <ToolElapsed startedAt={startedAt} /> : null}
          {status !== "running" && durationMs !== undefined ? (
            <span className="font-mono tabular-nums">{formatDuration(durationMs)}</span>
          ) : null}
        </span>
        <ChevronDown aria-hidden="true" strokeWidth={1.5} className="size-3 shrink-0 text-[var(--lui-fg-muted)] transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
      </Collapsible.Trigger>

      <ToolDisclosure open={open}>
        <div className="flex min-w-0 flex-col gap-3 border-t border-[var(--lui-border-subtle)] px-3.5 pt-3 pb-3.5">
          {status === "error" ? (
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
              <p className="flex min-w-0 items-start gap-2 text-[13.5px] text-[var(--lui-danger-signal)]">
                <CircleAlert aria-hidden="true" strokeWidth={1.7} className="mt-0.5 size-4 shrink-0" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{error || "Tool call failed."}</span>
              </p>
              {onRetry ? (
                <Button
                  variant="secondary"
                  size="sm"
                  className="lui-tool-retry h-7 px-2.5 text-[12px] [&_svg]:size-3"
                  icon={<RotateCcw aria-hidden="true" className="lui-tool-retry-icon" />}
                  onClick={onRetry}
                >
                  Retry
                </Button>
              ) : null}
            </div>
          ) : null}
          {args !== undefined ? <ToolPayload label="Arguments" value={args} /> : null}
          {result !== undefined ? <ToolPayload label="Result" value={result} /> : null}
          {children}
          {status === "running" && result === undefined ? (
            <p className="text-[13.5px] text-[var(--lui-fg-muted)]">Waiting for a result…</p>
          ) : null}
        </div>
      </ToolDisclosure>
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
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className,
  ...props
}: ToolCallGroupProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const open = controlledOpen ?? internalOpen
  const runningCall = calls.find((call) => call.status === "running")
  const label = runningCall ? "Using tools…" : `Used ${calls.length} ${calls.length === 1 ? "tool" : "tools"}`

  return (
    <Collapsible.Root
      open={open}
      onOpenChange={(next) => {
        if (controlledOpen === undefined) setInternalOpen(next)
        onOpenChange?.(next)
      }}
      data-slot="tool-call-group"
      className={cn("min-w-0", className)}
      {...props}
    >
      <Collapsible.Trigger className="lui-focus-ring group inline-flex min-h-9 max-w-full cursor-pointer flex-wrap items-center gap-2.5 rounded-[var(--lui-radius-pill)] py-1 pr-2 text-[14px] tracking-[-0.01em] text-[var(--lui-fg-muted)] hover:text-[var(--lui-fg)] max-md:min-h-11">
        {calls.length > 0 ? (
          <span aria-hidden="true" className="flex shrink-0 items-center">
            {calls.slice(0, 3).map(({ id, icon = defaultToolIcon }) => (
              <span key={id} className="lui-tool-stack-icon -ml-1.5 flex size-[26px] items-center justify-center rounded-[9px] bg-[var(--lui-surface)] text-[var(--lui-fg-muted)] first:ml-0 [box-shadow:0_0_0_2px_var(--lui-tool-stack-ring,var(--lui-bg)),var(--lui-shadow-paper)] [&_svg]:size-3.5 [&_svg]:[stroke-width:1.6]">
                {icon}
              </span>
            ))}
          </span>
        ) : null}
        <span className="inline-flex items-center gap-1.5">
          <span className="lui-tool-group-label" data-text={runningCall ? label : undefined}>{label}</span>
          {runningCall || durationMs !== undefined ? (
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <span aria-hidden="true">·</span>
              {durationMs !== undefined ? formatDuration(durationMs) : <ToolElapsed startedAt={runningCall?.startedAt} />}
            </span>
          ) : null}
        </span>
        <ChevronDown aria-hidden="true" strokeWidth={1.5} className="size-3 shrink-0 transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
      </Collapsible.Trigger>
      <ToolDisclosure open={open} className="-mx-1">
        <div className="flex min-w-0 flex-col gap-2.5 px-1 pt-2.5 pb-1">
          {calls.map(({ id, ...call }) => <ToolCallCard key={id} {...call} />)}
        </div>
      </ToolDisclosure>
    </Collapsible.Root>
  )
}
