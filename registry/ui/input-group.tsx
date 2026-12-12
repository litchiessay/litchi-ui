import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { useImeComposition } from "@/lib/use-ime-composition"
import { cn } from "@/lib/utils"

const inputGroupSizes = {
  sm: "[--lui-input-group-height:--spacing(8)]",
  md: "[--lui-input-group-height:--spacing(9.5)]",
  lg: "[--lui-input-group-height:--spacing(11)]",
}

export interface InputGroupProps extends React.ComponentProps<"div"> {
  size?: keyof typeof inputGroupSizes
}

function InputGroup({
  className,
  size = "md",
  ref,
  ...props
}: InputGroupProps) {
  return (
    <div
      ref={ref}
      role="group"
      data-slot="input-group"
      data-size={size}
      className={cn(
        "lui-field-surface lui-input-responsive relative box-border flex h-(--lui-input-group-height) min-h-(--lui-input-group-height) w-full min-w-0 items-center rounded-[var(--lui-radius-pill)]",
        "has-[>[data-align^=block-]]:h-auto has-[>[data-align^=block-]]:flex-col has-[>[data-align^=block-]]:items-stretch has-[>[data-align^=block-]]:rounded-[var(--lui-radius-field)]",
        "has-[textarea]:h-auto has-[textarea]:items-stretch has-[textarea]:rounded-[var(--lui-radius-field)]",
        "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-55",
        inputGroupSizes[size],
        className
      )}
      {...props}
    />
  )
}

const inputGroupAddonVariants = cva(
  "flex shrink-0 items-center gap-1.5 lui-text-meta text-[var(--lui-fg-muted)] select-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      align: {
        "inline-start": "order-first h-full pl-4 pr-1.5",
        "inline-end": "order-last h-full pl-1.5 pr-2.5",
        "block-start":
          "order-first w-full justify-between border-b border-[var(--lui-border)] px-4 py-2.5",
        "block-end":
          "order-last w-full justify-between border-t border-[var(--lui-border)] px-3.5 py-2.5",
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
        "lui-input-responsive box-border h-[var(--lui-input-group-height,2.375rem)] max-h-full w-full min-w-0 flex-auto bg-transparent px-3.5 first:pl-4 last:pr-4 text-[var(--lui-fg)] outline-none",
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
        "lui-input-responsive min-h-20 w-full flex-1 resize-none bg-transparent px-4 py-3 text-[var(--lui-fg)] outline-none",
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
        "inline-flex items-center gap-1 lui-text-meta text-[var(--lui-fg-muted)]",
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
        "inline-flex h-5.5 min-w-5.5 items-center justify-center rounded-[var(--lui-radius-pill)] border border-[var(--lui-border-strong)] bg-[var(--lui-surface-muted)] px-2 font-mono lui-text-caption text-[var(--lui-fg-muted)]",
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
        "lui-focus-ring inline-flex h-7 max-h-full max-md:h-8 cursor-pointer items-center justify-center gap-1 rounded-[var(--lui-radius-pill)] px-3 text-[length:var(--lui-text-control-sm)] font-medium text-[var(--lui-fg-secondary)] transition-colors duration-150",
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
