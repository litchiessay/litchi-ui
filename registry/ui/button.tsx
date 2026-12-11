import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { useWidthMorph } from "@/lib/motion"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  [
    "relative box-border inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[var(--lui-radius-pill)]",
    "overflow-hidden whitespace-nowrap leading-none font-medium tracking-[-0.01em] select-none",
    "transition-[background,background-color,border-color,color,box-shadow,transform,opacity] duration-150",
    "lui-btn lui-focus-ring motion-reduce:transition-none",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ].join(" "),
  {
    variants: {
      variant: {
        primary: "lui-btn-primary",
        secondary: "lui-btn-secondary",
        clean: "lui-btn-clean",
        ghost: "lui-btn-ghost",
        destructive: "lui-btn-destructive",
        glass: "lui-btn-glass",
      },
      size: {
        sm: "h-8 px-3.5 text-[13px] [&_svg]:size-3.5",
        md: "h-9.5 px-4.5 text-sm [&_svg]:size-4",
        lg: "h-11 px-6 text-[15px] [&_svg]:size-4.5",
        icon: "size-9.5 p-0 [&_svg]:size-4",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
)

const iconButtonSizes = { sm: "size-8", md: "size-9.5", lg: "size-11" }

function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") {
    ref(value)
  } else if (ref && typeof ref === "object") {
    ;(ref as React.MutableRefObject<T | null>).current = value
  }
}

function getContentSignature(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node)
  }
  if (Array.isArray(node)) {
    return node.map(getContentSignature).join("|")
  }
  if (React.isValidElement(node)) {
    const props = node.props as { children?: React.ReactNode } | undefined
    return `${node.key ?? ""}:${getContentSignature(props?.children)}`
  }
  return ""
}

function usePartRevision(node: React.ReactNode, morphKey?: string | number) {
  const signature = getContentSignature(node)
  const type = React.isValidElement(node) ? node.type : null
  const [previous, setPrevious] = React.useState({ signature, type, morphKey, revision: 0 })

  if (signature !== previous.signature || type !== previous.type || morphKey !== previous.morphKey) {
    setPrevious({ signature, type, morphKey, revision: previous.revision + 1 })
  }

  return previous.revision
}

function ButtonSpinner({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className={cn("lui-spinner size-3.5 shrink-0", className)}
    >
      <circle
        cx="8"
        cy="8"
        r="6"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="1.75"
      />
      <path
        d="M14 8a6 6 0 0 0-6-6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  )
}

export interface ButtonProps
  extends React.ComponentProps<"button">,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  fullWidth?: boolean
  loading?: boolean
  loadingText?: React.ReactNode
  icon?: React.ReactNode
  iconRight?: React.ReactNode
  /**
   * Animate width changes and animate the label and icons independently.
   * Defaults to true.
   */
  morph?: boolean
  /** Optional explicit key to drive width morphing for custom JSX children. */
  morphKey?: string | number
}

function Button({
  className,
  variant = "primary",
  size: requestedSize,
  asChild = false,
  fullWidth = false,
  loading = false,
  loadingText,
  icon,
  iconRight,
  morph = true,
  morphKey,
  disabled,
  children,
  onClick,
  ref,
  type = "button",
  ...props
}: ButtonProps) {
  const internalRef = React.useRef<HTMLButtonElement | null>(null)
  const isDisabled = Boolean(disabled || loading)
  const size = requestedSize ?? "md"

  const displayChildren = loading && loadingText !== undefined ? loadingText : children
  const hasLabel = displayChildren != null && displayChildren !== "" && typeof displayChildren !== "boolean"
  const iconOnly = !asChild && !hasLabel && (loading || Boolean(icon) !== Boolean(iconRight))
  const classes = cn(
    buttonVariants({ variant, size }),
    iconOnly && size !== "icon" && [iconButtonSizes[size], "px-0"],
    fullWidth && "w-full",
    className
  )
  const leadingIcon = loading ? <ButtonSpinner /> : icon
  const trailingIcon = loading ? null : iconRight
  const labelRevision = usePartRevision(displayChildren, morphKey)
  const iconRevision = usePartRevision(leadingIcon)
  const trailingRevision = usePartRevision(trailingIcon)
  const shimmerText = loading && typeof displayChildren === "string" ? displayChildren : undefined

  useWidthMorph(internalRef, `${labelRevision}:${iconRevision}:${trailingRevision}`, {
    enabled: morph && !asChild && !fullWidth && !iconOnly && size !== "icon",
  })

  const mergedRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      internalRef.current = node
      assignRef(ref, node)
    },
    [ref]
  )

  if (asChild) {
    return (
      <Slot.Root
        data-slot="button"
        data-variant={variant}
        data-size={size}
        data-loading={loading ? "" : undefined}
        aria-busy={loading || undefined}
        aria-disabled={isDisabled || undefined}
        className={classes}
        {...(props as React.ComponentProps<typeof Slot.Root>)}
      >
        {children}
      </Slot.Root>
    )
  }

  const handleClick: React.MouseEventHandler<HTMLButtonElement> = (event) => {
    if (isDisabled) {
      event.preventDefault()
      return
    }
    onClick?.(event)
  }

  return (
    <button
      ref={mergedRef}
      type={type}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-loading={loading ? "" : undefined}
      aria-busy={loading || undefined}
      disabled={isDisabled}
      onClick={handleClick}
      className={classes}
      {...props}
    >
      <span className="inline-flex items-center justify-center gap-2 whitespace-nowrap">
        {leadingIcon ? (
          <span
            key={`icon:${morph ? iconRevision : 0}`}
            className={cn("inline-flex shrink-0 items-center", morph && iconRevision > 0 && "lui-btn-icon-enter")}
          >
            {leadingIcon}
          </span>
        ) : null}
        {hasLabel ? (
          <span
            key={`label:${morph ? labelRevision : 0}`}
            className={cn("lui-btn-label inline-flex items-center gap-1.5", morph && labelRevision > 0 && "lui-btn-label-enter")}
            data-text={shimmerText}
          >
            {displayChildren}
          </span>
        ) : null}
        {trailingIcon ? (
          <span
            key={`icon-right:${morph ? trailingRevision : 0}`}
            className={cn("inline-flex shrink-0 items-center", morph && trailingRevision > 0 && "lui-btn-icon-enter")}
          >
            {trailingIcon}
          </span>
        ) : null}
      </span>
    </button>
  )
}

export { Button, buttonVariants }
