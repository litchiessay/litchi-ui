import * as React from "react"
import { Tabs as TabsPrimitive } from "radix-ui"

import { prefersReducedMotion } from "@/lib/motion"
import { cn } from "@/lib/utils"

type TabsVariant = "pill" | "underline"

const TabsVariantContext = React.createContext<TabsVariant>("pill")

export interface TabsProps
  extends React.ComponentProps<typeof TabsPrimitive.Root> {
  variant?: TabsVariant
}

function Tabs({
  className,
  variant = "pill",
  ref,
  ...props
}: TabsProps) {
  return (
    <TabsVariantContext.Provider value={variant}>
      <TabsPrimitive.Root
        ref={ref}
        data-slot="tabs"
        data-variant={variant}
        className={cn("flex flex-col gap-3", className)}
        {...props}
      />
    </TabsVariantContext.Provider>
  )
}

export interface TabsListProps
  extends React.ComponentProps<typeof TabsPrimitive.List> {
  variant?: TabsVariant
}

interface IndicatorState {
  left: number
  width: number
  visible: boolean
  animated: boolean
}

function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") {
    ref(value)
  } else if (ref && typeof ref === "object") {
    ;(ref as React.MutableRefObject<T | null>).current = value
  }
}

function TabsList({
  className,
  variant,
  children,
  ref,
  ...props
}: TabsListProps) {
  const inheritedVariant = React.useContext(TabsVariantContext)
  const resolvedVariant = variant ?? inheritedVariant

  const listRef = React.useRef<HTMLDivElement | null>(null)
  const hasMeasuredRef = React.useRef(false)
  const [indicator, setIndicator] = React.useState<IndicatorState>({
    left: 0,
    width: 0,
    visible: false,
    animated: false,
  })

  const measureActiveTab = React.useCallback((allowAnimation: boolean) => {
    const listEl = listRef.current
    if (!listEl) return

    const activeEl = listEl.querySelector<HTMLElement>(
      '[data-slot="tabs-trigger"][data-state="active"]'
    )
    if (!activeEl) {
      setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev))
      return
    }

    const left = activeEl.offsetLeft
    const width = activeEl.offsetWidth
    const shouldAnimate =
      allowAnimation && hasMeasuredRef.current && !prefersReducedMotion()

    hasMeasuredRef.current = true
    setIndicator((prev) => {
      if (
        prev.visible &&
        Math.abs(prev.left - left) < 0.5 &&
        Math.abs(prev.width - width) < 0.5 &&
        prev.animated === shouldAnimate
      ) {
        return prev
      }
      return {
        left,
        width,
        visible: true,
        animated: shouldAnimate,
      }
    })
  }, [])

  React.useLayoutEffect(() => {
    const listEl = listRef.current
    if (!listEl) return

    measureActiveTab(false)

    const mutationObserver = new MutationObserver(() => {
      measureActiveTab(true)
    })
    mutationObserver.observe(listEl, {
      attributes: true,
      attributeFilter: ["data-state"],
      subtree: true,
      childList: true,
    })

    let resizeObserver: ResizeObserver | undefined
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        measureActiveTab(false)
      })
      resizeObserver.observe(listEl)
    }

    const handleResize = () => measureActiveTab(false)
    window.addEventListener("resize", handleResize)

    return () => {
      mutationObserver.disconnect()
      resizeObserver?.disconnect()
      window.removeEventListener("resize", handleResize)
    }
  }, [measureActiveTab, resolvedVariant])

  const mergedRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      listRef.current = node
      assignRef(ref, node)
    },
    [ref]
  )

  return (
    <TabsVariantContext.Provider value={resolvedVariant}>
      <TabsPrimitive.List
        ref={mergedRef}
        data-slot="tabs-list"
        data-variant={resolvedVariant}
        className={cn(
          "relative inline-flex w-fit max-w-full items-center overflow-x-auto",
          resolvedVariant === "pill" &&
            "gap-0.5 rounded-[var(--lui-radius-pill)] border border-[var(--lui-border)] bg-[var(--lui-surface-muted)] p-1",
          resolvedVariant === "underline" &&
            "gap-1 border-b border-[var(--lui-border)] pb-0",
          className
        )}
        {...props}
      >
        {indicator.visible ? (
          <span
            aria-hidden="true"
            data-slot="tabs-indicator"
            style={{
              width: `${indicator.width}px`,
              transform: `translate3d(${indicator.left}px, 0, 0)`,
              transition: indicator.animated
                ? "transform 220ms var(--lui-ease-out), width 220ms var(--lui-ease-out)"
                : "none",
            }}
            className={cn(
              "pointer-events-none absolute left-0",
              resolvedVariant === "pill" &&
                "top-1 bottom-1 z-0 rounded-[var(--lui-radius-pill)] bg-[var(--lui-tab-pill-bg)] [box-shadow:var(--lui-shadow-tab-pill)]",
              resolvedVariant === "underline" &&
                "-bottom-[1px] z-10 h-[2px] rounded-full bg-[var(--lui-accent)]"
            )}
          />
        ) : null}
        {children}
      </TabsPrimitive.List>
    </TabsVariantContext.Provider>
  )
}

function TabsTrigger({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const variant = React.useContext(TabsVariantContext)

  return (
    <TabsPrimitive.Trigger
      ref={ref}
      data-slot="tabs-trigger"
      data-variant={variant}
      className={cn(
        "lui-focus-ring relative z-10 inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap font-medium tracking-[var(--lui-tracking-control)] select-none transition-colors duration-150",
        "text-[var(--lui-fg-muted)] hover:text-[var(--lui-fg-secondary)] data-[state=active]:text-[var(--lui-fg)]",
        "disabled:pointer-events-none disabled:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:size-3.5 [&_svg]:shrink-0",
        variant === "pill" &&
          "h-8 max-md:min-h-9 rounded-[var(--lui-radius-pill)] px-3.5 text-[length:var(--lui-text-control-sm)]",
        variant === "underline" &&
          "h-9.5 max-md:min-h-11 rounded-t-[var(--lui-radius-item)] px-3.5 lui-text-control",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      ref={ref}
      data-slot="tabs-content"
      className={cn("lui-focus-ring lui-text-body outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
