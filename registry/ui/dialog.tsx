import * as React from "react"
import { X } from "lucide-react"
import { Dialog as DialogPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

function Dialog({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      ref={ref}
      data-slot="dialog-overlay"
      className={cn(
        "lui-overlay fixed inset-0 z-50 bg-[var(--lui-backdrop)] backdrop-blur-[4px]",
        className
      )}
      {...props}
    />
  )
}

export interface DialogContentProps
  extends React.ComponentProps<typeof DialogPrimitive.Content> {
  showCloseButton?: boolean
}

function DialogContent(props: DialogContentProps) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPositioner {...props} />
    </DialogPortal>
  )
}

// Forward the portal's ref to Content so Radix can track its exit animation.
function DialogPositioner({
  className,
  children,
  showCloseButton = true,
  ref,
  ...props
}: DialogContentProps) {
  // Center the fractional line boxes on the wrapper. Content owns the motion transform.
  return (
    <div className="pointer-events-none fixed inset-x-0 top-1/2 z-50 flex justify-center p-4 [transform:translateY(-50%)]">
      <DialogPrimitive.Content
        ref={ref}
        data-slot="dialog-content"
        className={cn(
          "lui-dialog-content lui-text-body pointer-events-auto relative flex w-full max-w-[440px] flex-col gap-4 overflow-y-auto",
          "rounded-[var(--lui-radius-dialog)] bg-[var(--lui-surface-elevated)] p-6 sm:p-7 text-[var(--lui-fg)] [box-shadow:var(--lui-shadow-dialog)] outline-none",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton ? (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            aria-label="Close dialog"
            className={cn(
              "lui-focus-ring absolute top-4 right-4 sm:top-5 sm:right-5 inline-flex size-8 max-md:size-9 cursor-pointer items-center justify-center rounded-[var(--lui-radius-pill)]",
              "text-[var(--lui-fg-muted)] transition-colors duration-150",
              "hover:bg-[var(--lui-surface-hover)] hover:text-[var(--lui-fg)]"
            )}
          >
            <X className="size-4" />
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Content>
    </div>
  )
}

function DialogHeader({
  className,
  ref,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      ref={ref}
      data-slot="dialog-header"
      className={cn("flex flex-col gap-1.5 pr-7 text-left", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  ref,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      ref={ref}
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function DialogTitle({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      ref={ref}
      data-slot="dialog-title"
      className={cn(
        "lui-text-section text-[var(--lui-fg)]",
        className
      )}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      ref={ref}
      data-slot="dialog-description"
      className={cn(
        "lui-text-meta text-[var(--lui-fg-muted)]",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
