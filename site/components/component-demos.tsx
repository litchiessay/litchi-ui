import * as React from "react"
import {
  ArrowRight,
  Bell,
  Check,
  ChevronDown,
  Command,
  Copy,
  FileCode2,
  FolderGit2,
  Globe,
  KeyRound,
  Layers,
  MoreHorizontal,
  PanelBottom,
  PanelRight,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { CodeBlock } from "@/components/ui/code-block"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupKbd,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

/* --------------------------------------------------------------------------
 * 01. Button Demo
 * ------------------------------------------------------------------------ */
export function ButtonDemo() {
  const [phase, setPhase] = React.useState<"idle" | "loading" | "done">("idle")
  const [alwaysLoading, setAlwaysLoading] = React.useState(false)
  const [glassFocused, setGlassFocused] = React.useState(false)
  const timerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const triggerDeploy = () => {
    if (phase === "loading") return
    setPhase("loading")
    timerRef.current = window.setTimeout(() => {
      setPhase("done")
      timerRef.current = window.setTimeout(() => {
        setPhase("idle")
      }, 1700)
    }, 1250)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2.5">
        <span className="text-[12px] font-medium tracking-wide text-[var(--lui-fg-muted)] uppercase">
          Capsule Variants
        </span>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" icon={<Sparkles />}>
            Primary Action
          </Button>
          <Button variant="secondary" icon={<Layers />}>
            Secondary
          </Button>
          <Button variant="clean">Clean Chip</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="glass" icon={<Search />}>
            Glass
          </Button>
          <Button variant="destructive" icon={<Trash2 />}>
            Delete
          </Button>
        </div>
      </div>

      {/* Glass Translucent Capsule Ambient Backdrop Showcase */}
      <div className="site-glass-stage flex flex-col gap-3.5 rounded-[var(--lui-radius-field)] border border-[var(--lui-border)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[12px] font-medium tracking-wide text-[var(--lui-fg-secondary)] uppercase">
            Glass Translucent Capsule (iOS Search Pill)
          </span>
          <span className="font-mono text-[11.5px] text-[var(--lui-fg-secondary)]">
            variant=&quot;glass&quot; · blur(14px) + 1px inner highlight
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="glass"
            size="sm"
            icon={<Search />}
            onClick={() => setGlassFocused((prev) => !prev)}
            data-testid="button-glass-search"
          >
            {glassFocused ? "正在搜索组件..." : "搜索"}
          </Button>
          <Button variant="glass" size="md" icon={<Sparkles />}>
            Ask Litchi AI
          </Button>
          <Button variant="glass" size="lg" iconRight={<ArrowRight />}>
            Quick Launch
          </Button>
          <Button variant="glass" size="icon" aria-label="Quick search">
            <Search />
          </Button>
        </div>
      </div>

      <div className="h-px bg-[var(--lui-border)]" />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-2.5">
          <span className="text-[12px] font-medium tracking-wide text-[var(--lui-fg-muted)] uppercase">
            Sizes &amp; Icon Controls
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm" variant="secondary">
              Small
            </Button>
            <Button size="md" variant="secondary">
              Medium
            </Button>
            <Button size="lg" variant="secondary" iconRight={<ArrowRight />}>
              Large Action
            </Button>
            <Button size="icon" variant="secondary" aria-label="Create new item">
              <Plus />
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="text-[12px] font-medium tracking-wide text-[var(--lui-fg-muted)] uppercase">
            WAAPI Width Morph &amp; Shimmer Loading
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              loading={phase === "loading"}
              loadingText="Publishing release..."
              icon={phase === "done" ? <Check /> : <Zap />}
              onClick={triggerDeploy}
              data-testid="button-morph-demo"
            >
              {phase === "done" ? "Published v0.1.0" : "Publish"}
            </Button>

            <Button
              variant="secondary"
              loading={alwaysLoading}
              loadingText="Syncing registry..."
              icon={<RefreshCw />}
              onClick={() => setAlwaysLoading(true)}
            >
              Sync Tokens
            </Button>

            <Button
              variant="clean"
              size="sm"
              onClick={() => setAlwaysLoading((prev) => !prev)}
            >
              {alwaysLoading ? "Stop loading" : "Toggle shimmer"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* --------------------------------------------------------------------------
 * 02. Card Demo
 * ------------------------------------------------------------------------ */
export function CardDemo() {
  const [selectedTier, setSelectedTier] = React.useState<"default" | "elevated" | "clean">("elevated")

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card variant="default">
        <CardHeader>
          <CardTitle>Default Surface</CardTitle>
          <CardDescription>
            1px hairline frame with gentle elevation for dashboard modules.
          </CardDescription>
          <CardAction>
            <Badge variant="secondary">default</Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-[13px] text-[var(--lui-fg-secondary)]">
          <div className="flex items-center justify-between">
            <span>Latency (p95)</span>
            <span className="font-mono font-medium text-[var(--lui-fg)]">42 ms</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Bundle overhead</span>
            <span className="font-mono font-medium text-[var(--lui-fg)]">0 KB motion</span>
          </div>
        </CardContent>
        <CardFooter className="border-t border-[var(--lui-border)]">
          <Button
            size="sm"
            variant={selectedTier === "default" ? "primary" : "secondary"}
            onClick={() => setSelectedTier("default")}
          >
            {selectedTier === "default" ? "Selected" : "Inspect"}
          </Button>
        </CardFooter>
      </Card>

      <Card variant="elevated">
        <CardHeader>
          <CardTitle>Elevated Surface</CardTitle>
          <CardDescription>
            Deeper ambient shadow and luminous top rim for focal cards.
          </CardDescription>
          <CardAction>
            <Badge variant="success" dot pulse>
              Active
            </Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-[13px] text-[var(--lui-fg-secondary)]">
          <div className="flex items-center justify-between">
            <span>Essays graded</span>
            <span className="font-mono font-medium text-[var(--lui-fg)]">1,284</span>
          </div>
          <div className="flex items-center justify-between">
            <span>H5 WebView ready</span>
            <span className="font-mono font-medium text-[var(--lui-success)]">Pass</span>
          </div>
        </CardContent>
        <CardFooter className="border-t border-[var(--lui-border)]">
          <Button
            size="sm"
            variant={selectedTier === "elevated" ? "primary" : "secondary"}
            onClick={() => setSelectedTier("elevated")}
          >
            {selectedTier === "elevated" ? "Selected" : "Select"}
          </Button>
        </CardFooter>
      </Card>

      <Card variant="clean">
        <CardHeader>
          <CardTitle>Clean Flat</CardTitle>
          <CardDescription>
            Zero-shadow minimal container tailored for dense workspaces.
          </CardDescription>
          <CardAction>
            <Badge variant="outline">clean</Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-[13px] text-[var(--lui-fg-secondary)]">
          <div className="flex items-center justify-between">
            <span>Theme tokens</span>
            <span className="font-mono font-medium text-[var(--lui-fg)]">hex / rgba</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Brand override</span>
            <span className="font-mono font-medium text-[var(--lui-fg)]">4 CSS vars</span>
          </div>
        </CardContent>
        <CardFooter className="border-t border-[var(--lui-border)]">
          <Button
            size="sm"
            variant={selectedTier === "clean" ? "primary" : "secondary"}
            onClick={() => setSelectedTier("clean")}
          >
            {selectedTier === "clean" ? "Selected" : "Inspect"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}

/* --------------------------------------------------------------------------
 * 03. Badge Demo
 * ------------------------------------------------------------------------ */
const TASK_STATES = [
  { label: "AI Evaluating", variant: "success" as const, pulse: true },
  { label: "Queued in Worker", variant: "warning" as const, pulse: true },
  { label: "Retry Required", variant: "destructive" as const, pulse: false },
  { label: "Ready", variant: "outline" as const, pulse: false },
]

export function BadgeDemo() {
  const [stateIdx, setStateIdx] = React.useState(0)
  const current = TASK_STATES[stateIdx]

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2.5">
        <Badge variant="default">Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge variant="success">Passed</Badge>
        <Badge variant="warning">Pending Review</Badge>
        <Badge variant="destructive">Failed</Badge>
      </div>

      <div className="h-px bg-[var(--lui-border)]" />

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--lui-radius-menu)] border border-[var(--lui-border)] bg-[var(--lui-surface-subtle)] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-[13px] font-medium text-[var(--lui-fg-secondary)]">
            Live Agent Status:
          </span>
          <Badge variant={current.variant} dot pulse={current.pulse}>
            {current.label}
          </Badge>
          <Badge variant="success" dot pulse>
            Streaming tokens
          </Badge>
          <Badge variant="secondary" dot>
            Offline cache
          </Badge>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => setStateIdx((i) => (i + 1) % TASK_STATES.length)}
        >
          Cycle state
        </Button>
      </div>
    </div>
  )
}

/* --------------------------------------------------------------------------
 * 04. Input / Textarea / InputGroup Demo (with IME Guard)
 * ------------------------------------------------------------------------ */
export function InputsDemo() {
  const [searchQuery, setSearchQuery] = React.useState("")
  const [promptValue, setPromptValue] = React.useState("")
  const [submittedItems, setSubmittedItems] = React.useState<string[]>([
    "批改高三英语读后续写（已开启中文 IME 回车防误触）",
  ])

  const submitValue = (value: string, clear: () => void) => {
    const trimmed = value.trim()
    if (!trimmed) return
    setSubmittedItems((prev) => [trimmed, ...prev.slice(0, 3)])
    clear()
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="demo-search-group"
            className="text-[13px] font-medium text-[var(--lui-fg-secondary)]"
          >
            InputGroup — Prefix icon &amp; shortcut chip
          </label>
          <InputGroup>
            <InputGroupAddon align="inline-start">
              <Search />
            </InputGroupAddon>
            <InputGroupInput
              id="demo-search-group"
              placeholder="搜索组件或输入中文按回车提交..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onEnterPress={() => submitValue(searchQuery, () => setSearchQuery(""))}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupKbd>⌘K</InputGroupKbd>
            </InputGroupAddon>
          </InputGroup>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="demo-domain-group"
            className="text-[13px] font-medium text-[var(--lui-fg-secondary)]"
          >
            InputGroup — Domain prefix &amp; inline action
          </label>
          <InputGroup>
            <InputGroupAddon align="inline-start">
              <Globe />
              <InputGroupText>https://</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput
              id="demo-domain-group"
              defaultValue="litchiessay.github.io/litchi-ui"
              aria-label="Registry URL"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                onClick={() =>
                  setSubmittedItems((prev) => [
                    "Verified registry endpoint",
                    ...prev.slice(0, 3),
                  ])
                }
              >
                Verify
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="demo-plain-input"
            className="text-[13px] font-medium text-[var(--lui-fg-secondary)]"
          >
            Standalone Input (16px on mobile &lt; 768px)
          </label>
          <Input
            id="demo-plain-input"
            placeholder="输入 API Key 或备注名称..."
          />
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="demo-ime-textarea"
              className="text-[13px] font-medium text-[var(--lui-fg-secondary)]"
            >
              Textarea with CJK IME Composition Guard
            </label>
            <Badge variant="outline">Enter submits · Shift+Enter newline</Badge>
          </div>
          <InputGroup>
            <InputGroupTextarea
              id="demo-ime-textarea"
              rows={3}
              placeholder="使用拼音输入法选词回车不会误触发，确认后再按 Enter 发送..."
              value={promptValue}
              onChange={(e) => setPromptValue(e.target.value)}
              onEnterPress={(e) => {
                e.preventDefault()
                submitValue(promptValue, () => setPromptValue(""))
              }}
            />
            <InputGroupAddon align="block-end">
              <InputGroupText>
                <ShieldCheck className="size-3.5 text-[var(--lui-success-dot)]" />
                IME guard active
              </InputGroupText>
              <Button
                size="sm"
                variant="primary"
                icon={<Send />}
                onClick={() => submitValue(promptValue, () => setPromptValue(""))}
              >
                Send
              </Button>
            </InputGroupAddon>
          </InputGroup>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="demo-standalone-textarea"
            className="text-[12.5px] font-medium text-[var(--lui-fg-muted)]"
          >
            Recent IME-safe submissions
          </label>
          <div className="flex flex-col gap-1.5 rounded-[var(--lui-radius-field)] border border-[var(--lui-border)] bg-[var(--lui-surface-subtle)] px-4 py-3">
            {submittedItems.map((item, idx) => (
              <div
                key={`${idx}-${item}`}
                className="flex items-center justify-between gap-2 text-[12.5px] text-[var(--lui-fg-secondary)]"
              >
                <span className="truncate">{item}</span>
                <span className="shrink-0 font-mono text-[11px] text-[var(--lui-fg-subtle)]">
                  #{submittedItems.length - idx}
                </span>
              </div>
            ))}
          </div>
          <Textarea
            id="demo-standalone-textarea"
            rows={2}
            className="hidden"
            aria-hidden="true"
            tabIndex={-1}
          />
        </div>
      </div>
    </div>
  )
}

/* --------------------------------------------------------------------------
 * 05. Tabs Demo
 * ------------------------------------------------------------------------ */
export function TabsDemo() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-3">
        <span className="text-[12px] font-medium tracking-wide text-[var(--lui-fg-muted)] uppercase">
          Pill Gliding Indicator
        </span>
        <Tabs defaultValue="design" variant="pill">
          <TabsList data-testid="tabs-pill-list">
            <TabsTrigger value="design">Design Tokens</TabsTrigger>
            <TabsTrigger value="motion">WAAPI Motion</TabsTrigger>
            <TabsTrigger value="compat">WeChat H5</TabsTrigger>
          </TabsList>
          <TabsContent value="design">
            <Card variant="clean" className="py-4">
              <CardContent className="text-[13.5px] leading-relaxed text-[var(--lui-fg-secondary)]">
                Neutral hairline surfaces with standard <code className="font-mono text-[12px] text-[var(--lui-fg)]">hex/rgba</code> variables and zero cascade-layer lock-in.
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="motion">
            <Card variant="clean" className="py-4">
              <CardContent className="text-[13.5px] leading-relaxed text-[var(--lui-fg-secondary)]">
                Native <code className="font-mono text-[12px] text-[var(--lui-fg)]">element.animate()</code> morphs button widths smoothly with automatic <code className="font-mono text-[12px] text-[var(--lui-fg)]">prefers-reduced-motion</code> fallback.
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="compat">
            <Card variant="clean" className="py-4">
              <CardContent className="text-[13.5px] leading-relaxed text-[var(--lui-fg-secondary)]">
                Mobile 16px input anti-zoom, 44px touch ergonomics, <code className="font-mono text-[12px] text-[var(--lui-fg)]">85vh/85svh</code> drawer bounds, and IME composition guards.
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        <span className="text-[12px] font-medium tracking-wide text-[var(--lui-fg-muted)] uppercase">
          Underline Gliding Indicator
        </span>
        <Tabs defaultValue="codemdr" variant="underline">
          <TabsList data-testid="tabs-underline-list">
            <TabsTrigger value="codemdr">codemdr</TabsTrigger>
            <TabsTrigger value="essay">oh-my-essay</TabsTrigger>
            <TabsTrigger value="registry">Registry JSON</TabsTrigger>
          </TabsList>
          <TabsContent value="codemdr">
            <Card variant="clean" className="py-4">
              <CardContent className="text-[13.5px] leading-relaxed text-[var(--lui-fg-secondary)]">
                Default restrained neutral charcoal palette engineered for developer workflows and dark/light parity.
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="essay">
            <Card variant="clean" className="py-4">
              <CardContent className="text-[13.5px] leading-relaxed text-[var(--lui-fg-secondary)]">
                Switch the header preset to <strong>Litchi Blue (#0075de)</strong> to preview teacher H5 and student review accents.
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="registry">
            <Card variant="clean" className="py-4">
              <CardContent className="text-[13.5px] leading-relaxed text-[var(--lui-fg-secondary)]">
                Published statically to <code className="font-mono text-[12px] text-[var(--lui-fg)]">/r/*.json</code> via GitHub Pages for instant <code className="font-mono text-[12px] text-[var(--lui-fg)]">npx shadcn add</code> installation.
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

/* --------------------------------------------------------------------------
 * 06. Dialog Demo
 * ------------------------------------------------------------------------ */
export function DialogDemo() {
  const [open, setOpen] = React.useState(false)
  const [workspaceName, setWorkspaceName] = React.useState("codemdr-production")
  const [draftName, setDraftName] = React.useState("codemdr-production")

  const handleSave = () => {
    const trimmed = draftName.trim()
    if (trimmed) setWorkspaceName(trimmed)
    setOpen(false)
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-col gap-1">
        <span className="text-[13px] text-[var(--lui-fg-muted)]">
          Current workspace slug
        </span>
        <div className="flex items-center gap-2">
          <code className="rounded-[var(--lui-radius-pill)] border border-[var(--lui-border)] bg-[var(--lui-surface-muted)] px-3.5 py-1 text-[13px] font-medium text-[var(--lui-fg)]">
            {workspaceName}
          </code>
          <Badge variant="success" dot>
            Synced
          </Badge>
        </div>
      </div>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (next) setDraftName(workspaceName)
        }}
      >
        <DialogTrigger asChild>
          <Button variant="primary" icon={<KeyRound />} data-testid="dialog-open-btn">
            Rename Workspace
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Workspace</DialogTitle>
            <DialogDescription>
              Update the identifier used across your shadcn registry and preview deployments.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2 py-1">
            <label
              htmlFor="dialog-workspace-input"
              className="text-[13px] font-medium text-[var(--lui-fg-secondary)]"
            >
              Workspace slug
            </label>
            <Input
              id="dialog-workspace-input"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              onEnterPress={handleSave}
              placeholder="my-workspace"
            />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary">Cancel</Button>
            </DialogClose>
            <Button variant="primary" onClick={handleSave}>
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

/* --------------------------------------------------------------------------
 * 07. Sheet Demo
 * ------------------------------------------------------------------------ */
export function SheetDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Sheet>
        <SheetTrigger asChild>
          <Button
            variant="secondary"
            icon={<PanelRight />}
            data-testid="sheet-right-trigger"
          >
            Right Inspector
          </Button>
        </SheetTrigger>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>Token Inspector</SheetTitle>
            <SheetDescription>
              Desktop side drawer with hairline border and smooth slide-over motion.
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-3 py-2 text-[13.5px]">
            <div className="flex items-center justify-between rounded-[var(--lui-radius-md)] border border-[var(--lui-border)] bg-[var(--lui-surface-subtle)] px-4 py-2.5">
              <span className="text-[var(--lui-fg-muted)]">Color space</span>
              <span className="font-mono text-[12.5px]">hex + rgba</span>
            </div>
            <div className="flex items-center justify-between rounded-[var(--lui-radius-md)] border border-[var(--lui-border)] bg-[var(--lui-surface-subtle)] px-4 py-2.5">
              <span className="text-[var(--lui-fg-muted)]">Easing curve</span>
              <span className="font-mono text-[12.5px]">0.25, 1, 0.5, 1</span>
            </div>
            <div className="flex items-center justify-between rounded-[var(--lui-radius-md)] border border-[var(--lui-border)] bg-[var(--lui-surface-subtle)] px-4 py-2.5">
              <span className="text-[var(--lui-fg-muted)]">Reduced motion</span>
              <Badge variant="success">Supported</Badge>
            </div>
          </div>
          <SheetFooter>
            <SheetClose asChild>
              <Button variant="primary">Done</Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Sheet>
        <SheetTrigger asChild>
          <Button
            variant="primary"
            icon={<PanelBottom />}
            data-testid="sheet-bottom-trigger"
          >
            Bottom H5 Drawer
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle>教师端快速批改操作</SheetTitle>
            <SheetDescription>
              Built-in <code className="font-mono text-[12px]">env(safe-area-inset-bottom)</code> padding and <code className="font-mono text-[12px]">85vh / 85svh</code> height guards for iOS Safari &amp; WeChat WebView.
            </SheetDescription>
          </SheetHeader>
          <div className="grid gap-2.5 py-1 sm:grid-cols-2">
            <Button variant="secondary" icon={<Sparkles />} className="justify-start">
              一键生成段落润色建议
            </Button>
            <Button variant="secondary" icon={<FileCode2 />} className="justify-start">
              导出班级成绩单 PDF
            </Button>
          </div>
          <SheetFooter>
            <SheetClose asChild>
              <Button variant="clean">关闭抽屉</Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}

/* --------------------------------------------------------------------------
 * 08. DropdownMenu Demo
 * ------------------------------------------------------------------------ */
export function DropdownMenuDemo() {
  const [lastAction, setLastAction] = React.useState("None yet")
  const [autoFormat, setAutoFormat] = React.useState(true)
  const [density, setDensity] = React.useState("comfortable")

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="secondary"
              icon={<SlidersHorizontal />}
              iconRight={<ChevronDown />}
              data-testid="dropdown-trigger"
            >
              Workspace Menu
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={() => setLastAction("New Component")}>
                <Plus />
                <span>New Component</span>
                <DropdownMenuShortcut>⌘N</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setLastAction("Copy Registry URL")}>
                <Copy />
                <span>Copy Registry URL</span>
                <DropdownMenuShortcut>⇧⌘C</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <FolderGit2 />
                  <span>Target Product</span>
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem onSelect={() => setLastAction("Synced codemdr")}>
                    codemdr (Neutral)
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setLastAction("Synced oh-my-essay")}>
                    oh-my-essay (Litchi Blue)
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuLabel>Preferences</DropdownMenuLabel>
            <DropdownMenuCheckboxItem
              checked={autoFormat}
              onCheckedChange={(checked) => {
                setAutoFormat(Boolean(checked))
                setLastAction(`IME Guard: ${checked ? "On" : "Off"}`)
              }}
            >
              Auto IME Protection
            </DropdownMenuCheckboxItem>

            <DropdownMenuRadioGroup
              value={density}
              onValueChange={(value) => {
                setDensity(value)
                setLastAction(`Density: ${value}`)
              }}
            >
              <DropdownMenuRadioItem value="compact">
                Compact Density
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="comfortable">
                Comfortable (H5)
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              variant="destructive"
              onSelect={() => setLastAction("Archived workspace")}
            >
              <Trash2 />
              <span>Archive Workspace</span>
              <DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="More options">
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={() => setLastAction("Opened settings")}>
                <Settings />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setLastAction("Muted alerts")}>
                <Bell />
                <span>Mute alerts</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex items-center gap-2 text-[13px] text-[var(--lui-fg-muted)]">
        <span>Last selected:</span>
        <Badge variant="outline" data-testid="dropdown-last-action">
          {lastAction}
        </Badge>
      </div>
    </div>
  )
}

/* --------------------------------------------------------------------------
 * 09. Tooltip Demo
 * ------------------------------------------------------------------------ */
export function TooltipDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="secondary" icon={<Command />}>
            Hover or focus me
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">
          Open quick command palette (⌘K)
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="secondary" size="icon" aria-label="Trigger build">
            <Zap />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="right">
          Rebuild public/r/*.json
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="clean" size="sm">
            Bottom placement
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          High-contrast capsule with micro-scale entry
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <span
            tabIndex={0}
            className="lui-focus-ring inline-flex cursor-help rounded-full"
          >
            <Badge variant="success" dot pulse>
              WeChat WebView Verified
            </Badge>
          </span>
        </TooltipTrigger>
        <TooltipContent side="top">
          Standard hex/rgba tokens · no oklch() · no @layer lock-in
        </TooltipContent>
      </Tooltip>
    </div>
  )
}

/* --------------------------------------------------------------------------
 * 10. CodeBlock Demo
 * ------------------------------------------------------------------------ */
const SAMPLE_SNIPPET = `import { useState } from "react"
import { Check, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function PublishReleaseCard() {
  const [status, setStatus] = useState<"idle" | "publishing" | "done">("idle")

  async function handlePublish() {
    setStatus("publishing")
    await new Promise((resolve) => setTimeout(resolve, 1200))
    setStatus("done")
  }

  return (
    <Card variant="elevated">
      <CardHeader>
        <CardTitle>Litchi UI Registry</CardTitle>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-4">
        <p className="text-sm text-[var(--lui-fg-muted)]">
          Zero-Framer WAAPI width morphing with reduced-motion respect.
        </p>
        <Button
          loading={status === "publishing"}
          loadingText="Publishing..."
          icon={status === "done" ? <Check /> : <Sparkles />}
          onClick={handlePublish}
        >
          {status === "done" ? "Published" : "Publish"}
        </Button>
      </CardContent>
    </Card>
  )
}`

export function CodeBlockDemo() {
  const [showLineNumbers, setShowLineNumbers] = React.useState(true)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12.5px] text-[var(--lui-fg-muted)]">
          Includes soft gradient collapse mask, line numbers, and WAAPI morphing Copy → Copied feedback.
        </span>
        <Button
          size="sm"
          variant="clean"
          onClick={() => setShowLineNumbers((prev) => !prev)}
        >
          {showLineNumbers ? "Hide line numbers" : "Show line numbers"}
        </Button>
      </div>

      <CodeBlock
        filename="publish-release-card.tsx"
        language="tsx"
        code={SAMPLE_SNIPPET}
        showLineNumbers={showLineNumbers}
        maxCollapsedLines={10}
        data-testid="codeblock-demo"
      />
    </div>
  )
}
