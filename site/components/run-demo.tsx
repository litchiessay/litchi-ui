import * as React from "react"
import { ArrowLeftRight, Braces, FileCode2, FileSearch, Terminal } from "lucide-react"

import type { ApprovalCardProps } from "@/ai/approval-card"
import type { DecisionItem } from "@/ai/decision-inbox"
import type { RecentRun } from "@/blocks/ai-chat-overview"
import type { AiChatProgressProps } from "@/blocks/ai-chat-progress"
import { AiChatRun } from "@/blocks/ai-chat-run"
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { modelGroups } from "@site/components/ai-demos"
import { codeSources, passages } from "@site/components/ai-workflow-demos"
import { Account, AccountAvatar, Brand, BrandIcon, RailAction, essayAnswer, essayTools, recentRuns, useFollowUp, type PreviewProps } from "./block-demos"

const codeRuns = [
  { id: "types", title: "索引组件依赖", status: "running", meta: "12/26 · 1.4s", icon: <Braces /> },
  { id: "ime", title: "追踪 Enter 事件", status: "attention", meta: "待审批", icon: <Terminal /> },
  { id: "build", title: "检查构建入口", status: "done", meta: "已完成", icon: <FileCode2 /> },
] satisfies (RecentRun & { icon: React.ReactNode })[]

const decisions: DecisionItem[] = [
  { id: "review", title: "保存这条评语？", detail: "把两处动作描写和修改建议加入《河边散步》的批注。", primaryLabel: "保存批注", secondaryLabel: "跳过" },
  { id: "excerpt", title: "加入课堂讲评？", detail: "仅收录第 1、3 段，隐去学生姓名。", primaryLabel: "加入讲评", secondaryLabel: "仅自己看" },
]

const codeTools = {
  durationMs: 1400,
  calls: [
    { id: "search", name: "find_handler", summary: "查找 Enter", icon: <FileSearch />, status: "success",
      args: { term: "onEnterPress", limit: 20 }, result: { file: "chat-composer.tsx" } },
    { id: "read", name: "read_hook", summary: "分析组合输入", icon: <Braces />, status: "success",
      args: { path: "lib/use-ime-composition.ts" }, result: { guardMs: 32, shiftNewline: true, error: null } },
    { id: "trace", name: "trace_call", summary: "追踪提交路径", icon: <Terminal />, status: "success",
      args: { fn: "submit" }, result: { calls: ["onSubmit"] } },
  ],
} satisfies AiChatProgressProps["tools"]

const codeAnswer = {
  sources: codeSources.slice(0, 2),
  segments: [
    "按下 Shift + Enter 时，处理函数提前返回，浏览器保留换行。", { sourceId: "shift" },
    "\n\n普通回车还要通过输入法检查。选词期间、键码为 229 或选词结束后 32ms 内，都不会提交。", { sourceId: "ime" },
  ],
}

const prompts: Record<string, string> = {
  river: "读一读《河边散步》，找出心情转变的地方，给学生留一条具体的修改建议。",
  ime: "帮我追踪 ChatComposer 的回车事件。为什么用中文输入法选词时不会误发消息？",
  batch: "检查七（2）班这批作文，重点看动作描写。",
  types: "索引组件的输入事件依赖，从 ChatComposer 开始。",
  lesson: "用《河边散步》准备一段关于动作描写的讲评。",
  build: "检查构建入口中 ChatComposer 对输入法处理函数的引用。",
}

const statusLabels = { running: "运行中", attention: "待确认", done: "已完成", idle: "未开始" }

export function RunDemo({ embedded }: PreviewProps) {
  const frame = React.useRef<HTMLDivElement>(null)
  const [desktopSidebarOpen, setDesktopSidebarOpen] = React.useState(true)
  const [scene, setScene] = React.useState("essay")
  const code = scene === "code"
  const [current, setCurrent] = React.useState(1)
  const [answered, setAnswered] = React.useState<string[]>([])
  const [approval, setApproval] = React.useState<ApprovalCardProps["status"]>("pending")
  const [stopped, setStopped] = React.useState<string[]>([])
  const [model, setModel] = React.useState("reasoning")
  const reviewed = code ? approval !== "pending" : answered.length === decisions.length
  const runs = (code ? codeRuns : recentRuns).map((run) => {
    if (run.status === "attention" && reviewed) return { ...run, status: "done" as const, meta: "已处理" }
    if (stopped.includes(run.id)) return { ...run, status: "idle" as const, meta: "已停止" }
    return run
  })
  const run = runs[current]
  const waiting = run.status === "attention"
  const running = run.status === "running"
  const nav = runs.map((item, index) => ({
    id: item.id, label: item.title, active: index === current, status: item.status, meta: item.meta,
    icon: item.icon, onSelect: () => setCurrent(index),
  }))
  function selectScene(next: string) {
    setCurrent(1)
    setScene(next)
  }
  const selector = (
    <Tabs value={scene} onValueChange={selectScene}>
      <TabsList aria-label="Workspace example">
        <TabsTrigger value="essay">oh-my-essay</TabsTrigger>
        <TabsTrigger value="code">codemdr</TabsTrigger>
      </TabsList>
    </Tabs>
  )
  const railSelector = (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <RailAction aria-label="切换工作区"><ArrowLeftRight aria-hidden="true" /></RailAction>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent side="right" sideOffset={8}>切换工作区</TooltipContent>
      </Tooltip>
      <DropdownMenuContent side="right" sideOffset={8} align="start">
        <DropdownMenuRadioGroup value={scene} onValueChange={selectScene}>
          <DropdownMenuRadioItem value="essay">oh-my-essay</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="code">codemdr</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  const workspace = (
    <RunWorkspace
      key={run.id}
      code={code}
      run={run}
      shell={{
        embedded,
        brand: <Brand>{code ? "codemdr" : "荔枝爱学"}</Brand>,
        brandIcon: <BrandIcon />,
        sidebarHeader: selector,
        sidebarRailHeader: railSelector,
        sidebarFooter: <Account code={code} />,
        sidebarRailFooter: <AccountAvatar code={code} />,
        defaultSidebarOpen: desktopSidebarOpen,
        onSidebarOpenChange: (open) => {
          // Keep the docked preference across run remounts without reading it from the Sheet.
          if (frame.current?.querySelector('[data-slot="sidebar"]')) setDesktopSidebarOpen(open)
        },
        navGroups: [
          { id: "today", label: "今天", items: [nav[1], nav[0]] },
          { id: "previous", label: "昨天", items: [nav[2]] },
        ],
        title: run.title,
        status: { variant: waiting ? "warning" : "secondary", dot: true, pulse: running, children: run.meta === "已停止" ? run.meta : statusLabels[run.status] },
        modelPicker: { groups: modelGroups, value: model, onValueChange: setModel },
        inspectorTitle: "Inspector",
        decisionsLabel: code ? "审批" : "待决",
        sourcesLabel: "引用溯源",
        inbox: !code && current === 1 ? {
          decisions: decisions.filter((item) => !answered.includes(item.id)),
          pendingLabel: (count) => `${count} 项待确认`,
          emptyTitle: "评语处理完毕",
          onDecide: (item) => setAnswered((prev) => [...prev, item.id]),
        } : undefined,
        approval: code && current === 1 ? {
          title: "保存调用链笔记？", metadata: "notes/enter.md", status: approval, risk: "low",
          description: "把输入法保护条件和两处源码位置写入工作区。",
          details: [{ label: "项目", value: "codemdr" }, { label: "写入", value: "1 个 Markdown 文件" }],
          onApprove: () => setApproval("approved"), onReject: () => setApproval("rejected"),
        } : undefined,
        renderExcerpt: (source) => code
          ? <code className="lui-text-caption">{codeSources.find((item) => item.id === source.id)?.code}</code>
          : passages[source.id],
      }}
      stop={() => setStopped((prev) => [...prev, run.id])}
    />
  )
  return <div ref={frame} className={embedded ? "h-full" : undefined}>{workspace}</div>
}

function RunWorkspace({ shell, run, code, stop }: {
  shell: Omit<React.ComponentProps<typeof AiChatRun>, "progress">
  run: RecentRun
  code: boolean
  stop: () => void
}) {
  const followUp = useFollowUp(code ? "可以用拼音输入后按 Enter 选词，再按一次 Enter，确认只提交一次。" : "让学生先圈出“跑”和“停”，再读一遍这两句话，比较语速。")
  const batch = run.status === "running" || run.status === "idle"
  const done = run.status === "done"
  return (
    <AiChatRun
      {...shell}
      progress={{
        ...followUp,
        prompt: prompts[run.id],
        streaming: run.status === "running", onStop: stop,
        thinking: {
          status: "done", label: code ? "已定位事件入口 · 0.8s" : "已读完全文 · 0.8s",
          children: code ? "从文本框的 onKeyDown 追踪到组合输入保护。" : "对照首段和第三段，比较动作与叙事节奏。",
        },
        plan: {
          title: code ? "源码分析" : "作文批改",
          steps: [
            { id: "read", title: code ? "定位输入组件" : "识别段落与结构", status: "completed", durationMs: 820 },
            { id: "analyze", title: code ? "追踪事件处理函数" : "标记关键动作",
              status: batch ? run.status === "idle" ? "waiting" : "running" : "completed",
              progress: batch ? { current: 12, total: 26 } : undefined, durationMs: 1400 },
            { id: "save", title: code ? "保存调用链笔记" : "确认讲评建议", status: done ? "completed" : batch ? "pending" : "waiting",
              meta: done ? "已处理" : batch ? null : "等待确认" },
          ],
        },
        tools: code ? codeTools : essayTools,
        answer: code ? codeAnswer : essayAnswer,
      }}
    />
  )
}
