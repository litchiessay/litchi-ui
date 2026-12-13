"use client"

import * as React from "react"
import { FileText, Menu, PanelLeft, PanelRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Heading, Text } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import { RunStatusDot, type RunStatus } from "./run-status"

export interface AppShellNavItem {
  id: string
  label: string
  icon?: React.ReactNode
  badge?: React.ReactNode
  status?: RunStatus
  meta?: string
  active?: boolean
  onSelect?: () => void
}

export type AppShellNavGroup = AppShellNavItem | {
  id: string
  label?: string
  items: readonly AppShellNavItem[]
}

export interface AppShellFlatProps {
  brand?: React.ReactNode
  brandIcon?: React.ReactNode
  sidebarHeader?: React.ReactNode
  sidebarRailHeader?: React.ReactNode
  sidebarFooter?: React.ReactNode
  sidebarRailFooter?: React.ReactNode
  navGroups?: readonly AppShellNavGroup[]
  headerLeft?: React.ReactNode
  headerRight?: React.ReactNode
  inspector?: React.ReactNode
  inspectorTitle?: string
  inspectorOpen?: boolean
  defaultInspectorOpen?: boolean
  onInspectorOpenChange?: (open: boolean) => void
  sidebarOpen?: boolean
  defaultSidebarOpen?: boolean
  onSidebarOpenChange?: (open: boolean) => void
  /** When collapsed on desktop, keep a 60px icon rail or hide the sidebar entirely. */
  sidebarCollapsedMode?: "rail" | "hidden"
  embedded?: boolean
  children: React.ReactNode
}

// Use the available frame width so a narrow embed also gets accessible drawers.
function useShellWidth() {
  const ref = React.useRef<HTMLDivElement>(null)
  const [width, setWidth] = React.useState(0)
  React.useLayoutEffect(() => {
    const frame = ref.current!
    const measure = () => setWidth(frame.clientWidth)
    measure()
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure)
      return () => window.removeEventListener("resize", measure)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(frame)
    return () => observer.disconnect()
  }, [])
  return { ref, width }
}

function usePanel(drawer: boolean, controlled: boolean | undefined, initial: boolean, onChange?: (open: boolean) => void) {
  const [docked, setDocked] = React.useState(initial)
  const [sheet, setSheet] = React.useState(false)
  // Never turn a visible desktop rail into an unsolicited modal on resize.
  React.useEffect(() => { if (!drawer) setSheet(false) }, [drawer])
  const open = controlled ?? (drawer ? sheet : docked)
  function setOpen(next: boolean) {
    if (controlled === undefined) (drawer ? setSheet : setDocked)(next)
    onChange?.(next)
  }
  return { open, setOpen, drawer }
}

const ShellContext = React.createContext<ReturnType<typeof usePanel> | null>(null)

/** Open the shell's inspector from a descendant, e.g. an inline citation. */
export function useShellInspector() {
  const panel = React.useContext(ShellContext)
  if (!panel) throw new Error("useShellInspector requires AppShellFlat")
  return panel
}

function ShellToggle({ panel, side, title, children }: {
  panel: ReturnType<typeof usePanel>
  side: "left" | "right"
  title: string
  children: React.ReactNode
}) {
  const label = (panel.open ? "Close " : "Open ") + title
  const trigger = React.useRef<HTMLButtonElement>(null)
  const Icon = side === "right" ? PanelRight : panel.drawer ? Menu : PanelLeft
  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            ref={trigger}
            variant="ghost"
            size="icon"
            aria-label={label}
            aria-expanded={panel.open}
            aria-haspopup={panel.drawer ? "dialog" : undefined}
            onClick={() => panel.setOpen(!panel.open)}
            icon={<Icon aria-hidden="true" />}
          />
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
      {panel.drawer && (
        <Sheet open={panel.open} onOpenChange={panel.setOpen}>
          <SheetContent
            side={side}
            aria-describedby={undefined}
            className="lui-block gap-0 overflow-hidden p-0"
            onCloseAutoFocus={(event) => {
              event.preventDefault()
              trigger.current?.focus({ preventScroll: true })
            }}
          >
            <SheetTitle className="sr-only">{title}</SheetTitle>
            {children}
          </SheetContent>
        </Sheet>
      )}
    </>
  )
}

function RailNavItem({ item }: { item: AppShellNavItem }) {
  const status = item.status === "idle" ? undefined : item.status
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={item.label}
          aria-description={status}
          aria-current={item.active ? "page" : undefined}
          onClick={item.onSelect}
          className={cn(
            "lui-focus-ring relative grid size-[36px] shrink-0 cursor-pointer place-items-center rounded-[12px] border-0 p-0 transition-colors motion-reduce:transition-none",
            item.active
              ? "bg-[var(--lui-sidebar-rail-active,var(--lui-surface-active))] text-[var(--lui-fg)]"
              : "bg-transparent text-[var(--lui-fg-muted)] hover:bg-[var(--lui-surface-hover)] hover:text-[var(--lui-fg)]"
          )}
        >
          <span aria-hidden="true" className="[&_svg]:size-[18px]">{item.icon || <FileText />}</span>
          {status && <RunStatusDot status={status} compact />}
        </button>
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={8} className="[overflow-wrap:anywhere]">
        {item.label}
        {item.meta && <span className="block tabular-nums opacity-75">{item.meta}</span>}
      </TooltipContent>
    </Tooltip>
  )
}

function Navigation({ groups, close, rail }: { groups: readonly AppShellNavGroup[]; close: () => void; rail: boolean }) {
  return (
    <nav aria-label="Workspace" className={cn("flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto", rail ? "items-center py-1" : "p-3")}>
      {groups.map((group, index) => (
        <div key={group.id} className={cn("flex flex-col gap-1", !rail && "items" in group && "mt-5 first:mt-0")}>
          {rail && index > 0 && <hr aria-hidden="true" className="mx-auto my-2 h-px w-6 border-0 bg-[var(--lui-border)]" />}
          {!rail && "items" in group && group.label && <Text variant="caption" tone="muted" className="px-3 pb-1">{group.label}</Text>}
          {("items" in group ? group.items : [group]).map((item) => rail ? (
            <RailNavItem key={item.id} item={item} />
          ) : (
            <button
              key={item.id}
              type="button"
              aria-current={item.active ? "page" : undefined}
              onClick={() => { item.onSelect?.(); close() }}
              className={cn(
                "lui-focus-ring flex min-h-10 cursor-pointer items-center gap-2.5 rounded-[var(--lui-radius-item)] px-3 py-2 text-left transition-colors motion-reduce:transition-none",
                item.active ? "bg-[var(--lui-surface-active)]" : "hover:bg-[var(--lui-subtle)]"
              )}
            >
              {item.icon && <span aria-hidden="true" className="shrink-0 text-[var(--lui-fg-secondary)] [&_svg]:size-4">{item.icon}</span>}
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="lui-text-body truncate">{item.label}</span>
                {item.meta && <Text as="span" variant="caption" tone="muted" className="truncate tabular-nums">{item.meta}</Text>}
              </span>
              {item.badge}
              {item.status && <RunStatusDot status={item.status} />}
            </button>
          ))}
        </div>
      ))}
    </nav>
  )
}

function DefaultBrandIcon({ brand }: { brand: React.ReactNode }) {
  const initial = typeof brand === "string" ? Array.from(brand.trim())[0] : undefined
  return (
    <span aria-hidden="true" className="lui-text-caption grid size-8 place-items-center rounded-[10px] border border-[var(--lui-border)] bg-[var(--lui-surface)] font-semibold">
      {initial || <PanelLeft className="size-4" />}
    </span>
  )
}

export function AppShellFlat({
  brand, brandIcon, sidebarHeader, sidebarRailHeader, sidebarFooter, sidebarRailFooter, navGroups = [], headerLeft, headerRight,
  inspector, inspectorTitle = "Inspector", inspectorOpen, defaultInspectorOpen = false, onInspectorOpenChange,
  sidebarOpen, defaultSidebarOpen = true, onSidebarOpenChange, sidebarCollapsedMode = "rail", embedded = false, children,
}: AppShellFlatProps) {
  const { ref, width } = useShellWidth()
  const left = usePanel(width < 768, sidebarOpen, defaultSidebarOpen, onSidebarOpenChange)
  const right = usePanel(width < 1000, inspectorOpen, defaultInspectorOpen, onInspectorOpenChange)
  const rail = !left.drawer && !left.open && sidebarCollapsedMode === "rail"
  const hidden = !left.open && !rail
  const sidebar = (
    <div className={cn(
      "box-border flex h-full min-h-0 flex-col",
      left.drawer ? "bg-[var(--lui-bg)]" : ["pr-px", rail ? "w-[60px]" : "w-[248px]"]
    )}>
      {(brand || left.drawer) && <div className={cn("flex h-16 shrink-0 items-center gap-2.5 px-5 pr-14", rail && "hidden")}>{brand}</div>}
      {rail && (
        <div className="flex h-16 shrink-0 items-center justify-center">
          {brandIcon || <DefaultBrandIcon brand={brand} />}
        </div>
      )}
      {sidebarHeader && <div className={cn("px-4 pb-3", rail && "hidden")}>{sidebarHeader}</div>}
      {rail && sidebarRailHeader && <div className="flex shrink-0 justify-center pb-3">{sidebarRailHeader}</div>}
      <Navigation groups={navGroups} rail={rail} close={() => { if (left.drawer) left.setOpen(false) }} />
      {sidebarFooter && <div className={cn("p-5", rail && "hidden")}>{sidebarFooter}</div>}
      {rail && sidebarRailFooter && <div className="flex shrink-0 justify-center pt-3 pb-5">{sidebarRailFooter}</div>}
    </div>
  )
  const details = (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-16 shrink-0 items-center px-5 pr-14">
        <Heading as="div" className="truncate">{inspectorTitle}</Heading>
      </div>
      <div data-slot="inspector-body" className="min-h-0 flex-1 overflow-y-auto px-4 pb-6">{inspector}</div>
    </div>
  )
  const transition = "shrink-0 overflow-hidden transition-[width] duration-200 ease-[var(--lui-ease-out)] motion-reduce:transition-none"
  return (
    <ShellContext.Provider value={right}>
      <TooltipProvider>
        <div
          ref={ref}
          data-slot="app-shell-flat"
          className={cn("lui-block flex min-h-0 w-full min-w-0 overflow-hidden", embedded ? "h-full" : "lui-block-viewport")}
        >
          {!left.drawer && (
            <aside
              data-slot="sidebar"
              data-state={left.open ? "expanded" : rail ? "rail" : "hidden"}
              inert={hidden}
              className={cn(
                transition,
                "box-border bg-[var(--lui-bg)]",
                !hidden && "border-r border-[var(--lui-border)]",
                left.open ? "w-[248px]" : rail ? "w-[60px]" : "w-0"
              )}
            >
              {sidebar}
            </aside>
          )}
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="flex h-16 shrink-0 items-center gap-1 px-2 md:gap-2 md:px-4">
              <ShellToggle panel={left} side="left" title="sidebar">{sidebar}</ShellToggle>
              <div className="flex min-w-0 flex-1 items-center gap-2">{headerLeft}</div>
              {headerRight}
              {inspector && <ShellToggle panel={right} side="right" title={inspectorTitle}>{details}</ShellToggle>}
            </header>
            <div data-slot="shell-content" className="min-h-0 flex-1 overflow-auto">{children}</div>
          </div>
          {inspector && !right.drawer && (
            <aside data-slot="inspector" inert={!right.open} className={cn(transition, right.open ? "w-[352px]" : "w-0")}>
              <div className="h-full w-[352px] border-l border-[var(--lui-border)]">{details}</div>
            </aside>
          )}
        </div>
      </TooltipProvider>
    </ShellContext.Provider>
  )
}
