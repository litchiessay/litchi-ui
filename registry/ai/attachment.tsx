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
  uploading: { label: "Uploading…", icon: LoaderCircle, className: "lui-spinner text-[var(--lui-accent-signal)]" },
  processing: { label: "Processing…", icon: LoaderCircle, className: "lui-spinner text-[var(--lui-accent-signal)]" },
  done: { label: "Ready", icon: Check, className: "text-[var(--lui-accent-signal)]" },
  error: { label: "Upload failed", icon: CircleAlert, className: "text-[var(--lui-danger-signal)]" },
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
  const statusLabel = status === "error" && error ? error : presentation?.label

  return (
    <div
      data-slot="attachment"
      data-status={status}
      className={cn(
        "relative inline-flex min-h-[54px] min-w-0 max-w-full items-center gap-2.5 rounded-[var(--lui-radius-md)] bg-[var(--lui-surface)] px-3 py-1 tracking-[-0.01em] text-[var(--lui-fg)] [box-shadow:var(--lui-shadow-paper)]",
        (onRemove || (status === "error" && onRetry)) && "pr-1",
        className
      )}
      {...props}
    >
      {status === "uploading" ? <span aria-hidden="true" className="lui-attachment-shimmer pointer-events-none absolute inset-0 rounded-[inherit]" /> : null}
      {previewUrl && previewUrl !== failedPreview ? (
        <img src={previewUrl} alt="" className="relative size-9 shrink-0 rounded-[var(--lui-radius-sm)] object-cover" onError={() => setFailedPreview(previewUrl)} />
      ) : <FileText aria-hidden="true" strokeWidth={1.6} className="relative size-[18px] shrink-0 text-[var(--lui-fg-muted)]" />}
      <div className="relative flex min-w-0 flex-1 flex-col gap-0.5">
        <span title={name} className="truncate text-[13.5px] leading-tight font-medium">{name}</span>
        <div className="flex min-w-0 items-center gap-x-1.5 overflow-hidden text-[12px] leading-tight text-[var(--lui-fg-muted)]">
          {sizeLabel ? <span className="truncate" title={sizeLabel}>{sizeLabel}</span> : null}
          {presentation ? (
            <span role="status" className="inline-flex min-w-0 items-center gap-1">
              <presentation.icon aria-hidden="true" strokeWidth={1.7} className={cn("size-3 shrink-0", presentation.className)} />
              <span className={cn("truncate", status === "error" && "text-[var(--lui-danger-signal)]")} title={statusLabel}>{statusLabel}</span>
            </span>
          ) : null}
        </div>
      </div>
      {onRemove || (status === "error" && onRetry) ? (
        <div className="flex shrink-0 items-center">
          {status === "error" && onRetry ? (
            <Button variant="ghost" size="icon" className="size-7 max-md:size-11" aria-label={`Retry ${name}`} title="Retry upload" icon={<RotateCcw aria-hidden="true" strokeWidth={1.6} className="text-[var(--lui-danger-signal)]" />} onClick={onRetry} />
          ) : null}
          {onRemove ? (
            <Button variant="ghost" size="icon" className="size-7 max-md:size-11" aria-label={`Remove ${name}`} title="Remove attachment" icon={<X aria-hidden="true" strokeWidth={1.6} />} onClick={onRemove} />
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export function AttachmentGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="attachment-group" className={cn("flex min-w-0 flex-wrap items-stretch gap-2", className)} {...props} />
}
