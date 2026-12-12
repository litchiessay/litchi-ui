"use client"

import * as React from "react"
import { ChevronDown, X } from "lucide-react"
import { Popover } from "radix-ui"

import { Button, type ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface PickerProps extends Pick<ButtonProps, "id" | "ref" | "className" | "disabled" | "aria-label" | "aria-labelledby" | "aria-describedby" | "aria-invalid"> {
  size?: "sm" | "md" | "lg"
  placeholder?: string
  clearable?: boolean
  clearLabel?: string
}

interface PickerPopoverProps extends PickerProps {
  name: "combobox" | "date-picker" | "date-range-picker"
  placeholder: string
  label?: React.ReactNode
  icon?: React.ReactNode
  onClear?: () => void
  children: (close: () => void) => React.ReactNode
}

// The clear control is a sibling of the trigger, with its own focus target.
export function PickerPopover({
  name,
  size = "md",
  label,
  placeholder,
  icon,
  clearable = false,
  clearLabel = "Clear selection",
  onClear,
  disabled,
  className,
  children,
  ...props
}: PickerPopoverProps) {
  const [open, setOpen] = React.useState(false)
  const canClear = clearable && label != null && !disabled && onClear

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <span className={cn("relative inline-flex min-w-0 max-w-full align-middle", className)}>
        <Popover.Trigger asChild>
          <Button
            {...props}
            data-slot={`${name}-trigger`}
            disabled={disabled}
            variant="secondary"
            size={size}
            fullWidth
            morph={false}
            icon={icon}
            iconRight={<ChevronDown aria-hidden="true" className="opacity-60" />}
            className="[&>span]:w-full [&_.lui-btn-label]:min-w-0 [&_.lui-btn-label]:flex-1"
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault()
                setOpen(true)
              }
            }}
          >
            <span className={cn("truncate", label == null && "text-[var(--lui-fg-muted)]")}>{label ?? placeholder}</span>
            {canClear && <span aria-hidden="true" className="size-4 shrink-0" />}
          </Button>
        </Popover.Trigger>
        {canClear && (
          <button
            type="button"
            data-slot="picker-clear"
            aria-label={clearLabel}
            className={cn(
              "lui-focus-ring absolute inset-y-0 my-auto grid size-6 cursor-pointer place-items-center rounded-full text-[var(--lui-fg-muted)] hover:bg-[var(--lui-surface-active)] hover:text-[var(--lui-fg)]",
              { sm: "right-8", md: "right-9.5", lg: "right-11.5" }[size]
            )}
            onClick={(event) => {
              const trigger = event.currentTarget.previousElementSibling
              setOpen(false)
              onClear()
              if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true })
            }}
          >
            <X aria-hidden="true" className="size-3.5" />
          </button>
        )}
      </span>
      <Popover.Portal>
        <Popover.Content
          data-slot={`${name}-content`}
          aria-label={props["aria-label"] ?? placeholder}
          align="start"
          sideOffset={8}
          collisionPadding={8}
          onEscapeKeyDown={(event) => {
            if (event.isComposing || event.keyCode === 229) event.preventDefault()
          }}
          onOpenAutoFocus={(event) => {
            const target = event.currentTarget as HTMLElement
            const initial = target.querySelector<HTMLElement>("[data-picker-focus]")
            if (initial) {
              event.preventDefault()
              initial.focus({ preventScroll: true })
            }
          }}
          className={cn(
            "lui-popover-content z-50 max-h-[var(--radix-popover-content-available-height)] max-w-[calc(100vw-16px)] overflow-y-auto overscroll-contain bg-[var(--lui-surface-elevated)] text-[var(--lui-fg)] [box-shadow:var(--lui-shadow-popover)] outline-none",
            name === "combobox"
              ? "flex w-[max(18rem,var(--radix-popover-trigger-width))] flex-col gap-2 rounded-[var(--lui-radius-menu)] p-2"
              : "rounded-[var(--lui-radius-card)] p-4"
          )}
        >
          {children(() => setOpen(false))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
