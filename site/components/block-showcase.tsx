import { Heading, Text } from "@/components/ui/typography"
import { OverviewDemo, ProgressDemo, ShellDemo } from "@site/components/block-demos"
import { RunDemo } from "@site/components/run-demo"
import { ShowcaseSection } from "@site/components/showcase-card"

export const BLOCKS = [
  {
    id: "app-shell-flat",
    label: "AppShellFlat",
    description: "Switch tasks from the full sidebar or 60px icon rail. Open the inspector for details.",
    Demo: ShellDemo,
    code: `import { useState } from "react"
import { FileText, NotebookPen, PanelLeft } from "lucide-react"
import { AppShellFlat } from "@/components/ui/app-shell-flat"

export function Example() {
  const [page, setPage] = useState("Drafts")
  return (
    <AppShellFlat
      brand="Workspace"
      brandIcon={<PanelLeft aria-hidden="true" size={18} />}
      headerLeft={page}
      navGroups={[{
        id: "work", label: "Library",
        items: [{ label: "Drafts", icon: <NotebookPen /> }, { label: "Reviews", icon: <FileText /> }].map((item) => ({
          ...item, id: item.label, active: page === item.label, onSelect: () => setPage(item.label),
        })),
      }]}
      inspector={<p>Details for {page}</p>}
    >
      <h1 className="lui-text-page">{page}</h1>
    </AppShellFlat>
  )
}`,
  },
  {
    id: "ai-chat-overview",
    label: "AiChatOverview",
    description: "Pick a starter or a model, attach a file and send a draft. Open a recent run to resume.",
    Demo: OverviewDemo,
    code: `import { AiChatOverview } from "@/components/ui/ai-chat-overview"

export function Example() {
  return (
    <AiChatOverview
      title="今天想做什么？"
      modelPicker={{ defaultValue: "fast", groups: [
        { label: "Writing", models: [{ id: "fast", label: "Fast" }] },
      ] }}
      starters={[{ id: "review", label: "批改作文", prompt: "请批改这篇作文。" }]}
      recentRuns={[{ id: "draft", title: "河边散步", status: "running", meta: "12/26 · 1.4s" }]}
      onSelectRun={(run) => console.log(run.id)}
      onSubmit={(prompt) => console.log(prompt)}
    />
  )
}`,
  },
  {
    id: "ai-chat-progress",
    label: "AiChatProgress",
    description: "Replay a batch review, stop it mid-step or expand a tool to inspect its JSON.",
    Demo: ProgressDemo,
    code: `import { AiChatProgress } from "@/components/ui/ai-chat-progress"

export function Example({ stop }: { stop: () => void }) {
  return (
    <AiChatProgress
      prompt="请批改这批作文。"
      stage="正在批改"
      thinking={{ status: "done", durationMs: 800 }}
      plan={{ title: "批量批改", steps: [{
        id: "review", title: "逐篇批改", status: "running",
        progress: { current: 12, total: 26 }, durationMs: 1400,
      }] }}
      tools={{ calls: [{ id: "read", name: "read_drafts", status: "success", result: { count: 26 } }] }}
      streaming
      onStop={stop}
      onSubmit={(text) => console.log(text)}
    />
  )
}`,
  },
  {
    id: "ai-chat-run",
    label: "AiChatRun",
    description: "Switch workspaces, select a numbered citation and review a decision in the inspector.",
    Demo: RunDemo,
    code: `import { useState } from "react"
import { AiChatRun } from "@/components/ui/ai-chat-run"

export function Example() {
  const [status, setStatus] = useState<"pending" | "approved" | "rejected">("pending")
  return (
    <AiChatRun
      title="河边散步"
      brand="Writing"
      navGroups={[{ id: "today", items: [{ id: "draft", label: "河边散步", active: true }] }]}
      progress={{
        prompt: "找出动作描写。",
        answer: {
          segments: ["这里写出了急切的心情。", { sourceId: "start" }],
          sources: [{ id: "start", index: 1, label: "第1段", excerpt: "我三步并作两步跑上桥。" }],
        },
        onSubmit: (text) => console.log(text),
      }}
      approval={{
        title: "保存评语？", status,
        onApprove: () => setStatus("approved"), onReject: () => setStatus("rejected"),
      }}
    />
  )
}`,
  },
] as const

export function BlockShowcase({ theme, brand }: { theme: string; brand: string }) {
  return (
    <section id="blocks" aria-labelledby="blocks-title" className="flex min-w-0 flex-col gap-10 sm:gap-14">
      <div className="flex flex-col gap-2 border-t border-[var(--lui-border)] pt-9 sm:pt-12">
        <Heading as="h2" level="display" id="blocks-title">Blocks ({BLOCKS.length})</Heading>
        <Text tone="muted">Try a complete workspace with local sample data. Files and decisions stay in this preview.</Text>
      </div>
      {BLOCKS.map(({ id, label, description, Demo, code }) => (
        <ShowcaseSection
          key={id}
          id={id}
          title={label}
          description={description}
          registryItem={id}
          usageCode={code}
          headingLevel={3}
          previewUrl={`?block=${id}&theme=${theme}&brand=${brand}`}
        >
          <div className="h-[min(74vh,740px)] min-h-[480px] overflow-hidden rounded-[var(--lui-radius-card)] border border-[var(--lui-border)] md:h-[800px]">
            <Demo embedded />
          </div>
        </ShowcaseSection>
      ))}
    </section>
  )
}
