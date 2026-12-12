import * as React from "react"
import { RotateCcw } from "lucide-react"

import { AgentPlan, type AgentPlanStep } from "@/ai/agent-plan"
import composerCode from "@/ai/chat-composer.tsx?raw"
import { CitedAnswer, type CitedSource } from "@/ai/cited-answer"
import { DecisionInbox, type DecisionItem } from "@/ai/decision-inbox"
import { ActionBar } from "@/components/ui/action-bar"
import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/ui/code-block"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import imeCode from "@/lib/use-ime-composition.ts?raw"

const essayCount = 26
const grading = [
  { id: "upload", title: "作文上传", durationMs: 1800 },
  { id: "ocr", title: "OCR 识别与分段", durationMs: 2400 },
  { id: "score", title: "逐篇评分与批注", durationMs: 3200 },
  { id: "report", title: "生成班级讲评摘要", durationMs: 2000 },
].map((step) => ({ ...step, total: essayCount }))

const trace = [
  { id: "composer", title: "Locate composer", total: 6, durationMs: 650 },
  { id: "handler", title: "Find Enter handler", total: 9, durationMs: 920 },
  { id: "ime", title: "Check IME input", total: 16, durationMs: 1650 },
  { id: "summary", title: "Explain send logic", total: 8, durationMs: 850 },
]

export function AgentPlanDemo() {
  return (
    <Tabs defaultValue="essay" className="mx-auto w-full max-w-[560px] gap-5">
      <TabsList aria-label="Plan example">
        <TabsTrigger value="essay">作文批改</TabsTrigger>
        <TabsTrigger value="code">Code trace</TabsTrigger>
      </TabsList>
      <TabsContent value="essay"><PlanExample scenario="essay" /></TabsContent>
      <TabsContent value="code"><PlanExample scenario="code" /></TabsContent>
    </Tabs>
  )
}

function PlanExample({ scenario }: { scenario: "essay" | "code" }) {
  const batch = scenario === "essay"
  const plan = batch ? grading : trace
  const preview = batch
    ? { index: 0, current: 12, durationMs: 1400 }
    : { index: 2, current: 8, durationMs: 800 }
  const [run, setRun] = React.useState<{
    index: number
    current: number
    status: "preview" | "running" | "error" | "done"
    startedAt?: number
    durationMs?: number
  }>({ ...preview, status: "preview" })

  function start(index: number, current = 0, elapsed = 0) {
    setRun({ index, current, status: "running", startedAt: Date.now() - elapsed })
  }

  function interrupt() {
    const durationMs = run.startedAt === undefined
      ? preview.durationMs
      : Math.min(Date.now() - run.startedAt, plan[run.index].durationMs)
    setRun({ ...(run.status === "done" ? preview : run), status: "error", durationMs })
  }

  React.useEffect(() => {
    if (run.status !== "running" || run.startedAt === undefined) return
    const { total, durationMs } = plan[run.index]
    const remaining = total - run.current
    // Pace the remaining counts against the live clock, then let the final fill settle.
    const delay = remaining ? (run.startedAt + durationMs - Date.now()) / remaining : 180
    const timer = window.setTimeout(() => {
      if (remaining) {
        setRun({ ...run, current: run.current + 1 })
        return
      }
      const next = run.index + 1
      if (next < plan.length) start(next)
      else setRun({ index: next, current: 0, status: "done" })
    }, delay)
    return () => window.clearTimeout(timer)
  }, [plan, run])

  const steps = plan.map<AgentPlanStep>(({ total, ...step }, index) => {
    if (index > run.index) return { ...step, status: "pending" }
    const progress = { current: index < run.index ? total : run.current, total }
    if (index < run.index) return { ...step, status: "completed", progress }
    if (run.status === "error") {
      return {
        ...step,
        status: "error",
        progress,
        durationMs: run.durationMs,
        error: batch ? "连接中断，已保留进度。" : "The source file timed out.",
        onRetry: () => start(index, run.current, run.durationMs),
      }
    }
    return {
      ...step,
      status: "running",
      progress,
      startedAt: run.startedAt,
      durationMs: run.current === total ? step.durationMs : run.durationMs,
      detail: step.id === "ime" ? "Following the key event through useImeComposition." : undefined,
    }
  })

  return (
    <AgentPlan
      title={batch ? "批量批改作文" : "Trace the Enter key"}
      subtitle={batch ? `七年级（2）班 · 《河边散步》 · ${essayCount} 篇` : "codemdr · registry/ai/chat-composer.tsx"}
      steps={steps}
      footer={
        <ActionBar compact>
          <Button size="sm" variant="secondary" onClick={() => start(0)} disabled={run.status === "running"}>Run plan</Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={interrupt}
            disabled={run.status === "error"}
          >
            Simulate error
          </Button>
        </ActionBar>
      }
    />
  )
}

export const essaySources: CitedSource[] = [
  { id: "start", index: 1, label: "第1段", title: "《河边散步》第1段 · 开头", excerpt: "我三步并作两步跑上桥，连书包带滑到胳膊上也顾不上拉。" },
  { id: "pause", index: 2, label: "第3段", title: "《河边散步》第3段 · 转折", excerpt: "我停在桥边，数着一圈圈波纹，看它们慢慢碰到岸边的石头。" },
  { id: "end", index: 3, label: "第5段", title: "《河边散步》第5段 · 照应", excerpt: "回去的路还是那么长，我却一步一步慢慢地走。" },
]

export const codeSources = [
  { id: "shift", index: 1, label: "Newline", start: 72, end: 74, excerpt: "if (allowShiftNewline && event.shiftKey) { … }" },
  { id: "ime", index: 2, label: "IME", start: 76, end: 90, excerpt: "isComposingRef.current || nativeEvent.isComposing || nativeEvent.keyCode === 229 || justEndedComposition" },
  { id: "submit", index: 3, label: "Submit", start: 94, end: 98, excerpt: "onSubmit(trimmed)" },
].map(({ start, end, ...source }) => {
  const composer = source.id === "submit"
  const path = composer ? "registry/ai/chat-composer.tsx" : "registry/lib/use-ime-composition.ts"
  const lines = (composer ? composerCode : imeCode).split("\n").slice(start - 1, end)
  return { ...source, title: `${path}:${start}–${end}`, code: lines.join("\n") }
})

export const passages: Record<string, string> = {
  start: "放学铃一响，我就冲出了校门。我三步并作两步跑上桥，连书包带滑到胳膊上也顾不上拉。外婆又要等急了。",
  pause: "一颗小石子落进了水里。我停在桥边，数着一圈圈波纹，看它们慢慢碰到岸边的石头。最后一圈消失的时候，外婆也走到了我身边。",
  end: "外婆牵起我的手。回去的路还是那么长，我却一步一步慢慢地走。走到巷口，她的手心已经暖和了。",
}

export function CitedAnswerDemo() {
  const [preview, setPreview] = React.useState<{ source: CitedSource; text: string; code?: boolean }>()

  return (
    <Tabs defaultValue="essay" className="mx-auto w-full max-w-[560px] gap-5">
      <TabsList aria-label="Answer example">
        <TabsTrigger value="essay">作文点评</TabsTrigger>
        <TabsTrigger value="code">Code trace</TabsTrigger>
      </TabsList>
      <TabsContent value="essay">
        <CitedAnswer
          defaultOpen
          sources={essaySources}
          segments={[
            "开头的“三步并作两步”写出了放学赶路时的急切。", { sourceId: "start" },
            "到了桥边，你停下来数波纹，读者也跟着慢了下来。", { sourceId: "pause" },
            "结尾的“一步一步”正好回应开头，留住了这份变化。", { sourceId: "end" },
          ]}
          onOpenSource={(source) => setPreview({ source, text: passages[source.id] })}
        />
      </TabsContent>
      <TabsContent value="code">
        <CitedAnswer
          defaultOpen
          sources={codeSources}
          segments={[
            "Shift + Enter keeps the line break.", { sourceId: "shift" },
            " The IME guard lets you confirm a Chinese character without sending the draft.", { sourceId: "ime" },
            " A plain Enter submits the trimmed text when the composer is ready.", { sourceId: "submit" },
          ]}
          onOpenSource={(source) => setPreview({ source, text: codeSources[source.index - 1].code, code: true })}
        />
      </TabsContent>
      <Dialog open={!!preview} onOpenChange={(open) => { if (!open) setPreview(undefined) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{preview?.source.label}</DialogTitle>
            <DialogDescription className="[overflow-wrap:anywhere]">{preview?.source.title}</DialogDescription>
          </DialogHeader>
          {preview?.code ? <CodeBlock language="tsx" code={preview.text} wrapLines /> : <p>{preview?.text}</p>}
        </DialogContent>
      </Dialog>
    </Tabs>
  )
}

const decisions: readonly DecisionItem[] = [
  { id: "notes", title: "Save the revision notes?", detail: "River Walk · 3 suggestions for the next draft", primaryLabel: "Save notes", secondaryLabel: "Skip" },
  { id: "feedback", title: "Send feedback to the student?", detail: "Lin Chen · Only the student can see your comments", primaryLabel: "Send feedback", secondaryLabel: "Keep draft" },
  { id: "example", title: "Add the closing paragraph to the class examples?", detail: "The student’s name will be hidden.", primaryLabel: "Add example", secondaryLabel: "Skip", collapsed: true },
]

export function DecisionInboxDemo() {
  const [revision, setRevision] = React.useState(0)
  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col items-start gap-3">
      <DecisionInbox className="w-full" key={revision} decisions={decisions} />
      <Button size="sm" variant="ghost" icon={<RotateCcw aria-hidden="true" />} onClick={() => setRevision((prev) => prev + 1)}>Reset</Button>
    </div>
  )
}
