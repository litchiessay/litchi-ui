import * as React from "react"
import {
  ArrowLeft, BookOpenText, ClipboardCheck, FileSearch, Files, ListChecks,
  NotebookPen, PenLine, Plus, RotateCcw, ScanText, Square, SquarePen,
} from "lucide-react"

import { Attachment } from "@/ai/attachment"
import { Message, MessageContent } from "@/ai/message"
import { ModelPicker } from "@/ai/model-picker"
import { AiChatOverview, type RecentRun } from "@/blocks/ai-chat-overview"
import { AiChatProgress, type AiChatProgressProps } from "@/blocks/ai-chat-progress"
import { AppShellFlat } from "@/blocks/app-shell-flat"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Heading, Text } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import { modelGroups } from "@site/components/ai-demos"
import { essaySources } from "@site/components/ai-workflow-demos"

export interface PreviewProps { embedded: boolean }

const starters = [
  { id: "review", label: "批改作文", icon: <PenLine />, prompt: "请按七年级记叙文标准批改这篇作文，标出两处可以改进的细节。" },
  { id: "compare", label: "对比两稿", icon: <Files />, prompt: "对比初稿和修改稿，看看哪一处改动最能突出人物的变化。" },
  { id: "lesson", label: "准备讲评", icon: <BookOpenText />, prompt: "整理这次作文中的共性问题，设计一节 15 分钟的讲评课。" },
]

export const recentRuns = [
  { id: "batch", title: "七（2）班 · 记叙文批改", status: "running", meta: "12/26 · 1.4s", icon: <ScanText /> },
  { id: "river", title: "《河边散步》点评", status: "attention", meta: "待确认", icon: <PenLine /> },
  { id: "lesson", title: "动作描写讲评课", status: "done", meta: "已完成", icon: <BookOpenText /> },
] satisfies (RecentRun & { icon: React.ReactNode })[]

export const essayAnswer = {
  sources: essaySources.slice(0, 2),
  segments: [
    "开头的“三步并作两步”写出了赶路的急切。", { sourceId: "start" },
    " 到了桥边，“数着一圈圈波纹”让节奏慢下来。", { sourceId: "pause" },
    "\n\n建议保留这两处动作，再补一句外婆走到身边时的反应，让读者看见你为什么愿意慢下来。",
  ],
}

export const essayTools = {
  durationMs: 1400,
  calls: [
    { id: "read", name: "read_essays", summary: "读取作文与段落", icon: <ScanText />, status: "success",
      args: { folder: "七（2）班", count: 26, includeNotes: false, cursor: null }, result: { drafts: 26, pages: 38 } },
    { id: "check", name: "match_rubric", summary: "匹配记叙文标准", icon: <FileSearch />, status: "success",
      args: { genre: "记叙文", grade: 7 }, result: { criteria: ["内容", "结构", "表达"] } },
    { id: "locate", name: "find_evidence", summary: "定位原文依据", icon: <ClipboardCheck />, status: "success",
      args: { title: "河边散步" }, result: { paragraphs: [1, 3] } },
  ],
} satisfies AiChatProgressProps["tools"]

export function BrandIcon() {
  return (
    <span aria-hidden="true" className="lui-btn-primary grid size-8 shrink-0 place-items-center rounded-[10px]">
      <span className="size-3 rounded-full border-2 border-current" />
    </span>
  )
}

export function Brand({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BrandIcon />
      <Heading as="div" className="whitespace-nowrap">{children}</Heading>
    </>
  )
}

export function AccountAvatar({ code = false }: { code?: boolean }) {
  return (
    <span role="img" aria-label={code ? "Yun Xu" : "林老师"} className="lui-text-caption grid size-8 shrink-0 place-items-center rounded-full bg-[var(--lui-surface-active)]">
      {code ? "YX" : "林"}
    </span>
  )
}

export function Account({ code = false }: { code?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span aria-hidden="true"><AccountAvatar code={code} /></span>
      <div>
        <Text>{code ? "Yun Xu" : "林老师"}</Text>
        <Text variant="caption" tone="muted">{code ? "Personal workspace" : "七年级语文组"}</Text>
      </div>
    </div>
  )
}

export function RailAction({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "lui-focus-ring grid size-[36px] cursor-pointer place-items-center rounded-[12px] border border-[var(--lui-border)]",
        "bg-[var(--lui-surface-elevated)] text-[var(--lui-fg-muted)] hover:bg-[var(--lui-surface-hover)] hover:text-[var(--lui-fg)]",
        "transition-colors motion-reduce:transition-none [&_svg]:size-[18px]",
        className
      )}
      {...props}
    />
  )
}

function useAttachment() {
  const input = React.useRef<HTMLInputElement>(null)
  const [file, setFile] = React.useState<File>()
  return {
    file,
    clear: () => setFile(undefined),
    open: () => input.current?.click(),
    input: <input
      type="file"
      hidden
      ref={input}
      onChange={(event) => {
        setFile(event.target.files?.[0])
        event.target.value = ""
      }}
    />,
    attachments: file && <Attachment name={file.name} size={file.size} status="done" onRemove={() => setFile(undefined)} />,
  }
}

export function useFollowUp(reply: string, showModel = false) {
  const attachment = useAttachment()
  const [messages, setMessages] = React.useState<string[]>([])
  const last = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    const feed = last.current?.closest('[data-slot="progress-feed"]')
    if (feed && messages.length) feed.scrollTop = feed.scrollHeight
  }, [messages])
  return {
    composer: {
      placeholder: "继续提问…",
      attachments: attachment.attachments,
      allowEmptySubmit: !!attachment.file,
      toolbarStart: (
        <>
          {attachment.input}
          <Button variant="ghost" size="sm" aria-label="Add attachment" icon={<Plus />} onClick={attachment.open} />
          {showModel && <ModelPicker variant="ghost" defaultValue="reasoning" groups={modelGroups} />}
        </>
      ),
    },
    onSubmit: (text: string) => {
      const prompt = [attachment.file?.name, text].filter(Boolean).join("\n")
      setMessages((prev) => [...prev, prompt])
      attachment.clear()
    },
    children: messages.map((text, index) => (
      <React.Fragment key={index}>
        <Message role="user"><MessageContent>{text}</MessageContent></Message>
        <Message role="assistant"><MessageContent ref={last}>{reply}</MessageContent></Message>
      </React.Fragment>
    )),
  }
}

function Welcome({ embedded, showInspector = false }: PreviewProps & { showInspector?: boolean }) {
  const [selected, setSelected] = React.useState<RecentRun>()
  const [model, setModel] = React.useState("reasoning")
  const [draft, setDraft] = React.useState("")
  const attachment = useAttachment()
  const welcome = selected ? (
    <OpenedRun key={selected.id} embedded run={selected} back={() => setSelected(undefined)} />
  ) : (
    <AiChatOverview
      embedded
      title="林老师，今天想做什么？"
      description="上传学生习作，或从上次的讲评继续。"
      starters={starters}
      recentRuns={recentRuns}
      recentTitle="近期任务"
      onSelectRun={setSelected}
      modelPicker={{ value: model, onValueChange: setModel, groups: modelGroups }}
      composer={{
        value: draft, onValueChange: setDraft, placeholder: "描述任务，或添加作文文件…",
        attachments: attachment.attachments, allowEmptySubmit: !!attachment.file, toolbarStart: attachment.input,
      }}
      onAttach={attachment.open}
      onSubmit={(value) => {
        setSelected({ id: "draft", title: [attachment.file?.name, value].filter(Boolean).join("\n"), status: "idle" })
        setDraft("")
        attachment.clear()
      }}
    />
  )
  return (
    <AppShellFlat
      embedded={embedded}
      brand={<Brand>荔枝爱学</Brand>}
      brandIcon={<BrandIcon />}
      sidebarRailHeader={
        <Tooltip>
          <TooltipTrigger asChild>
            <RailAction aria-label="新建对话" onClick={() => setSelected(undefined)}><Plus aria-hidden="true" /></RailAction>
          </TooltipTrigger>
          <TooltipContent side="right" sideOffset={8}>新建对话</TooltipContent>
        </Tooltip>
      }
      navGroups={[
        { id: "home", items: [
          { id: "new", label: "新对话", icon: <SquarePen />, active: !selected, onSelect: () => setSelected(undefined) },
          { id: "drafts", label: "作文草稿", icon: <NotebookPen />, active: selected?.id === "drafts",
            onSelect: () => setSelected({ id: "drafts", title: "作文草稿", status: "idle" }) },
        ] },
        { id: "recent", label: "最近使用", items: recentRuns.map((run) => ({
          id: run.id, label: run.title, icon: run.icon, status: run.status, meta: run.meta,
          active: selected?.id === run.id, onSelect: () => setSelected(run),
        })) },
      ]}
      sidebarFooter={<Account />}
      sidebarRailFooter={<AccountAvatar />}
      headerLeft={<Heading as="div" className="truncate">{selected?.title ?? (showInspector ? "工作台" : "新对话")}</Heading>}
      inspector={showInspector && (
        <div className="flex flex-col gap-5 px-1">
          <Text variant="meta" tone="muted">任务详情</Text>
          <Heading className="[overflow-wrap:anywhere]">{selected?.title ?? "七年级记叙文"}</Heading>
          <Text tone="secondary">{selected?.meta ?? "班级共 26 篇习作，12 篇已批改，1 篇等待确认评语。"}</Text>
          <Text variant="meta" tone="muted">当前模型 · {modelGroups.flatMap((group) => group.models).find((item) => item.id === model)?.label}</Text>
        </div>
      )}
    >
      {welcome}
    </AppShellFlat>
  )
}

export function ShellDemo(props: PreviewProps) {
  return <Welcome {...props} showInspector />
}

export function OverviewDemo(props: PreviewProps) {
  return <Welcome {...props} />
}

function OpenedRun({ embedded, run, back }: PreviewProps & { run: RecentRun; back: () => void }) {
  const followUp = useFollowUp("可以从人物动作入手，找出前后节奏发生变化的两个句子。", true)
  const summaries: Record<string, string> = {
    batch: "已读完 26 篇作文，前 12 篇已经批改。下面是《河边散步》的批注。",
    lesson: "先读一遍原句，再删去动作重新朗读。请同学说说哪一句让人感到着急，哪一句使节奏慢下来。",
    drafts: "《河边散步》的讲评草稿保留了两处原文依据。",
  }
  return (
    <AiChatProgress
      {...followUp}
      embedded={embedded}
      stage={<Button size="sm" variant="ghost" icon={<ArrowLeft />} onClick={back}>返回首页</Button>}
      prompt={run.title}
      thinking={{ status: "done", label: run.meta ?? "已接收任务" }}
      answer={run.id === "draft" ? {
        segments: ["这是本地演示。以下是《河边散步》的讲评示例。\n\n", ...essayAnswer.segments], sources: essayAnswer.sources,
      } : { ...essayAnswer, segments: [summaries[run.id] ? summaries[run.id] + "\n\n" : "", ...essayAnswer.segments] }}
    />
  )
}

const total = 26
const end = 39

export function ProgressDemo({ embedded }: PreviewProps) {
  // The initial frame is a reviewable snapshot. Replay drives the same data from the beginning.
  const [tick, setTick] = React.useState(20)
  const [playing, setPlaying] = React.useState(false)
  const [paused, setPaused] = React.useState(false)
  const followUp = useFollowUp("建议把“我很着急”换成“连书包带滑到胳膊上也顾不上拉”，让动作说话。", true)
  React.useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => setTick((value) => Math.min(end, value + 1)), 120)
    return () => window.clearInterval(timer)
  }, [playing])
  React.useEffect(() => { if (tick >= end) setPlaying(false) }, [tick])
  const done = tick >= end
  const current = Math.max(0, Math.min(tick - 8, total))
  const reading = tick < 8
  const grading = current < total
  const live = !paused && !done
  const stop = () => { setPlaying(false); setPaused(true) }
  const phase = paused ? "已停止" : done ? "批改完成" : reading ? "读取作文" : grading ? "逐篇批改" : "整理讲评"
  const active = paused ? "waiting" : "running"
  return (
    <AiChatProgress
      {...followUp}
      embedded={embedded}
      prompt="批改七（2）班的 26 篇记叙文，选一篇示范如何用动作写出心情的变化。"
      stage={<span className="inline-flex items-center gap-2"><ListChecks aria-hidden="true" className="size-4" />{phase}</span>}
      controls={
        <>
          <Button variant="ghost" size="sm" icon={<RotateCcw />} onClick={() => {
            setTick(0)
            setPlaying(true)
            setPaused(false)
          }}>Replay</Button>
          {live && <Button variant="secondary" size="sm" icon={<Square />} onClick={stop}>Stop</Button>}
        </>
      }
      streaming={live}
      onStop={stop}
      thinking={{
        status: reading && live ? "thinking" : "done",
        phases: ["正在读取作文…", "正在匹配评分标准…", "正在定位关键段落…"],
        phaseIntervalMs: 300, label: reading ? "已暂停读取" : "已梳理评分标准",
        children: "重点看动作是否具体，前后两处细节是否写出了心情的变化。",
      }}
      plan={{
        title: "七（2）班 · 记叙文批改",
        steps: [
          { id: "read", title: "识别并分段", status: reading ? active : "completed", durationMs: reading ? tick * 120 : 960 },
          { id: "grade", title: "逐篇评分与批注", progress: { current, total },
            status: reading ? "pending" : grading ? active : "completed", durationMs: current * 120 },
          { id: "report", title: "整理班级讲评", status: done ? "completed" : grading ? "pending" : active,
            durationMs: Math.max(0, tick - 34) * 120 },
        ],
      }}
      tools={reading ? undefined : essayTools}
      answer={current >= 12 ? essayAnswer : undefined}
    />
  )
}
