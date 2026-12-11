import * as React from "react"
import { X } from "lucide-react"
import { Dialog as SheetPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

function Sheet({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Portal>) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      ref={ref}
      data-slot="sheet-overlay"
      className={cn(
        "lui-overlay fixed inset-0 z-50 bg-[var(--lui-backdrop)] backdrop-blur-[4px]",
        className
      )}
      {...props}
    />
  )
}

export type SheetSide = "top" | "right" | "bottom" | "left"

export interface SheetContentProps
  extends React.ComponentProps<typeof SheetPrimitive.Content> {
  side?: SheetSide
  showCloseButton?: boolean
}

const sideClassMap: Record<SheetSide, string> = {
  right:
    "lui-sheet-right inset-y-0 right-0 h-full w-[min(92vw,420px)] border-l rounded-l-[var(--lui-radius-dialog)]",
  left:
    "lui-sheet-left inset-y-0 left-0 h-full w-[min(92vw,420px)] border-r rounded-r-[var(--lui-radius-dialog)]",
  bottom:
    "lui-sheet-bottom inset-x-0 bottom-0 w-full border-t rounded-t-[var(--lui-radius-dialog)]",
  top: "lui-sheet-top inset-x-0 top-0 w-full border-b rounded-b-[var(--lui-radius-dialog)]",
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  ref,
  ...props
}: SheetContentProps) {
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Content
        ref={ref}
        data-slot="sheet-content"
        data-side={side}
        className={cn(
          "fixed z-50 flex flex-col gap-4 overflow-y-auto border-[var(--lui-border-strong)] bg-[var(--lui-surface-elevated)] p-6 text-[var(--lui-fg)] [box-shadow:var(--lui-shadow-dialog)] outline-none",
          sideClassMap[side],
          className
        )}
        {...props}
      >
        {side === "bottom" ? (
          <div
            aria-hidden="true"
            className="mx-auto -mt-2 mb-1.5 h-1.5 w-11 shrink-0 rounded-[var(--lui-radius-pill)] bg-[var(--lui-border-strong)]"
          />
        ) : null}
        {children}
        {showCloseButton ? (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            aria-label="Close sheet"
            className={cn(
              "lui-focus-ring absolute top-4 right-4 sm:top-5 sm:right-5 inline-flex size-8 max-md:size-9 cursor-pointer items-center justify-center rounded-[var(--lui-radius-pill)]",
              "text-[var(--lui-fg-muted)] transition-colors duration-150",
              "hover:bg-[var(--lui-surface-hover)] hover:text-[var(--lui-fg)]"
            )}
          >
            <X className="size-4" />
          </SheetPrimitive.Close>
        ) : null}
      </SheetPrimitive.Content>
    </SheetPortal>
  )
}

function SheetHeader({
  className,
  ref,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      ref={ref}
      data-slot="sheet-header"
      className={cn("flex flex-col gap-1.5 pr-7 text-left", className)}
      {...props}
    />
  )
}

function SheetFooter({
  className,
  ref,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      ref={ref}
      data-slot="sheet-footer"
      className={cn(
        "mt-auto flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function SheetTitle({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      ref={ref}
      data-slot="sheet-title"
      className={cn(
        "text-[16px] leading-snug font-semibold tracking-[-0.015em] text-[var(--lui-fg)]",
        className
      )}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      ref={ref}
      data-slot="sheet-description"
      className={cn(
        "text-[13.5px] leading-relaxed text-[var(--lui-fg-muted)]",
        className
      )}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetPortal,
  SheetOverlay,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
