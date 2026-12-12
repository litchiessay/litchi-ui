import { cn } from "@/lib/utils"

export type RunStatus = "idle" | "running" | "attention" | "done"

const signals = {
  idle: "bg-[var(--lui-fg-subtle)]",
  running: "bg-[var(--lui-accent-signal)]",
  attention: "bg-[var(--lui-warning-signal)]",
  done: "bg-[var(--lui-success-dot)]",
}

export function RunStatusDot({ status }: { status: RunStatus }) {
  return (
    <span className="inline-flex size-4 shrink-0 items-center justify-center">
      <span className={cn("size-2 rounded-full", signals[status])} />
      <span className="sr-only">{status}</span>
    </span>
  )
}
