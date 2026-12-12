"use client"

import * as React from "react"
import { Check, ChevronDown, CircleAlert, Pause, RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export interface AgentPlanStep {
  id: string
  title: string
  detail?: string
  status: "pending" | "running" | "completed" | "waiting" | "error"
  durationMs?: number
  /** Start time in epoch milliseconds. */
  startedAt?: number
  error?: string
  actionLabel?: string
  onAction?: () => void
  onRetry?: () => void
}

export interface AgentPlanProps extends Omit<React.ComponentProps<"div">, "title" | "children"> {
  title: string
  subtitle?: string
  steps: readonly AgentPlanStep[]
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  collapsible?: boolean
  footer?: React.ReactNode
}

function duration(ms: number) {
  return `${(Math.max(0, ms) / 1000).toFixed(1)}s`
}

function StepTimer({ startedAt, active }: { startedAt?: number; active: boolean }) {
  const [start] = React.useState(Date.now)
  const [elapsed, setElapsed] = React.useState(0)

  React.useEffect(() => {
    if (!active) return
    const update = () => setElapsed(Date.now() - (startedAt ?? start))
    update()
    const timer = window.setInterval(update, 100)
    return () => window.clearInterval(timer)
  }, [active, start, startedAt])

  return <span role="timer" aria-label="Elapsed time">{duration(elapsed)}</span>
}

function StepIcon({ status }: Pick<AgentPlanStep, "status">) {
  switch (status) {
    case "completed":
      return <Check className="size-4 rounded-full bg-[var(--lui-accent-signal)] p-[3px] text-white" strokeWidth={3} />
    case "running":
      return (
        <svg viewBox="0 0 16 16" fill="none" strokeWidth="1.6" className="lui-spinner size-4">
          <circle cx="8" cy="8" r="7" stroke="var(--lui-border-strong)" />
          <path d="M8 1a7 7 0 0 1 7 7" stroke="var(--lui-accent-signal)" strokeLinecap="round" />
        </svg>
      )
    case "pending":
      return <span className="size-4 rounded-full border border-[var(--lui-border-strong)]" />
    case "waiting":
      return <Pause fill="currentColor" className="size-4 rounded-full bg-[var(--lui-warning-signal)] p-[3px] text-white" />
    case "error":
      return <CircleAlert className="size-4 text-[var(--lui-danger-signal)]" />
  }
}

function PlanStep({ step, open }: { step: AgentPlanStep; open: boolean }) {
  const running = step.status === "running"
  const failed = step.status === "error"
  return (
    <li data-slot="agent-plan-step" data-status={step.status} className="relative flex gap-3 pb-4 last:pb-0 before:absolute before:top-6 before:bottom-0 before:left-[7.5px] before:w-px before:bg-[var(--lui-border-subtle)] last:before:hidden">
      <span aria-hidden="true" className="mt-1 flex size-4 shrink-0">
        <StepIcon status={step.status} />
      </span>
      <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
        <div className="flex items-baseline justify-between gap-3">
          <span className={cn(
            "lui-plan-label min-w-0 text-[length:var(--lui-text-body)] tracking-[var(--lui-tracking-body)] leading-6",
            step.status === "pending" && "text-[var(--lui-fg-muted)]",
            running && "font-medium"
          )} data-text={running ? step.title : undefined}>
            {step.title}
          </span>
          <span className="sr-only">{step.status}</span>
          <span className="lui-text-caption shrink-0 font-mono text-[var(--lui-fg-muted)] tabular-nums">
            {running && (step.startedAt !== undefined || !step.detail) ? <StepTimer startedAt={step.startedAt} active={open} /> : null}
            {step.status === "completed" && step.durationMs !== undefined ? duration(step.durationMs) : null}
          </span>
        </div>
        {step.detail ? <p className="mt-0.5 lui-text-meta text-[var(--lui-fg-muted)]">{step.detail}</p> : null}
        {failed ? (
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
            <p role="alert" className="lui-text-meta text-[var(--lui-danger-signal)]">{step.error || "This step failed."}</p>
            {step.onRetry ? (
              <Button variant="secondary" size="sm" icon={<RotateCcw aria-hidden="true" />} onClick={step.onRetry}>Retry</Button>
            ) : null}
          </div>
        ) : null}
        {step.actionLabel && step.onAction ? (
          <Button className="mt-2" variant="secondary" size="sm" onClick={step.onAction}>{step.actionLabel}</Button>
        ) : null}
      </div>
    </li>
  )
}

export function AgentPlan({
  title,
  subtitle,
  steps,
  defaultOpen = true,
  open: controlledOpen,
  onOpenChange,
  collapsible = true,
  footer,
  className,
  ...props
}: AgentPlanProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const open = !collapsible || (controlledOpen ?? internalOpen)
  const stepsId = React.useId()
  const completed = steps.filter((step) => step.status === "completed").length
  const Header = collapsible ? "button" : "div"

  function toggle() {
    if (controlledOpen === undefined) setInternalOpen(!open)
    onOpenChange?.(!open)
  }

  return (
    <Card
      data-slot="agent-plan"
      className={cn("min-w-0 gap-0 p-5 motion-reduce:transition-none sm:p-6", className)}
      {...props}
    >
      <Header
        type={collapsible ? "button" : undefined}
        onClick={collapsible ? toggle : undefined}
        aria-expanded={collapsible ? open : undefined}
        aria-controls={collapsible ? stepsId : undefined}
        className={cn("flex w-full flex-wrap items-start gap-x-2 gap-y-1 text-left", collapsible && "lui-focus-ring cursor-pointer rounded-md")}
      >
        <span className="lui-text-section min-w-0 flex-1 [overflow-wrap:anywhere]">{title}</span>
        <span className="mt-0.5 flex shrink-0 items-center gap-2 lui-text-caption text-[var(--lui-fg-muted)]">
          <span className="font-mono tabular-nums">{completed} / {steps.length} steps</span>
          {collapsible ? <ChevronDown aria-hidden="true" strokeWidth={1.6} className={cn("size-3.5 transition-transform motion-reduce:transition-none", open && "rotate-180")} /> : null}
        </span>
        {subtitle ? <span className="lui-text-meta w-full text-[var(--lui-fg-muted)] [overflow-wrap:anywhere]">{subtitle}</span> : null}
      </Header>
      <div
        role="progressbar"
        aria-label={title}
        aria-valuenow={completed}
        aria-valuemax={steps.length || 1}
        className="mt-4 h-0.5 overflow-hidden rounded-full bg-[var(--lui-subtle)]"
      >
        <div className="h-full rounded-full bg-[var(--lui-accent-signal)] transition-[width] duration-[380ms] ease-[var(--lui-ease-spring)] motion-reduce:transition-none" style={{ width: steps.length ? `${completed / steps.length * 100}%` : 0 }} />
      </div>
      <div id={stepsId} className="lui-grid-disclosure" data-state={open ? "open" : "closed"} inert={!open} aria-hidden={!open}>
        <div>
          <ol className="mt-5">
            {steps.map((step) => <PlanStep key={step.id} step={step} open={open} />)}
          </ol>
          {footer ? <div className="mt-5 border-t border-[var(--lui-border-subtle)] pt-4">{footer}</div> : null}
        </div>
      </div>
    </Card>
  )
}
