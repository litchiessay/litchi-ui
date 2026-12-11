import * as React from "react"
import { BookOpen, FileSearch, Paperclip, ScanText, Sparkles, Zap } from "lucide-react"

import { ApprovalCard } from "@/ai/approval-card"
import { Attachment, AttachmentGroup, type AttachmentStatus } from "@/ai/attachment"
import { ChatComposer } from "@/ai/chat-composer"
import { CitationPill } from "@/ai/citation-pill"
import { Message, MessageActions, MessageAvatar, MessageContent, MessageFooter, MessageGroup, MessageHeader } from "@/ai/message"
import { ModelPicker, type ModelPickerGroup } from "@/ai/model-picker"
import { ThinkingLoader, type ThinkingLoaderProps } from "@/ai/thinking-loader"
import { ToolCallCard, ToolCallGroup, type ToolCallCardProps, type ToolCallGroupProps } from "@/ai/tool-call-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const phases = ["Reading the draft…", "Checking the thesis…", "Finding a revision example…"]

export function ThinkingLoaderDemo() {
  const [status, setStatus] = React.useState<ThinkingLoaderProps["status"]>("done")
  const [duration, setDuration] = React.useState(2400)

  React.useEffect(() => {
    if (status !== "thinking") return
    const start = Date.now()
    const timer = window.setTimeout(() => {
      setDuration(Date.now() - start)
      setStatus("done")
    }, 2400)
    return () => window.clearTimeout(timer)
  }, [status])

  return (
    <div className="flex min-w-0 flex-col items-start gap-4">
      <div className="w-full rounded-[var(--lui-radius-md)] border border-[var(--lui-border)] bg-[var(--lui-surface-subtle)] p-3.5">
        <ThinkingLoader status={status} phases={phases} phaseIntervalMs={700} durationMs={duration}>
          {status === "error" ? "The draft could not be read. Run the review to try again." : "The review traced the main claim to paragraph 2 and found one place to add a concrete detail."}
        </ThinkingLoader>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" size="sm" onClick={() => setStatus("thinking")} disabled={status === "thinking"}>
          Run thinking
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setStatus("error")}>Simulate failure</Button>
      </div>
    </div>
  )
}

const passages = {
  document: "drafts/river-walk.md",
  matches: [
    { paragraph: 2, focus: "Thesis", excerpt: "The river taught me to slow down." },
    { paragraph: 3, focus: "Detail", excerpt: "I counted the ripples by the wooden bridge." },
    { paragraph: 5, focus: "Closing", excerpt: "I took the same path with a different pace." },
  ],
}

const toolHistory = [
  { id: "outline", name: "read_outline", summary: "Read the section map", status: "success", durationMs: 380, result: { sections: 5 } },
  { id: "passages", name: "find_passages", summary: "Find thesis evidence", status: "success", durationMs: 1420, result: passages },
  { id: "rubric", name: "load_rubric", summary: "Load review criteria", status: "success", durationMs: 600, result: { version: "Writing review", criteria: ["Thesis", "Detail", "Structure"] } },
] satisfies ToolCallGroupProps["calls"]

export function ToolCallDemo() {
  const [startedAt] = React.useState(Date.now)
  const [scanDuration, setScanDuration] = React.useState<number>()
  const [retry, setRetry] = React.useState<{ status: ToolCallCardProps["status"]; startedAt?: number }>({ status: "error" })

  React.useEffect(() => {
    if (retry.status !== "running") return
    const timer = window.setTimeout(() => setRetry({ status: "success" }), 950)
    return () => window.clearTimeout(timer)
  }, [retry])

  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      <ToolCallCard
        name="scan_draft"
        summary="Read paragraph structure"
        icon={<ScanText className="size-4" />}
        status={scanDuration === undefined ? "running" : "success"}
        startedAt={startedAt}
        durationMs={scanDuration}
        args={{ path: "drafts/river-walk.md" }}
        result={scanDuration === undefined ? undefined : { paragraphs: 5 }}
      >
        {scanDuration === undefined ? (
          <Button variant="secondary" size="sm" className="self-start" onClick={() => setScanDuration(Date.now() - startedAt)}>
            Complete scan
          </Button>
        ) : null}
      </ToolCallCard>
      <ToolCallCard
        name="find_passages"
        summary="Find thesis evidence"
        icon={<FileSearch className="size-4" />}
        status="success"
        durationMs={1420}
        args={{ query: "A change in perspective", maxMatches: 3 }}
        result={passages}
      />
      <ToolCallCard
        name="load_rubric"
        summary="Load review criteria"
        icon={<BookOpen className="size-4" />}
        status={retry.status}
        startedAt={retry.startedAt}
        durationMs={retry.status === "success" ? 950 : undefined}
        error="The rubric service timed out."
        openOnError
        onRetry={() => setRetry({ status: "running", startedAt: Date.now() })}
        result={retry.status === "success" ? { criteria: ["Thesis", "Detail", "Structure"] } : undefined}
      />
      <ToolCallGroup calls={toolHistory} durationMs={2400} className="mt-0.5" />
    </div>
  )
}

const modelGroups: readonly ModelPickerGroup[] = [
  {
    label: "Writing",
    models: [
      { id: "fast", label: "Fast", description: "Quick edits and feedback on short drafts.", capabilities: ["Fast"], icon: <Zap aria-hidden="true" /> },
      { id: "reasoning", label: "Reasoning", description: "Detailed feedback on structure and argument.", capabilities: ["Reasoning"], icon: <Sparkles aria-hidden="true" /> },
    ],
  },
  {
    label: "Multimodal",
    models: [
      { id: "vision", label: "Vision", description: "Read handwritten drafts and page images.", capabilities: ["Vision"], icon: <ScanText aria-hidden="true" /> },
    ],
  },
]

const models = modelGroups.flatMap((group) => group.models)

const sources = [
  { id: "document", index: 1, label: "drafts/river-walk.md:18", snippet: "I counted the ripples by the wooden bridge.", context: "Paragraph 3 · Setting" },
  { id: "essay", index: 2, label: "第2段 · 立意扣题", snippet: "我在桥边停下，第一次看清了水面的波纹。", context: "从具体动作写出心态的变化" },
] as const

type SourceId = typeof sources[number]["id"]

function SourcePills({ selected, onSelect }: {
  selected: SourceId | null
  onSelect: (source: SourceId) => void
}) {
  return (
    <div className="flex min-w-0 max-w-full flex-wrap gap-2">
      {sources.map((source) => (
        <CitationPill
          key={source.id}
          index={source.index}
          label={source.label}
          snippet={source.snippet}
          aria-pressed={selected === source.id}
          onSelect={() => onSelect(source.id)}
        />
      ))}
    </div>
  )
}

function SourceExcerpt({ selected }: { selected: SourceId | null }) {
  const source = sources.find((item) => item.id === selected)

  return (
    <div aria-live="polite" className="min-w-0 max-w-full">
      {source ? (
        <blockquote className="lui-blur-in flex flex-col gap-1 rounded-[var(--lui-radius-item)] border border-[var(--lui-border-strong)] bg-[var(--lui-surface-muted)] px-3 py-2.5 text-[13px] text-[var(--lui-fg)]">
          <span className="text-[12px] font-medium text-[var(--lui-fg-secondary)]">{source.context}</span>
          <span>{source.snippet}</span>
        </blockquote>
      ) : null}
    </div>
  )
}

export function CitationPillDemo() {
  const [selected, setSelected] = React.useState<SourceId>("essay")

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <SourcePills selected={selected} onSelect={setSelected} />
      <SourceExcerpt selected={selected} />
    </div>
  )
}

export function ModelPickerDemo() {
  const [model, setModel] = React.useState("reasoning")
  const selected = models.find((option) => option.id === model)

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-3">
      <ModelPicker variant="glass" groups={modelGroups} value={model} onValueChange={setModel} />
      <div role="status" className="min-w-0 text-[13px] text-[var(--lui-fg-secondary)]">{selected?.description}</div>
    </div>
  )
}

const seedAnswer = "第二段已经交代了你为什么停下来。可以补上一个看得见的细节，再用一句话写这个细节怎样改变了你对河边的印象。"

interface DemoFile {
  id: number
  name: string
  size: number
  previewUrl?: string
}

interface DemoTurn {
  id: number
  prompt: string
  files: DemoFile[]
  model: string
  answer: string
  status: "streaming" | "done" | "stopped"
}

export function ChatComposerDemo() {
  const [draft, setDraft] = React.useState("")
  const [model, setModel] = React.useState("fast")
  const [files, setFiles] = React.useState<DemoFile[]>([{ id: 0, name: "revision-notes.md", size: 18842 }])
  const [turns, setTurns] = React.useState<DemoTurn[]>([])
  const [selectedSource, setSelectedSource] = React.useState<SourceId | null>(null)
  const fileInput = React.useRef<HTMLInputElement>(null)
  const thread = React.useRef<HTMLDivElement>(null)
  const nextId = React.useRef(1)
  const streamTimer = React.useRef<number | undefined>(undefined)
  const previews = React.useRef(new Set<string>())
  const streaming = turns.at(-1)?.status === "streaming"

  React.useEffect(() => {
    const urls = previews.current
    return () => {
      window.clearInterval(streamTimer.current)
      urls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [])

  React.useLayoutEffect(() => {
    if (turns.length && thread.current) thread.current.scrollTop = thread.current.scrollHeight
  }, [turns])

  const addFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const added = Array.from(event.currentTarget.files ?? [], (file) => {
      const previewUrl = file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined
      if (previewUrl) previews.current.add(previewUrl)
      return { id: nextId.current++, name: file.name, size: file.size, previewUrl }
    })
    setFiles((current) => [...current, ...added])
    event.currentTarget.value = ""
  }

  const removeFile = (file: DemoFile) => {
    if (file.previewUrl) {
      URL.revokeObjectURL(file.previewUrl)
      previews.current.delete(file.previewUrl)
    }
    setFiles((current) => current.filter((item) => item.id !== file.id))
  }

  const stopTimer = () => {
    window.clearInterval(streamTimer.current)
    streamTimer.current = undefined
  }

  const send = (prompt: string) => {
    if (streamTimer.current !== undefined) return
    const id = nextId.current++
    const modelLabel = models.find((option) => option.id === model)?.label ?? model
    const reply = (files.length ? `我会结合「${files[0].name}」里的线索来读这段文字。` : "我会从动作、感受和主题三个方面来读这段文字。") +
      "可以先补一个动作细节，比如在桥边停下，听见水声之后才低头。接着留一句写感受的变化。这样读者能跟着动作得到结论：你发现河水一直流着，而自己终于愿意慢下来。"

    setTurns((current) => [...current, { id, prompt, files, model: modelLabel, answer: "", status: "streaming" }])
    setDraft("")
    setFiles([])
    let length = 0
    streamTimer.current = window.setInterval(() => {
      length += 5
      const done = length >= reply.length
      const answer = reply.slice(0, length)
      setTurns((current) => current.map((turn) => turn.id === id ? { ...turn, answer, status: done ? "done" : "streaming" } : turn))
      if (done) stopTimer()
    }, 175)
  }

  const stop = () => {
    stopTimer()
    setTurns((current) => current.map((turn) => turn.status === "streaming" ? { ...turn, status: "stopped" } : turn))
  }

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-[44rem] flex-col gap-3.5 rounded-[var(--lui-radius-card)] border border-[var(--lui-border-strong)] bg-[var(--lui-surface)] p-3 [box-shadow:var(--lui-shadow-card)] sm:p-4.5">
      <header className="flex items-center justify-between gap-2 border-b border-[var(--lui-border)] pb-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-[var(--lui-radius-pill)] bg-[var(--lui-surface-muted)] text-[var(--lui-fg-secondary)]"><BookOpen aria-hidden="true" className="size-4" /></span>
          <h4 className="text-sm font-semibold">Writing review</h4>
        </div>
        <Badge variant="outline" dot={streaming} pulse={streaming} role="status">{streaming ? "Responding" : "Ready"}</Badge>
      </header>
      <div ref={thread} className="max-h-88 min-w-0 overflow-y-auto px-1 py-1" aria-label="Conversation" tabIndex={0}>
        <MessageGroup>
          <Message role="user">
            <MessageContent>帮我看看第二段怎么写得更具体。</MessageContent>
          </Message>
          <Message role="assistant">
            <MessageHeader><MessageAvatar /> Essay assistant</MessageHeader>
            <MessageContent>{seedAnswer}</MessageContent>
            <MessageFooter><SourcePills selected={selectedSource} onSelect={setSelectedSource} /></MessageFooter>
            <SourceExcerpt selected={selectedSource} />
            <MessageActions copyText={seedAnswer} visibility="hover" />
          </Message>
          {turns.map((turn) => (
            <React.Fragment key={turn.id}>
              <Message role="user">
                {turn.files.length > 0 ? (
                  <AttachmentGroup>
                    {turn.files.map((file) => <Attachment key={file.id} name={file.name} size={file.size} previewUrl={file.previewUrl} status="done" />)}
                  </AttachmentGroup>
                ) : null}
                {turn.prompt ? <MessageContent>{turn.prompt}</MessageContent> : null}
              </Message>
              <Message role="assistant">
                <MessageHeader><MessageAvatar /> Essay assistant <Badge variant="secondary">{turn.model}</Badge></MessageHeader>
                <MessageContent streaming={turn.status === "streaming"}>{turn.answer}</MessageContent>
                {turn.status === "stopped" ? <MessageFooter role="status">Response stopped</MessageFooter> : null}
                {turn.status !== "streaming" && turn.answer ? <MessageActions copyText={turn.answer} visibility="hover" /> : null}
              </Message>
            </React.Fragment>
          ))}
        </MessageGroup>
      </div>
      <input type="file" multiple className="hidden" ref={fileInput} onChange={addFiles} />
      <ChatComposer
        aria-label="Ask the essay assistant"
        placeholder="继续问，或添加一份草稿…"
        value={draft}
        onValueChange={setDraft}
        onSubmit={send}
        onStop={stop}
        streaming={streaming}
        allowEmptySubmit={files.length > 0}
        attachments={files.length > 0 ? (
          <AttachmentGroup>
            {files.map((file) => <Attachment key={file.id} name={file.name} size={file.size} previewUrl={file.previewUrl} status="done" onRemove={() => removeFile(file)} />)}
          </AttachmentGroup>
        ) : null}
        toolbarStart={
          <>
            <Button size="icon" variant="secondary" aria-label="Add attachment" title="Add attachment" icon={<Paperclip aria-hidden="true" />} onClick={() => fileInput.current?.click()} />
            <ModelPicker groups={modelGroups} value={model} onValueChange={setModel} />
          </>
        }
      />
    </div>
  )
}

export function MessageDemo() {
  const [attachment, setAttachment] = React.useState<AttachmentStatus | null>("error")

  React.useEffect(() => {
    if (attachment !== "uploading" && attachment !== "processing") return
    const timer = window.setTimeout(() => setAttachment(attachment === "uploading" ? "processing" : "done"), 850)
    return () => window.clearTimeout(timer)
  }, [attachment])

  return (
    <MessageGroup className="rounded-[var(--lui-radius-md)] border border-[var(--lui-border)] bg-[var(--lui-surface)] p-3.5">
      <Message role="system">
        <MessageContent>Review started for River Walk</MessageContent>
      </Message>
      <Message role="user">
        <MessageContent>Here’s the current draft.</MessageContent>
        <MessageFooter>
          <AttachmentGroup>
            <Attachment name="river-walk.md" size={12910} status="done" />
            {attachment ? (
              <Attachment
                name="cover-scan.png"
                size={430080}
                status={attachment}
                error="Connection lost"
                onRetry={() => setAttachment("uploading")}
                onRemove={() => setAttachment(null)}
              />
            ) : (
              <Button variant="secondary" size="sm" onClick={() => setAttachment("uploading")}>Add scan</Button>
            )}
          </AttachmentGroup>
        </MessageFooter>
      </Message>
      <Message role="assistant">
        <MessageHeader><MessageAvatar /> Essay assistant</MessageHeader>
        <MessageContent>I can review the draft while the cover scan uploads.</MessageContent>
        <MessageFooter><MessageActions copyText="I can review the draft while the cover scan uploads." /></MessageFooter>
      </Message>
    </MessageGroup>
  )
}

export function ApprovalCardDemo() {
  const [status, setStatus] = React.useState<"pending" | "approved" | "rejected">("pending")
  const [loading, setLoading] = React.useState<"approve" | "reject" | false>(false)

  React.useEffect(() => {
    if (!loading) return
    const timer = window.setTimeout(() => {
      setStatus(loading === "approve" ? "approved" : "rejected")
      setLoading(false)
    }, 700)
    return () => window.clearTimeout(timer)
  }, [loading])

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-[44rem] flex-col items-start gap-3">
      <ApprovalCard
        className="w-full"
        status={status}
        loading={loading}
        title="Save the revision notes"
        description="The agent will write a Markdown note beside the draft in this workspace."
        risk="medium"
        details={[
          { label: "Workspace", value: "Writing review" },
          { label: "Destination", value: <code>notes/revision.md</code> },
        ]}
        code={`printf '%s\\n' 'Add a detail to paragraph 2.' > notes/revision.md`}
        onApprove={() => setLoading("approve")}
        onReject={() => setLoading("reject")}
      />
      <Button
        variant="secondary"
        size="sm"
        disabled={status === "pending" && !loading}
        onClick={() => { setLoading(false); setStatus("pending") }}
      >
        Reset approval
      </Button>
    </div>
  )
}
