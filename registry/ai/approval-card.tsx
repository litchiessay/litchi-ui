"use client"

import * as React from "react"
import { Check, ShieldCheck, ShieldQuestion, X } from "lucide-react"
import { Collapsible } from "radix-ui"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { CodeBlock } from "@/components/ui/code-block"
import { cn } from "@/lib/utils"

export interface ApprovalCardProps extends Omit<React.ComponentProps<"div">, "title" | "children"> {
  title: string
  description?: React.ReactNode
  risk?: "low" | "medium" | "high"
  details?: readonly { label: string; value: React.ReactNode }[]
  code?: string
  status: "pending" | "approved" | "rejected"
  loading?: boolean | "approve" | "reject"
  onApprove?: () => void
  onReject?: () => void
}

const riskVariants = { low: "secondary", medium: "warning", high: "destructive" } as const

export function ApprovalCard({
  title,
  description,
  risk,
  details,
  code,
  status,
  loading = false,
  onApprove,
  onReject,
  className,
  ...props
}: ApprovalCardProps) {
  const pending = status === "pending"
  const approved = status === "approved"
  const Icon = pending ? ShieldQuestion : approved ? ShieldCheck : X
  const statusLabel = pending ? "Approval required" : approved ? "Approved" : "Rejected"

  return (
    <Card
      variant="elevated"
      data-slot="approval-card"
      data-status={status}
      aria-busy={pending && Boolean(loading) || undefined}
      className={cn("min-w-0 gap-0 p-3.5 sm:p-4.5", className)}
      {...props}
    >
      <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
        <span
          key={status}
          aria-hidden="true"
          className={cn(
            "lui-blur-in flex size-10 shrink-0 items-center justify-center rounded-[var(--lui-radius-item)] border",
            pending && "border-[var(--lui-border-strong)] bg-[var(--lui-surface-muted)] text-[var(--lui-fg-secondary)]",
            approved && "border-[var(--lui-success-border)] bg-[var(--lui-success-soft)] text-[var(--lui-success)]",
            status === "rejected" && "border-[var(--lui-destructive-border)] bg-[var(--lui-destructive-soft)] text-[var(--lui-destructive)]"
          )}
        >
          <Icon className="size-4.5" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span role="status" className="text-[12px] font-medium text-[var(--lui-fg-secondary)]">{statusLabel}</span>
          <span className="text-[15px] leading-snug font-semibold [overflow-wrap:anywhere]">{title}</span>
        </div>
        {pending && risk ? (
          <Badge variant={riskVariants[risk]} className="shrink-0 self-start text-[var(--lui-fg)]">
            {risk.charAt(0).toUpperCase() + risk.slice(1)} risk
          </Badge>
        ) : null}
      </div>

      <Collapsible.Root open={pending}>
        <Collapsible.Content className="lui-ai-disclosure">
          <div className="flex min-w-0 flex-col gap-3 px-1 pt-3.5 pb-1">
            {description ? <div className="text-sm leading-relaxed text-[var(--lui-fg-secondary)] [overflow-wrap:anywhere]">{description}</div> : null}
            {details?.length ? (
              <dl className="flex min-w-0 flex-col gap-1.5 rounded-[var(--lui-radius-md)] border border-[var(--lui-border)] bg-[var(--lui-surface-subtle)] px-3 py-2.5 text-[13px]">
                {details.map(({ label, value }) => (
                  <div key={label} className="grid min-w-0 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2 [overflow-wrap:anywhere]">
                    <dt className="text-[var(--lui-fg-secondary)]">{label}</dt>
                    <dd className="font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {code ? <CodeBlock filename="Command" code={code} maxCollapsedLines={6} /> : null}
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                variant="secondary"
                loading={loading === "reject"}
                disabled={Boolean(loading) || !onReject}
                onClick={onReject}
                icon={<X aria-hidden="true" />}
              >
                Reject
              </Button>
              <Button
                className="lui-ai-action"
                loading={loading === true || loading === "approve"}
                disabled={Boolean(loading) || !onApprove}
                onClick={onApprove}
                icon={<Check aria-hidden="true" />}
              >
                Approve
              </Button>
            </div>
          </div>
        </Collapsible.Content>
      </Collapsible.Root>
    </Card>
  )
}
