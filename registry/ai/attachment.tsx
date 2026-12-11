"use client"

import * as React from "react"
import { Check, CircleAlert, FileText, LoaderCircle, RotateCcw, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type AttachmentStatus = "idle" | "uploading" | "processing" | "done" | "error"

export interface AttachmentProps extends Omit<React.ComponentProps<"div">, "children"> {
  name: string
  /** Byte count or a preformatted size. */
  size?: number | string
  previewUrl?: string
  status?: AttachmentStatus
  error?: string
  onRemove?: () => void
  onRetry?: () => void
}

const statusPresentation = {
  uploading: { label: "Uploading…", icon: LoaderCircle, className: "lui-spinner text-[var(--lui-fg-secondary)]" },
  processing: { label: "Processing…", icon: LoaderCircle, className: "lui-spinner text-[var(--lui-fg-secondary)]" },
  done: { label: "Ready", icon: Check, className: "text-[var(--lui-success)]" },
  error: { label: "Upload failed", icon: CircleAlert, className: "text-[var(--lui-destructive)]" },
}

function formatSize(size: number | string | undefined) {
  if (typeof size !== "number") return size
  if (!Number.isFinite(size) || size < 0) return undefined
  if (size < 1024) return `${size} B`
  if (size < 1024 ** 2) return `${(size / 1024).toFixed(1)} KB`
  if (size < 1024 ** 3) return `${(size / (1024 ** 2)).toFixed(1)} MB`
  return `${(size / (1024 ** 3)).toFixed(1)} GB`
}

export function Attachment({
  name,
  size,
  previewUrl,
  status = "idle",
  error,
  onRemove,
  onRetry,
  className,
  ...props
}: AttachmentProps) {
  const [failedPreview, setFailedPreview] = React.useState<string>()
  const sizeLabel = formatSize(size)
  const presentation = status === "idle" ? null : statusPresentation[status]

  return (
    <div
      data-slot="attachment"
      data-status={status}
      className={cn(
        "relative inline-flex min-w-0 max-w-full items-center gap-2 rounded-[var(--lui-radius-md)] border border-[var(--lui-border-strong)] bg-[var(--lui-surface-subtle)] p-1.5 text-[var(--lui-fg)]",
        status === "error" && "border-[var(--lui-destructive-border)] bg-[var(--lui-destructive-soft)]",
        className
      )}
      {...props}
    >
      {status === "uploading" ? <span aria-hidden="true" className="lui-attachment-shimmer pointer-events-none absolute inset-0 rounded-[inherit]" /> : null}
      <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-[var(--lui-radius-item)] border border-[var(--lui-border)] bg-[var(--lui-surface-muted)] text-[var(--lui-fg-secondary)]">
        {previewUrl && previewUrl !== failedPreview ? (
          <img src={previewUrl} alt="" className="size-full object-cover" onError={() => setFailedPreview(previewUrl)} />
        ) : <FileText aria-hidden="true" className="size-4" />}
      </span>
      <div className="relative flex min-w-0 flex-1 flex-col gap-0.5 px-0.5">
        <span title={name} className="truncate text-[13px] leading-tight font-medium">{name}</span>
        <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-[12px] leading-tight text-[var(--lui-fg-secondary)]">
          {sizeLabel ? <span>{sizeLabel}</span> : null}
          {presentation ? (
            <span role="status" className="inline-flex min-w-0 items-center gap-1">
              <presentation.icon aria-hidden="true" className={cn("size-3 shrink-0", presentation.className)} />
              <span className="[overflow-wrap:anywhere]">{status === "error" && error ? error : presentation.label}</span>
            </span>
          ) : null}
        </div>
      </div>
      {status === "error" && onRetry ? (
        <Button
          variant="ghost"
          size="icon"
          className="size-8 max-md:size-10"
          aria-label={`Retry ${name}`}
          title="Retry upload"
          icon={<RotateCcw aria-hidden="true" />}
          onClick={onRetry}
        />
      ) : null}
      {onRemove ? (
        <Button
          variant="ghost"
          size="icon"
          className="size-8 max-md:size-10"
          aria-label={`Remove ${name}`}
          title="Remove attachment"
          icon={<X aria-hidden="true" />}
          onClick={onRemove}
        />
      ) : null}
    </div>
  )
}

export function AttachmentGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="attachment-group" className={cn("flex min-w-0 flex-wrap items-start gap-2", className)} {...props} />
}
