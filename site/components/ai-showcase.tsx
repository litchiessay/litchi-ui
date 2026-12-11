import {
  ApprovalCardDemo,
  ChatComposerDemo,
  CitationPillDemo,
  MessageDemo,
  ModelPickerDemo,
  ThinkingLoaderDemo,
  ToolCallDemo,
} from "@site/components/ai-demos"
import { ShowcaseSection } from "@site/components/showcase-card"

export const AI_SHOWCASES = [
  {
    id: "thinking-loader",
    label: "ThinkingLoader",
    description: "Follow each phase of a draft review, then open the summary.",
    columns: "lg:col-span-5",
    Demo: ThinkingLoaderDemo,
    code: `import { ThinkingLoader } from "@/components/ui/thinking-loader"

export function Example() {
  return (
    <ThinkingLoader status="done" durationMs={2400}>
      The review found two paragraphs to revise.
    </ThinkingLoader>
  )
}`,
  },
  {
    id: "tool-call-card",
    label: "ToolCallCard & ToolCallGroup",
    description: "Inspect a live call, expand its JSON, and retry a failed tool.",
    columns: "lg:col-span-7",
    Demo: ToolCallDemo,
    code: `import { ToolCallCard, ToolCallGroup } from "@/components/ui/tool-call-card"

export function Example() {
  const scan = {
    id: "scan",
    name: "scan_draft",
    summary: "Read paragraph structure",
    status: "success" as const,
    args: { path: "draft.md" },
    result: { paragraphs: 5 },
    durationMs: 420,
  }

  return (
    <div className="flex flex-col gap-2">
      <ToolCallCard {...scan} defaultOpen />
      <ToolCallGroup calls={[scan]} durationMs={420} />
    </div>
  )
}`,
  },
  {
    id: "chat-composer",
    label: "ChatComposer",
    description: "Try a writing review with attachments, model selection, and a stoppable response.",
    columns: "lg:col-span-7",
    Demo: ChatComposerDemo,
    code: `import { useState } from "react"
import { ChatComposer } from "@/components/ui/chat-composer"

export function Example() {
  const [lastMessage, setLastMessage] = useState("")
  return (
    <div className="flex flex-col gap-3">
      {lastMessage && <p role="status">{lastMessage}</p>}
      <ChatComposer
        aria-label="Message to the assistant"
        placeholder="继续问…"
        onSubmit={setLastMessage}
      />
    </div>
  )
}`,
  },
  {
    id: "message",
    label: "Message & Attachment",
    description: "Copy an assistant reply and retry or remove the cover scan.",
    columns: "lg:col-span-5",
    additionalRegistryItems: ["attachment"],
    Demo: MessageDemo,
    code: `import { Attachment, AttachmentGroup } from "@/components/ui/attachment"
import {
  Message, MessageActions, MessageAvatar, MessageContent,
  MessageFooter, MessageGroup, MessageHeader,
} from "@/components/ui/message"

export function Example() {
  const answer = "I found two passages that support your thesis."
  return (
    <MessageGroup>
      <Message role="user">
        <MessageContent>Review my draft.</MessageContent>
        <AttachmentGroup>
          <Attachment name="draft.md" size={1248} status="done" />
        </AttachmentGroup>
      </Message>
      <Message role="assistant">
        <MessageHeader><MessageAvatar /> Essay assistant</MessageHeader>
        <MessageContent>{answer}</MessageContent>
        <MessageFooter><MessageActions copyText={answer} /></MessageFooter>
      </Message>
    </MessageGroup>
  )
}`,
  },
  {
    id: "citation-pill",
    label: "CitationPill",
    description: "Preview a source or select it to read the cited passage.",
    columns: "lg:col-span-6",
    Demo: CitationPillDemo,
    code: `import { useState } from "react"
import { CitationPill } from "@/components/ui/citation-pill"

export function Example() {
  const [selected, setSelected] = useState(false)
  const snippet = "我在桥边停下，第一次看清了水面的波纹。"

  return (
    <div className="flex flex-col items-start gap-2">
      <CitationPill
        index={2}
        label="第2段 · 立意扣题"
        snippet={snippet}
        aria-pressed={selected}
        onSelect={() => setSelected(!selected)}
      />
      {selected && <blockquote>{snippet}</blockquote>}
    </div>
  )
}`,
  },
  {
    id: "model-picker",
    label: "ModelPicker",
    description: "Compare model capabilities and select one from the menu.",
    columns: "lg:col-span-6",
    Demo: ModelPickerDemo,
    code: `import { ModelPicker } from "@/components/ui/model-picker"

export function Example() {
  return (
    <ModelPicker
      variant="glass"
      defaultValue="fast"
      groups={[{
        label: "Writing",
        models: [
          { id: "fast", label: "Fast", capabilities: ["Fast"] },
          { id: "reasoning", label: "Reasoning", capabilities: ["Reasoning"] },
        ],
      }]}
    />
  )
}`,
  },
  {
    id: "approval-card",
    label: "ApprovalCard",
    description: "Review a file write and approve or reject the request.",
    columns: "lg:col-span-12",
    Demo: ApprovalCardDemo,
    code: `import { useState } from "react"
import { ApprovalCard } from "@/components/ui/approval-card"

export function Example() {
  const [status, setStatus] =
    useState<"pending" | "approved" | "rejected">("pending")

  return (
    <ApprovalCard
      title="Save revision notes"
      risk="medium"
      details={[{ label: "Destination", value: "notes/revision.md" }]}
      status={status}
      onApprove={() => setStatus("approved")}
      onReject={() => setStatus("rejected")}
    />
  )
}`,
  },
] as const

export function AiShowcase() {
  return (
    <section id="ai-components" aria-labelledby="ai-components-title" className="flex min-w-0 flex-col gap-7">
      <div className="flex flex-col gap-2 border-t border-[var(--lui-border-strong)] pt-8">
        <h2 id="ai-components-title" className="text-[28px] font-semibold tracking-[-0.03em] sm:text-[32px]">AI components</h2>
        <p className="text-[15px] text-[var(--lui-fg-secondary)]">Live examples for agent activity, chat, and human approval.</p>
      </div>
      <div className="grid min-w-0 grid-cols-1 items-start gap-x-5 gap-y-9 lg:grid-cols-12">
        {AI_SHOWCASES.map((showcase) => (
          <ShowcaseSection
            key={showcase.id}
            id={showcase.id}
            title={showcase.label}
            description={showcase.description}
            registryItem={showcase.id}
            additionalRegistryItems={"additionalRegistryItems" in showcase ? showcase.additionalRegistryItems : undefined}
            usageCode={showcase.code}
            headingLevel={3}
            className={showcase.columns}
            stageClassName="bg-[var(--lui-surface-subtle)] p-3 sm:p-4.5"
          >
            <showcase.Demo />
          </ShowcaseSection>
        ))}
      </div>
    </section>
  )
}
