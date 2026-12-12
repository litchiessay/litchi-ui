"use client"

import * as React from "react"
import { Check, ChevronDown } from "lucide-react"

import { ActionBar } from "@/components/ui/action-bar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export interface DecisionItem {
  id: string
  title: string
  detail?: string
  primaryLabel: string
  secondaryLabel: string
  /** Whether to start with only the question visible. */
  collapsed?: boolean
}

export type DecisionChoice = "primary" | "secondary"

export interface DecisionInboxProps extends Omit<React.ComponentProps<"div">, "children"> {
  decisions: readonly DecisionItem[]
  onDecide?: (decision: DecisionItem, choice: DecisionChoice) => void
  onUndo?: (decision: DecisionItem) => void
  /** Time to undo a choice. Zero keeps confirmations visible indefinitely. */
  autoDismissMs?: number
  emptyTitle?: string
  pendingLabel?: (count: number) => string
}

interface RowState {
  open: boolean
  answer?: { choice: DecisionChoice; at: number }
  dismissed?: boolean
}

interface DecisionRowProps {
  item: DecisionItem
  state: RowState
  autoDismissMs: number
  onChange: (state: RowState) => void
  onDismiss: (id: string) => void
}

function DecisionRow({ item, state, autoDismissMs, onChange, onDismiss }: DecisionRowProps) {
  const { open, answer, dismissed } = state
  const panelId = React.useId()

  React.useEffect(() => {
    if (dismissed || !answer || autoDismissMs <= 0) return
    // Keep each deadline independent of edits to the rest of the inbox.
    const remaining = answer.at + autoDismissMs - Date.now()
    const timer = window.setTimeout(() => onDismiss(item.id), Math.max(0, remaining))
    return () => window.clearTimeout(timer)
  }, [answer, autoDismissMs, dismissed, item.id, onDismiss])

  function decide(choice: DecisionChoice) {
    onChange({ open: true, answer: { choice, at: Date.now() } })
  }

  return (
    <div
      data-slot="decision-row"
      data-state={dismissed ? "closed" : "open"}
      data-choice={answer?.choice}
      className="lui-grid-disclosure"
      inert={dismissed}
      aria-hidden={dismissed}
    >
      <div>
        <div className="border-t border-[var(--lui-border-subtle)] px-5 sm:px-6">
          <button
            type="button"
            disabled={!!answer}
            aria-controls={panelId}
            aria-expanded={open}
            className={cn(
              "lui-focus-ring flex w-full cursor-pointer items-center justify-between gap-3 rounded-md pt-4 text-left transition-[padding] duration-[380ms] ease-[var(--lui-ease-spring)] disabled:cursor-default motion-reduce:transition-none",
              open ? "pb-1" : "pb-4 text-[var(--lui-fg-muted)] hover:text-[var(--lui-fg)]"
            )}
            onClick={() => onChange({ open: !open })}
          >
            <span className={open ? "lui-text-section [overflow-wrap:anywhere]" : "lui-text-body truncate"}>{item.title}</span>
            {!answer ? <ChevronDown aria-hidden="true" strokeWidth={1.6} className={cn("size-3.5 shrink-0 text-[var(--lui-fg-muted)] transition-transform motion-reduce:transition-none", open && "rotate-180")} /> : null}
          </button>
          <div id={panelId} className="lui-grid-disclosure -mx-1" data-state={open ? "open" : "closed"} inert={!open} aria-hidden={!open}>
            <div>
              <div className={cn("flex flex-col gap-3.5 px-1 pb-5", !item.detail && "pt-2")}>
                {item.detail ? <p className="lui-text-meta text-[var(--lui-fg-muted)] [overflow-wrap:anywhere]">{item.detail}</p> : null}
                {answer ? (
                  <ActionBar compact className="lui-blur-in">
                    <span role="status" className="lui-text-meta inline-flex min-w-0 items-center gap-2 text-[var(--lui-fg-secondary)] [overflow-wrap:anywhere]">
                      <Check aria-hidden="true" strokeWidth={2.2} className="size-4 shrink-0 text-[var(--lui-accent-signal)]" />
                      {answer.choice === "primary" ? item.primaryLabel : item.secondaryLabel}
                    </span>
                    <Button size="sm" variant="ghost" onClick={() => onChange({ open: true })}>Undo</Button>
                  </ActionBar>
                ) : (
                  <ActionBar compact>
                    <Button size="sm" variant="primary" onClick={() => decide("primary")}>{item.primaryLabel}</Button>
                    <Button size="sm" variant="secondary" onClick={() => decide("secondary")}>{item.secondaryLabel}</Button>
                  </ActionBar>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function isOpen(item: DecisionItem, states: Map<string, RowState>) {
  return states.get(item.id)?.open ?? !item.collapsed
}

export function DecisionInbox({
  decisions,
  onDecide,
  onUndo,
  autoDismissMs = 1100,
  emptyTitle = "All caught up",
  pendingLabel = (count) => `${count} ${count === 1 ? "needs" : "need"} your input`,
  className,
  ...props
}: DecisionInboxProps) {
  const [states, setStates] = React.useState(() => new Map<string, RowState>())
  const pending = decisions.filter((item) => !states.get(item.id)?.answer).length

  const dismiss = React.useCallback((id: string) => {
    setStates((current) => {
      const row = current.get(id)
      if (!row?.answer || row.dismissed) return current
      const next = new Map(current)
      next.set(id, { ...row, dismissed: true })
      const index = decisions.findIndex((item) => item.id === id)
      const collapsed = decisions.slice(index + 1).find((item) => !isOpen(item, current))
        ?? decisions.find((item) => !isOpen(item, current))
      if (collapsed) next.set(collapsed.id, { open: true })
      return next
    })
  }, [decisions])

  function change(item: DecisionItem, state: RowState) {
    setStates((current) => new Map(current).set(item.id, state))
    if (state.answer) onDecide?.(item, state.answer.choice)
    else if (states.get(item.id)?.answer) onUndo?.(item)
  }

  return (
    <Card data-slot="decision-inbox" className={cn("min-w-0 gap-0 py-0 motion-reduce:transition-none", className)} {...props}>
      <div role="status" className="flex items-center gap-2.5 px-5 py-3.5 text-[length:var(--lui-text-meta)] font-medium tracking-[var(--lui-tracking-meta)] sm:px-6">
        {pending ? (
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0 text-[var(--lui-warning-signal)]">
            <path fill="currentColor" d="M6.9 2.4a1.25 1.25 0 0 1 2.2 0l5.59 9.95a1.25 1.25 0 0 1-1.09 1.86H2.4a1.25 1.25 0 0 1-1.09-1.86Z" />
            <path d="M8 5.7v3m0 2.15v.1" stroke="var(--lui-surface)" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        ) : (
          <Check aria-hidden="true" className="size-4 shrink-0 rounded-full bg-[var(--lui-accent-signal)] p-[3px] text-white" strokeWidth={3} />
        )}
        {pending ? pendingLabel(pending) : emptyTitle}
      </div>
      {decisions.map((item) => (
        <DecisionRow
          key={item.id}
          item={item}
          state={states.get(item.id) ?? { open: !item.collapsed }}
          autoDismissMs={autoDismissMs}
          onChange={(state) => change(item, state)}
          onDismiss={dismiss}
        />
      ))}
    </Card>
  )
}
