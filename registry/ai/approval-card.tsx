"use client"

import * as React from "react"
import { Check, ChevronDown, X } from "lucide-react"
import { Collapsible } from "radix-ui"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CodeBlock } from "@/components/ui/code-block"
import { cn } from "@/lib/utils"

export interface ApprovalCardProps extends Omit<React.ComponentProps<"div">, "title" | "children"> {
  title: string
  description?: React.ReactNode
  /** Short context displayed inline with the risk level. */
  metadata?: React.ReactNode
  risk?: "low" | "medium" | "high"
  details?: readonly { label: string; value: React.ReactNode }[]
  code?: string
  defaultDetailsOpen?: boolean
  status: "pending" | "approved" | "rejected"
  loading?: boolean | "approve" | "reject"
  onApprove?: () => void
  onReject?: () => void
}

const riskLabels = { low: "Low risk", medium: "Medium risk", high: "High risk" } as const

function ApprovalStatusIcon({ status, risk }: Pick<ApprovalCardProps, "status" | "risk">) {
  if (status === "approved") return <Check className="size-4 text-[var(--lui-accent-signal)]" strokeWidth={1.7} />
  if (status === "rejected") return <X className="size-4 text-[var(--lui-danger-signal)]" strokeWidth={1.7} />

  if (risk === "medium" || risk === "high") {
    return (
      <svg viewBox="0 0 16 16" className="size-4 text-[var(--lui-warning-signal)]">
        <path fill="currentColor" d="M6.9 2.4a1.25 1.25 0 0 1 2.2 0l5.59 9.95a1.25 1.25 0 0 1-1.09 1.86H2.4a1.25 1.25 0 0 1-1.09-1.86Z" />
        <path d="M8 5.7v3m0 2.15v.1" stroke="var(--lui-surface)" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    )
  }

  return <span className="size-2 rounded-full bg-[var(--lui-accent-signal)]" />
}

export function ApprovalCard({
  title,
  description,
  metadata,
  risk,
  details,
  code,
  defaultDetailsOpen = false,
  status,
  loading = false,
  onApprove,
  onReject,
  className,
  ...props
}: ApprovalCardProps) {
  const pending = status === "pending"
  const statusLabel = pending ? "Approval required" : status === "approved" ? "Approved" : "Rejected"
  const detailLabel = code ? "command" : "details"
  const hasMetadata = Boolean(metadata) || metadata === 0

  return (
    <Card
      data-slot="approval-card"
      data-status={status}
      aria-busy={pending && Boolean(loading) || undefined}
      className={cn("min-w-0 gap-0 py-0 tracking-[-0.01em]", className)}
      {...props}
    >
      <div className="flex items-center gap-2.5 border-b border-[var(--lui-border-subtle)] px-5 py-3.5 sm:px-6">
        <span key={status} aria-hidden="true" className="lui-blur-in flex size-4 shrink-0 items-center justify-center">
          <ApprovalStatusIcon status={status} risk={risk} />
        </span>
        <span role="status" className="text-[14px] font-medium">{statusLabel}</span>
      </div>

      <CardContent className="min-w-0 px-5 pt-5 pb-5 sm:px-6 sm:pt-6 sm:pb-6">
        <div className="text-base leading-snug font-semibold [overflow-wrap:anywhere]">{title}</div>
        {hasMetadata || risk ? (
          <div className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--lui-fg-muted)] [overflow-wrap:anywhere]">
            {metadata}{hasMetadata && risk ? " · " : null}{risk ? <span className="whitespace-nowrap">{riskLabels[risk]}</span> : null}
          </div>
        ) : null}
        {pending ? (
          <>
            {description ? <div className="mt-2 text-sm leading-relaxed text-[var(--lui-fg-muted)] [overflow-wrap:anywhere]">{description}</div> : null}
            {code || details?.length ? (
              <Collapsible.Root defaultOpen={defaultDetailsOpen} className="mt-2">
                <Collapsible.Trigger className="lui-focus-ring group -ml-2 inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full px-2 text-[13.5px] text-[var(--lui-fg-muted)] hover:text-[var(--lui-fg)] max-md:min-h-11">
                  <span className="group-data-[state=open]:hidden">Show {detailLabel}</span>
                  <span className="hidden group-data-[state=open]:inline">Hide {detailLabel}</span>
                  <ChevronDown aria-hidden="true" strokeWidth={1.5} className="size-3 transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
                </Collapsible.Trigger>
                <Collapsible.Content className="lui-ai-disclosure">
                  <div className="flex min-w-0 flex-col gap-2.5 pt-2 pb-1">
                    {details?.length ? (
                      <dl className="flex min-w-0 flex-col gap-1.5 text-[13.5px]">
                        {details.map(({ label, value }) => (
                          <div key={label} className="grid min-w-0 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2 [overflow-wrap:anywhere]">
                            <dt className="text-[var(--lui-fg-muted)]">{label}</dt>
                            <dd>{value}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : null}
                    {code ? <CodeBlock filename="Command" code={code} maxCollapsedLines={6} wrapLines /> : null}
                  </div>
                </Collapsible.Content>
              </Collapsible.Root>
            ) : null}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Button loading={loading === true || loading === "approve"} disabled={Boolean(loading) || !onApprove} onClick={onApprove}>
                Approve
              </Button>
              <Button variant="secondary" loading={loading === "reject"} disabled={Boolean(loading) || !onReject} onClick={onReject}>
                Reject
              </Button>
            </div>
          </>
        ) : null}
      </CardContent>
    </Card>
  )
}
