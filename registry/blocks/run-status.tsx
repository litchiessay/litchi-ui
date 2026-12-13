import { cn } from "@/lib/utils"

export type RunStatus = "idle" | "running" | "attention" | "done"

const signals = {
  idle: "bg-[var(--lui-fg-subtle)]",
  running: "bg-[var(--lui-accent-signal)]",
  attention: "bg-[var(--lui-warning-signal)]",
  done: "bg-[var(--lui-success-dot)]",
}

export function RunStatusDot({ status, compact = false }: { status: RunStatus; compact?: boolean }) {
  return (
    <span className={compact ? "absolute top-1 right-1" : "inline-flex size-4 shrink-0 items-center justify-center"}>
      <span className={cn(
        "block rounded-full",
        compact ? "size-[6px] [box-shadow:0_0_0_2px_var(--lui-bg)]" : "size-2",
        signals[status]
      )} />
      <span className="sr-only">{status}</span>
    </span>
  )
}
