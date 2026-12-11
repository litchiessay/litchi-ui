import * as React from "react"
import { Tooltip as TooltipPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

function TooltipProvider({
  delayDuration = 180,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delayDuration={delayDuration}
      {...props}
    />
  )
}

function Tooltip({
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger({
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipContent({
  className,
  collisionPadding = 8,
  sideOffset = 6,
  children,
  ref,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        ref={ref}
        data-slot="tooltip-content"
        collisionPadding={collisionPadding}
        sideOffset={sideOffset}
        className={cn(
          "lui-popover-content z-50 w-fit max-w-64 rounded-[var(--lui-radius-pill)] border border-[var(--lui-tooltip-border)] bg-[var(--lui-tooltip-bg)] px-3 py-1.5 text-[12px] leading-snug font-medium text-[var(--lui-tooltip-fg)] [box-shadow:0_4px_14px_rgba(0,0,0,0.18)]",
          className
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow
          width={9}
          height={4.5}
          className="fill-[var(--lui-tooltip-bg)]"
        />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
