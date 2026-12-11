import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { useImeComposition } from "@/lib/use-ime-composition"
import { cn } from "@/lib/utils"

function InputGroup({
  className,
  ref,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      ref={ref}
      role="group"
      data-slot="input-group"
      className={cn(
        "lui-field-surface relative flex min-h-9.5 max-md:min-h-11 w-full items-center rounded-[var(--lui-radius-md)]",
        "has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-end]]:flex-col",
        "has-[>[data-align=block-start]]:items-stretch has-[>[data-align=block-end]]:items-stretch",
        "has-[textarea]:items-stretch",
        "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-55",
        className
      )}
      {...props}
    />
  )
}

const inputGroupAddonVariants = cva(
  "flex shrink-0 items-center gap-1.5 text-[13px] font-medium text-[var(--lui-fg-muted)] select-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      align: {
        "inline-start": "order-first pl-3 pr-1",
        "inline-end": "order-last pl-1 pr-2",
        "block-start":
          "order-first w-full justify-between border-b border-[var(--lui-border)] px-3 py-2",
        "block-end":
          "order-last w-full justify-between border-t border-[var(--lui-border)] px-3 py-2",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  }
)

export interface InputGroupAddonProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof inputGroupAddonVariants> {}

function InputGroupAddon({
  className,
  align = "inline-start",
  ref,
  ...props
}: InputGroupAddonProps) {
  return (
    <div
      ref={ref}
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      {...props}
    />
  )
}

export interface InputGroupInputProps extends React.ComponentProps<"input"> {
  onEnterPress?: (event: React.KeyboardEvent<HTMLInputElement>) => void
}

function InputGroupInput({
  className,
  type = "text",
  onCompositionStart,
  onCompositionEnd,
  onKeyDown,
  onEnterPress,
  ref,
  ...props
}: InputGroupInputProps) {
  const { handleCompositionStart, handleCompositionEnd, handleKeyDown } =
    useImeComposition<HTMLInputElement>({
      onCompositionStart,
      onCompositionEnd,
      onKeyDown,
      onEnterPress,
    })

  return (
    <input
      ref={ref}
      type={type}
      data-slot="input-group-input"
      onCompositionStart={handleCompositionStart}
      onCompositionEnd={handleCompositionEnd}
      onKeyDown={handleKeyDown}
      className={cn(
        "lui-input-responsive h-9.5 max-md:min-h-11 w-full min-w-0 flex-1 bg-transparent px-3 py-1.5 text-sm text-[var(--lui-fg)] outline-none",
        "placeholder:text-[var(--lui-fg-subtle)] disabled:cursor-not-allowed",
        className
      )}
      {...props}
    />
  )
}

export interface InputGroupTextareaProps
  extends React.ComponentProps<"textarea"> {
  onEnterPress?: (event: React.KeyboardEvent<HTMLTextAreaElement>) => void
  allowShiftNewline?: boolean
}

function InputGroupTextarea({
  className,
  onCompositionStart,
  onCompositionEnd,
  onKeyDown,
  onEnterPress,
  allowShiftNewline = true,
  ref,
  ...props
}: InputGroupTextareaProps) {
  const { handleCompositionStart, handleCompositionEnd, handleKeyDown } =
    useImeComposition<HTMLTextAreaElement>({
      onCompositionStart,
      onCompositionEnd,
      onKeyDown,
      onEnterPress,
      allowShiftNewline,
    })

  return (
    <textarea
      ref={ref}
      data-slot="input-group-textarea"
      onCompositionStart={handleCompositionStart}
      onCompositionEnd={handleCompositionEnd}
      onKeyDown={handleKeyDown}
      className={cn(
        "lui-input-responsive min-h-20 w-full flex-1 resize-none bg-transparent px-3 py-2.5 text-sm leading-relaxed text-[var(--lui-fg)] outline-none",
        "placeholder:text-[var(--lui-fg-subtle)] disabled:cursor-not-allowed",
        className
      )}
      {...props}
    />
  )
}

function InputGroupText({
  className,
  ref,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      ref={ref}
      data-slot="input-group-text"
      className={cn(
        "inline-flex items-center gap-1 text-[13px] text-[var(--lui-fg-muted)]",
        className
      )}
      {...props}
    />
  )
}

function InputGroupKbd({
  className,
  ref,
  ...props
}: React.ComponentProps<"kbd">) {
  return (
    <kbd
      ref={ref}
      data-slot="input-group-kbd"
      className={cn(
        "inline-flex h-5.5 min-w-5.5 items-center justify-center rounded-[5px] border border-[var(--lui-border-strong)] bg-[var(--lui-surface-muted)] px-1.5 font-mono text-[11px] font-medium text-[var(--lui-fg-muted)]",
        className
      )}
      {...props}
    />
  )
}

function InputGroupButton({
  className,
  type = "button",
  ref,
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      ref={ref}
      type={type}
      data-slot="input-group-button"
      className={cn(
        "lui-focus-ring inline-flex h-7 max-md:h-8 cursor-pointer items-center justify-center gap-1 rounded-[var(--lui-radius-sm)] px-2.5 text-[12.5px] font-medium text-[var(--lui-fg-secondary)] transition-colors duration-150",
        "hover:bg-[var(--lui-surface-hover)] hover:text-[var(--lui-fg)]",
        "disabled:pointer-events-none disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupTextarea,
  InputGroupText,
  InputGroupKbd,
  InputGroupButton,
}
