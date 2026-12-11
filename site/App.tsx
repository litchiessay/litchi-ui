import * as React from "react"
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Moon,
  Search,
  Sparkles,
  Sun,
  Zap,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { AI_SHOWCASES, AiShowcase } from "@site/components/ai-showcase"
import {
  BadgeDemo,
  ButtonDemo,
  CardDemo,
  CodeBlockDemo,
  DialogDemo,
  DropdownMenuDemo,
  InputsDemo,
  SheetDemo,
  TabsDemo,
  TooltipDemo,
} from "@site/components/component-demos"
import { ShowcaseSection } from "@site/components/showcase-card"

type ThemeMode = "light" | "dark"
type BrandPreset = "neutral" | "litchi-blue"

const CORE_ITEMS = [
  { id: "button", label: "Button" },
  { id: "card", label: "Card" },
  { id: "badge", label: "Badge" },
  { id: "inputs", label: "Inputs" },
  { id: "tabs", label: "Tabs" },
  { id: "dialog", label: "Dialog" },
  { id: "sheet", label: "Sheet" },
  { id: "dropdown-menu", label: "DropdownMenu" },
  { id: "tooltip", label: "Tooltip" },
  { id: "code-block", label: "CodeBlock" },
]

function ComponentNavGroup({ id, label, items }: {
  id: string
  label: string
  items: readonly { id: string; label: string }[]
}) {
  const destination = React.useRef<string | null>(null)

  return (
    <div className="flex items-center">
      <a
        href={`#${id}`}
        className="lui-focus-ring inline-flex min-h-8 items-center whitespace-nowrap rounded-[var(--lui-radius-pill)] px-2 text-[13px] font-medium text-[var(--lui-fg-secondary)] hover:bg-[var(--lui-surface-hover)] hover:text-[var(--lui-fg)] max-md:min-h-10 sm:px-3"
      >
        {label}
      </a>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Browse ${label.toLowerCase()}`}
            className="w-8 px-0 max-md:min-h-10"
            icon={<ChevronDown aria-hidden="true" />}
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="center"
          collisionPadding={12}
          onCloseAutoFocus={(event) => {
            if (!destination.current) return
            const section = document.getElementById(destination.current)
            destination.current = null
            event.preventDefault()
            section?.focus({ preventScroll: true })
            section?.scrollIntoView({ block: "start" })
          }}
        >
          <DropdownMenuGroup aria-label={label}>
            {items.map((item) => (
              <DropdownMenuItem key={item.id} asChild onSelect={() => { destination.current = item.id }}>
                <a href={`#${item.id}`}>{item.label}</a>
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

const HERO_INSTALL_CMD =
  "npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/button.json"

const USAGE_SNIPPETS = {
  button: `import { Search, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"

export function Example() {
  return (
    <div className="flex items-center gap-3">
      <Button variant="primary" icon={<Sparkles />} loading={false}>
        Publish Release
      </Button>
      <Button variant="glass" icon={<Search />}>
        搜索
      </Button>
    </div>
  )
}`,
  card: `import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"

export function Example() {
  return (
    <Card variant="elevated">
      <CardHeader>
        <CardTitle>Elevated Surface</CardTitle>
        <CardDescription>Layered shadow + 1px hairline border.</CardDescription>
      </CardHeader>
      <CardContent>Ready for React 19 & Tailwind v4.</CardContent>
    </Card>
  )
}`,
  badge: `import { Badge } from "@/components/ui/badge"

export function Example() {
  return (
    <Badge variant="success" dot pulse>
      AI Agent Streaming
    </Badge>
  )
}`,
  inputs: `import { Search } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupKbd } from "@/components/ui/input-group"

export function Example() {
  return (
    <InputGroup>
      <InputGroupAddon align="inline-start"><Search /></InputGroupAddon>
      <InputGroupInput placeholder="输入中文按回车防误触..." onEnterPress={() => console.log("submit")} />
      <InputGroupAddon align="inline-end"><InputGroupKbd>⌘K</InputGroupKbd></InputGroupAddon>
    </InputGroup>
  )
}`,
  tabs: `import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"

export function Example() {
  return (
    <Tabs defaultValue="design" variant="pill">
      <TabsList>
        <TabsTrigger value="design">Design</TabsTrigger>
        <TabsTrigger value="motion">Motion</TabsTrigger>
      </TabsList>
      <TabsContent value="design">Gliding active indicator.</TabsContent>
      <TabsContent value="motion">Zero-Framer WAAPI transitions.</TabsContent>
    </Tabs>
  )
}`,
  dialog: `import { Button } from "@/components/ui/button"
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"

export function Example() {
  return (
    <Dialog>
      <DialogTrigger asChild><Button>Open Modal</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm deployment</DialogTitle>
          <DialogDescription>Publishes static registry JSON to GitHub Pages.</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  )
}`,
  sheet: `import { Button } from "@/components/ui/button"
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"

export function Example() {
  return (
    <Sheet>
      <SheetTrigger asChild><Button variant="secondary">Open Drawer</Button></SheetTrigger>
      <SheetContent side="bottom">
        <SheetHeader>
          <SheetTitle>H5 Safe-Area Drawer</SheetTitle>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  )
}`,
  dropdownMenu: `import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuShortcut } from "@/components/ui/dropdown-menu"

export function Example() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button variant="secondary">Actions</Button></DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuItem>
            Duplicate <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}`,
  tooltip: `import { Button } from "@/components/ui/button"
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"

export function Example() {
  return (
    <Tooltip>
      <TooltipTrigger asChild><Button variant="secondary">Hover me</Button></TooltipTrigger>
      <TooltipContent>Compact floating capsule</TooltipContent>
    </Tooltip>
  )
}`,
  codeBlock: `import { CodeBlock } from "@/components/ui/code-block"

export function Example() {
  return (
    <CodeBlock
      filename="install.sh"
      language="bash"
      code="npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/button.json"
    />
  )
}`,
}

export function App() {
  const [theme, setTheme] = React.useState<ThemeMode>("light")
  const [brand, setBrand] = React.useState<BrandPreset>("neutral")
  const [heroState, setHeroState] = React.useState<"idle" | "running" | "ready">("idle")
  const [heroTab, setHeroTab] = React.useState("tactile")
  const [heroGlassOpen, setHeroGlassOpen] = React.useState(false)
  const [cliCopied, setCliCopied] = React.useState(false)
  const heroTimerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    const root = document.documentElement
    if (theme === "dark") {
      root.classList.add("dark")
      root.setAttribute("data-theme", "dark")
    } else {
      root.classList.remove("dark")
      root.removeAttribute("data-theme")
    }
  }, [theme])

  React.useEffect(() => {
    const root = document.documentElement
    if (brand === "litchi-blue") {
      root.setAttribute("data-brand", "litchi-blue")
    } else {
      root.removeAttribute("data-brand")
    }
  }, [brand])

  React.useEffect(() => {
    return () => {
      if (heroTimerRef.current !== null) {
        window.clearTimeout(heroTimerRef.current)
      }
    }
  }, [])

  const runHeroMorph = () => {
    if (heroState === "running") return
    setHeroState("running")
    heroTimerRef.current = window.setTimeout(() => {
      setHeroState("ready")
      heroTimerRef.current = window.setTimeout(() => {
        setHeroState("idle")
      }, 1800)
    }, 1150)
  }

  const copyInstallCommand = async () => {
    try {
      await navigator.clipboard.writeText(HERO_INSTALL_CMD)
    } catch {
      const textarea = document.createElement("textarea")
      textarea.value = HERO_INSTALL_CMD
      textarea.style.position = "fixed"
      textarea.style.opacity = "0"
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand("copy")
      document.body.removeChild(textarea)
    }
    setCliCopied(true)
    window.setTimeout(() => setCliCopied(false), 1800)
  }

  return (
    <div className="min-h-screen bg-[var(--lui-bg)] text-[var(--lui-fg)]">
      <header className="sticky top-0 z-40 border-b border-[var(--lui-border)] bg-[var(--lui-bg)]">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 px-4 sm:px-6 md:grid-cols-[auto_1fr_auto] md:gap-x-3">
          <div className="flex min-w-0 items-center gap-3 py-2.5 md:h-15">
            <a
              href="#top"
              className="lui-focus-ring flex items-center gap-2.5 rounded-[var(--lui-radius-pill)] pr-1.5"
            >
              <span className="lui-btn-primary inline-flex size-8 shrink-0 items-center justify-center rounded-[var(--lui-radius-pill)]">
                <span className="size-2.5 rounded-full border-[1.75px] border-current" />
              </span>
              <span className="whitespace-nowrap text-[15px] font-semibold tracking-[-0.02em]">
                Litchi UI
              </span>
            </a>
            <Badge variant="secondary" className="hidden sm:inline-flex">
              v0.1
            </Badge>
          </div>

          <nav aria-label="Components" className="order-last col-span-2 flex min-w-0 flex-wrap items-center gap-x-3 border-t border-[var(--lui-border)] py-0.5 md:order-none md:col-span-1 md:justify-center md:border-0">
            <ComponentNavGroup id="core-primitives" label="Core primitives" items={CORE_ITEMS} />
            <ComponentNavGroup id="ai-components" label="AI components" items={AI_SHOWCASES} />
          </nav>

          <div className="flex items-center gap-2">
            {/* Brand Preset Switcher */}
            <div
              role="group"
              aria-label="Brand preset"
              className="inline-flex items-center rounded-[var(--lui-radius-pill)] border border-[var(--lui-border)] bg-[var(--lui-surface-muted)] p-0.5"
            >
              <button
                type="button"
                aria-label="Neutral"
                aria-pressed={brand === "neutral"}
                data-testid="brand-neutral-btn"
                onClick={() => setBrand("neutral")}
                className={cn(
                  "lui-focus-ring inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[var(--lui-radius-pill)] px-3 text-[12px] font-medium transition-all duration-150",
                  brand === "neutral"
                    ? "bg-[var(--lui-surface-elevated)] text-[var(--lui-fg)] [box-shadow:var(--lui-shadow-xs)]"
                    : "text-[var(--lui-fg-muted)] hover:text-[var(--lui-fg)]"
                )}
              >
                <span className="size-2 rounded-full bg-[#18181b] dark:bg-[#f4f4f6]" />
                <span className="hidden sm:inline">Neutral</span>
              </button>
              <button
                type="button"
                aria-label="Litchi Blue"
                aria-pressed={brand === "litchi-blue"}
                data-testid="brand-litchi-btn"
                onClick={() => setBrand("litchi-blue")}
                className={cn(
                  "lui-focus-ring inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[var(--lui-radius-pill)] px-3 text-[12px] font-medium transition-all duration-150",
                  brand === "litchi-blue"
                    ? "bg-[var(--lui-surface-elevated)] text-[var(--lui-fg)] [box-shadow:var(--lui-shadow-xs)]"
                    : "text-[var(--lui-fg-muted)] hover:text-[var(--lui-fg)]"
                )}
              >
                <span className="size-2 rounded-full bg-[#0075de]" />
                <span className="hidden sm:inline">Litchi Blue</span>
              </button>
            </div>

            {/* Light / Dark Toggle */}
            <Button
              variant="secondary"
              size="icon"
              onClick={() =>
                setTheme((prev) => (prev === "light" ? "dark" : "light"))
              }
              aria-label={
                theme === "light" ? "Switch to dark mode" : "Switch to light mode"
              }
              data-testid="theme-toggle-btn"
              className="size-8.5 max-md:size-9.5"
            >
              {theme === "light" ? <Moon /> : <Sun />}
            </Button>

          </div>
        </div>
      </header>

      <main id="top" className="mx-auto flex max-w-6xl flex-col gap-16 px-4 pt-12 pb-24 sm:px-6 sm:pt-16">
        {/* Hero Section */}
        <section className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" dot pulse>
                React 19 · Tailwind v4 · Radix UI
              </Badge>
              <Badge variant="secondary">shadcn Registry</Badge>
              <Badge variant="secondary">WeChat WebView Safe</Badge>
            </div>

            <h1 className="max-w-3xl text-[34px] leading-[1.12] font-semibold tracking-[-0.035em] text-[var(--lui-fg)] sm:text-[48px]">
              Tactile UI primitives crafted for quiet precision.
            </h1>

            <p className="max-w-2xl text-[15.5px] leading-relaxed text-[var(--lui-fg-muted)] sm:text-[16.5px]">
              An affectUI-inspired shadcn component registry shared across{" "}
              <span className="font-medium text-[var(--lui-fg-secondary)]">codemdr</span>{" "}
              and{" "}
              <span className="font-medium text-[var(--lui-fg-secondary)]">oh-my-essay</span>.
              Layered micro-highlights, native Web Animations API morphing, and strict H5 compatibility—zero Framer Motion overhead.
            </p>
          </div>

          {/* Interactive Hero Micro-Interaction Strip */}
          <div className="rounded-[var(--lui-radius-card)] border border-[var(--lui-border)] bg-[var(--lui-surface)] p-5 sm:p-6 [box-shadow:var(--lui-shadow-elevated)]">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="primary"
                  loading={heroState === "running"}
                  loadingText="Morphing width..."
                  icon={heroState === "ready" ? <Check /> : <Sparkles />}
                  onClick={runHeroMorph}
                  data-testid="hero-morph-btn"
                >
                  {heroState === "ready" ? "Ready to ship" : "Try width morph"}
                </Button>

                <Badge
                  variant={heroState === "running" ? "warning" : "success"}
                  dot
                  pulse
                >
                  {heroState === "running" ? "Animating via WAAPI" : "60fps Native"}
                </Badge>

                <Tabs
                  value={heroTab}
                  onValueChange={setHeroTab}
                  variant="pill"
                  className="gap-0"
                >
                  <TabsList>
                    <TabsTrigger value="tactile">Tactile</TabsTrigger>
                    <TabsTrigger value="clean">Clean</TabsTrigger>
                    <TabsTrigger value="h5">H5 Safe</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              <div className="flex min-w-0 items-center gap-2 rounded-[var(--lui-radius-pill)] border border-[var(--lui-border)] bg-[var(--lui-code-bg)] py-1.5 pr-1.5 pl-4 lg:max-w-[440px]">
                <code className="truncate font-mono text-[12px] text-[var(--lui-fg-secondary)]">
                  {HERO_INSTALL_CMD}
                </code>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={copyInstallCommand}
                  icon={
                    cliCopied ? (
                      <Check className="text-[var(--lui-success-dot)]" />
                    ) : (
                      <Copy />
                    )
                  }
                  className="h-7 min-h-7 shrink-0 px-3 text-[12px]"
                  data-testid="hero-copy-btn"
                >
                  {cliCopied ? "Copied" : "Copy"}
                </Button>
              </div>
            </div>

            {/* Frosted Glass Capsule Spotlight */}
            <div className="site-glass-stage mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[var(--lui-radius-menu)] border border-[var(--lui-border)] px-4 py-3.5 sm:px-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  variant="glass"
                  size="sm"
                  icon={<Search />}
                  onClick={() => setHeroGlassOpen((prev) => !prev)}
                  data-testid="hero-glass-btn"
                >
                  {heroGlassOpen ? "搜索组件 · ⌘K" : "搜索"}
                </Button>
                <Button
                  variant="glass"
                  size="sm"
                  icon={<Sparkles />}
                  onClick={() => setHeroTab((prev) => (prev === "tactile" ? "clean" : "tactile"))}
                >
                  Glass Highlight
                </Button>
              </div>
              <span className="text-[12px] font-medium text-[var(--lui-fg-secondary)]">
                Apple iOS concentric radii · Translucent glass capsule with 14px blur &amp; rgba fallback
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--lui-border-subtle)] pt-3.5 text-[12.5px] text-[var(--lui-fg-muted)]">
              <span>
                {heroTab === "tactile" &&
                  "Micro-gradient primary surfaces, 1px hairline borders, and subtle top inner highlights."}
                {heroTab === "clean" &&
                  "Switch any Button or Card to variant=\"clean\" when a workflow demands flat quiet density."}
                {heroTab === "h5" &&
                  "Standard hex/rgba variables, 16px mobile input font sizing, 85vh/85svh bounds, and CJK IME Enter protection."}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11.5px] text-[var(--lui-fg-subtle)]">
                <Zap className="size-3" />
                Active brand: {brand === "neutral" ? "Neutral (#18181b)" : "Litchi Blue (#0075de)"}
              </span>
            </div>
          </div>
        </section>

        {/* 10 Core Component Showcases */}
        <div id="core-primitives" className="flex min-w-0 flex-col gap-14">
          <ShowcaseSection
            id="button"
            index="01"
            title="Button"
            description="Six full-pill capsule variants—including translucent glass highlight—with micro-gradient depth, shimmer loading, and WAAPI width morphing."
            registryItem="button"
            usageCode={USAGE_SNIPPETS.button}
          >
            <ButtonDemo />
          </ShowcaseSection>

          <ShowcaseSection
            id="card"
            index="02"
            title="Card"
            description="Three surface elevations—default, elevated, and clean—with full header, action, content, and footer composition."
            registryItem="card"
            usageCode={USAGE_SNIPPETS.card}
          >
            <CardDemo />
          </ShowcaseSection>

          <ShowcaseSection
            id="badge"
            index="03"
            title="Badge"
            description="Compact semantic status pills with optional dot and breathing pulse animation for live AI and background jobs."
            registryItem="badge"
            usageCode={USAGE_SNIPPETS.badge}
          >
            <BadgeDemo />
          </ShowcaseSection>

          <ShowcaseSection
            id="inputs"
            index="04"
            title="Input, Textarea & InputGroup"
            description="Hairline form controls with subtle inset depth, 16px mobile anti-zoom sizing, addon slots, and built-in CJK IME Enter protection."
            registryItem="input-group"
            usageCode={USAGE_SNIPPETS.inputs}
          >
            <InputsDemo />
          </ShowcaseSection>

          <ShowcaseSection
            id="tabs"
            index="05"
            title="Tabs"
            description="Radix Tabs enhanced with a useLayoutEffect-measured active indicator that glides cleanly across pill and underline styles."
            registryItem="tabs"
            usageCode={USAGE_SNIPPETS.tabs}
          >
            <TabsDemo />
          </ShowcaseSection>

          <ShowcaseSection
            id="dialog"
            index="06"
            title="Dialog"
            description="Accessible modal overlay with frosted backdrop, deep layered elevation, and safe 85vh/85svh viewport bounding."
            registryItem="dialog"
            usageCode={USAGE_SNIPPETS.dialog}
          >
            <DialogDemo />
          </ShowcaseSection>

          <ShowcaseSection
            id="sheet"
            index="07"
            title="Sheet"
            description="Four-directional drawer built on Radix Dialog, featuring safe-area-inset-bottom padding and handle ergonomics for mobile H5."
            registryItem="sheet"
            usageCode={USAGE_SNIPPETS.sheet}
          >
            <SheetDemo />
          </ShowcaseSection>

          <ShowcaseSection
            id="dropdown-menu"
            index="08"
            title="DropdownMenu"
            description="Floating action menu with hairline popover framing, keyboard shortcuts, checkbox & radio groups, submenus, and destructive items."
            registryItem="dropdown-menu"
            usageCode={USAGE_SNIPPETS.dropdownMenu}
          >
            <DropdownMenuDemo />
          </ShowcaseSection>

          <ShowcaseSection
            id="tooltip"
            index="09"
            title="Tooltip"
            description="High-contrast compact tooltip capsules built on Radix Tooltip with crisp directional micro-motion."
            registryItem="tooltip"
            usageCode={USAGE_SNIPPETS.tooltip}
          >
            <TooltipDemo />
          </ShowcaseSection>

          <ShowcaseSection
            id="code-block"
            index="10"
            title="CodeBlock"
            description="Structured monospace surface with header bar, optional line numbers, gradient-masked collapse toggle, and morphing Copy button."
            registryItem="code-block"
            usageCode={USAGE_SNIPPETS.codeBlock}
          >
            <CodeBlockDemo />
          </ShowcaseSection>
        </div>
        <AiShowcase />
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--lui-border)] bg-[var(--lui-surface)]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-[13px] text-[var(--lui-fg-muted)] sm:flex-row sm:items-center sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[var(--lui-fg)]">Litchi UI</span>
            <span>·</span>
            <span>10 core groups · 7 AI groups</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={`${import.meta.env.BASE_URL}r/registry.json`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-[var(--lui-fg)]"
            >
              <span>registry.json</span>
              <ArrowUpRight className="size-3.5" />
            </a>
            <a
              href={`${import.meta.env.BASE_URL}llms.txt`}
              className="inline-flex items-center gap-1 transition-colors hover:text-[var(--lui-fg)]"
            >
              <span>llms.txt</span>
              <ArrowUpRight className="size-3.5" />
            </a>
            <a
              href="https://github.com/litchiessay/litchi-ui"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-[var(--lui-fg)]"
            >
              <span>GitHub</span>
              <ArrowUpRight className="size-3.5" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
