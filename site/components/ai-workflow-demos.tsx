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

const trace = [
  { id: "composer", title: "Locate ChatComposer", durationMs: 650 },
  { id: "handler", title: "Find the Enter handler", durationMs: 920 },
  { id: "ime", title: "Check Chinese input", durationMs: 1650 },
  { id: "summary", title: "Summarize when a draft is sent", durationMs: 850 },
]

export function AgentPlanDemo() {
  const [run, setRun] = React.useState<{ index: number; status: "preview" | "running" | "error" | "done"; startedAt?: number }>({
    index: 2, status: "preview",
  })

  function start(index: number) {
    setRun({ index, status: "running", startedAt: Date.now() })
  }

  React.useEffect(() => {
    if (run.status !== "running") return
    const timer = window.setTimeout(() => {
      const next = run.index + 1
      if (next < trace.length) start(next)
      else setRun({ index: next, status: "done" })
    }, trace[run.index].durationMs)
    return () => window.clearTimeout(timer)
  }, [run])

  const steps = trace.map<AgentPlanStep>((step, index) => {
    if (index < run.index) return { ...step, status: "completed" }
    if (index > run.index) return { ...step, status: "pending" }
    if (run.status === "error") {
      return { ...step, status: "error", error: "The source file timed out.", onRetry: () => start(index) }
    }
    return {
      ...step,
      status: "running",
      startedAt: run.startedAt,
      detail: step.id === "ime" ? "Following the key event through useImeComposition." : undefined,
    }
  })

  return (
    <AgentPlan
      className="mx-auto w-full max-w-[560px]"
      title="Trace the Enter key"
      subtitle="codemdr · registry/ai/chat-composer.tsx"
      steps={steps}
      footer={
        <ActionBar compact>
          <Button size="sm" variant="secondary" onClick={() => start(0)} disabled={run.status === "running"}>Run plan</Button>
          <Button size="sm" variant="ghost" onClick={() => setRun({ index: run.status === "done" ? 2 : run.index, status: "error" })} disabled={run.status === "error"}>
            Simulate error
          </Button>
        </ActionBar>
      }
    />
  )
}

const essaySources: CitedSource[] = [
  { id: "start", index: 1, label: "第1段", title: "《河边散步》第1段 · 开头", excerpt: "我三步并作两步跑上桥，连书包带滑到胳膊上也顾不上拉。" },
  { id: "pause", index: 2, label: "第3段", title: "《河边散步》第3段 · 转折", excerpt: "我停在桥边，数着一圈圈波纹，看它们慢慢碰到岸边的石头。" },
  { id: "end", index: 3, label: "第5段", title: "《河边散步》第5段 · 照应", excerpt: "回去的路还是那么长，我却一步一步慢慢地走。" },
]

const codeSources = [
  { id: "shift", index: 1, label: "Newline", start: 72, end: 74, excerpt: "if (allowShiftNewline && event.shiftKey) { … }" },
  { id: "ime", index: 2, label: "IME", start: 76, end: 90, excerpt: "isComposingRef.current || nativeEvent.isComposing || nativeEvent.keyCode === 229 || justEndedComposition" },
  { id: "submit", index: 3, label: "Submit", start: 94, end: 98, excerpt: "onSubmit(trimmed)" },
].map(({ start, end, ...source }) => {
  const composer = source.id === "submit"
  const path = composer ? "registry/ai/chat-composer.tsx" : "registry/lib/use-ime-composition.ts"
  const lines = (composer ? composerCode : imeCode).split("\n").slice(start - 1, end)
  return { ...source, title: `${path}:${start}–${end}`, code: lines.join("\n") }
})

const passages: Record<string, string> = {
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
