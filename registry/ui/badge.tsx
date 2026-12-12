import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  [
    "box-border inline-flex h-5.5 w-fit shrink-0 items-center justify-center gap-1.5 rounded-[var(--lui-radius-pill)]",
    "border px-2.5 text-[12px] leading-none font-medium tracking-[-0.005em] whitespace-nowrap",
    "transition-[background-color,border-color,color] duration-150",
    "[&>svg]:pointer-events-none [&>svg]:size-3 [&>svg]:shrink-0",
  ].join(" "),
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[var(--lui-primary)] text-[var(--lui-primary-fg)] [box-shadow:0_1px_2px_rgba(0,0,0,0.12)]",
        secondary:
          "border-[var(--lui-border)] bg-[var(--lui-surface-muted)] text-[var(--lui-fg-secondary)]",
        outline:
          "border-[var(--lui-border)] bg-[var(--lui-surface)] text-[var(--lui-fg)] [box-shadow:var(--lui-shadow-xs)]",
        success:
          "border-[var(--lui-success-border)] bg-[var(--lui-success-soft)] text-[var(--lui-success)]",
        warning:
          "border-[var(--lui-warning-border)] bg-[var(--lui-warning-soft)] text-[var(--lui-warning)]",
        destructive:
          "border-[var(--lui-destructive-border)] bg-[var(--lui-destructive-soft)] text-[var(--lui-destructive)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const dotColorMap: Record<NonNullable<VariantProps<typeof badgeVariants>["variant"]>, string> = {
  default: "bg-[var(--lui-primary-fg)] text-[var(--lui-primary-fg)]",
  secondary: "bg-[var(--lui-fg-muted)] text-[var(--lui-fg-muted)]",
  outline: "bg-[var(--lui-accent)] text-[var(--lui-accent)]",
  success: "bg-[var(--lui-success-dot)] text-[var(--lui-success-dot)]",
  warning: "bg-[var(--lui-warning-dot)] text-[var(--lui-warning-dot)]",
  destructive: "bg-[var(--lui-destructive)] text-[var(--lui-destructive)]",
}

export interface BadgeProps
  extends React.ComponentProps<"span">,
    VariantProps<typeof badgeVariants> {
  asChild?: boolean
  /** Render a compact status indicator dot before children. */
  dot?: boolean
  /** Animate the status dot with a subtle breathing pulse halo. */
  pulse?: boolean
}

function Badge({
  className,
  variant = "default",
  asChild = false,
  dot = false,
  pulse = false,
  children,
  ref,
  ...props
}: BadgeProps) {
  const resolvedVariant = variant ?? "default"

  if (asChild) {
    return (
      <Slot.Root
        data-slot="badge"
        data-variant={resolvedVariant}
        className={cn(badgeVariants({ variant: resolvedVariant }), className)}
        {...(props as React.ComponentProps<typeof Slot.Root>)}
      >
        {children}
      </Slot.Root>
    )
  }

  return (
    <span
      ref={ref}
      data-slot="badge"
      data-variant={resolvedVariant}
      className={cn(badgeVariants({ variant: resolvedVariant }), className)}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className={cn(
            "relative inline-block size-1.5 shrink-0 rounded-full",
            dotColorMap[resolvedVariant],
            pulse && "lui-pulse-dot"
          )}
        />
      ) : null}
      {children}
    </span>
  )
}

export { Badge, badgeVariants }
