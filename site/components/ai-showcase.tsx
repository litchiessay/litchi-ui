import { Heading, Text } from "@/components/ui/typography"
import {
  ApprovalCardDemo,
  ChatComposerDemo,
  CitationPillDemo,
  MessageDemo,
  ModelPickerDemo,
  ThinkingLoaderDemo,
  ToolCallDemo,
} from "@site/components/ai-demos"
import { AgentPlanDemo, CitedAnswerDemo, DecisionInboxDemo } from "@site/components/ai-workflow-demos"
import { ShowcaseSection } from "@site/components/showcase-card"

export const AI_SHOWCASES = [
  {
    id: "agent-plan",
    label: "AgentPlan",
    description: "Grade 26 essays or trace a keypress. Interrupt a step and retry from where it stopped.",
    Demo: AgentPlanDemo,
    code: `import { AgentPlan } from "@/components/ui/agent-plan"

export function Example({ current = 12, total = 26 }: { current?: number; total?: number }) {
  return (
    <AgentPlan
      title="导入文件"
      steps={[
        {
          id: "upload",
          title: "上传压缩包",
          status: "completed",
          progressText: "12 MB",
          durationMs: 1800,
        },
        {
          id: "extract",
          title: "解压文件",
          status: current >= total ? "completed" : "running",
          progress: { current, total },
          durationMs: current >= total ? 2400 : undefined,
        },
        { id: "review", title: "核对清单", status: "pending", meta: "可选" },
      ]}
    />
  )
}`,
  },
  {
    id: "cited-answer",
    label: "CitedAnswer",
    description: "Select a citation to read the passage or inspect the original lines of code.",
    Demo: CitedAnswerDemo,
    code: `import { CitedAnswer } from "@/components/ui/cited-answer"

export function Example() {
  return (
    <CitedAnswer
      segments={["开头的动作写出了赶路时的急切。", { sourceId: "start" }]}
      sources={[{
        id: "start", index: 1, label: "第1段 · 开头",
        excerpt: "我三步并作两步跑上桥。",
      }]}
    />
  )
}`,
  },
  {
    id: "decision-inbox",
    label: "DecisionInbox",
    description: "Make a choice, undo it, or let the next question open automatically.",
    Demo: DecisionInboxDemo,
    code: `import { DecisionInbox } from "@/components/ui/decision-inbox"

export function Example() {
  return (
    <DecisionInbox
      decisions={[
        {
          id: "notes", title: "Save the revision notes?",
          primaryLabel: "Save notes", secondaryLabel: "Skip",
        },
        {
          id: "feedback", title: "Send feedback to the student?",
          primaryLabel: "Send", secondaryLabel: "Keep draft", collapsed: true,
        },
      ]}
      onDecide={(item, choice) => console.log(item.id, choice)}
      onUndo={(item) => console.log("Undo", item.id)}
    />
  )
}`,
  },
  {
    id: "thinking-loader",
    label: "ThinkingLoader",
    description: "Follow each phase of a draft review, then open the summary.",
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
    id: "approval-card",
    label: "ApprovalCard",
    description: "Review a file write and approve or reject the request.",
    Demo: ApprovalCardDemo,
    code: `import { useState } from "react"
import { ApprovalCard } from "@/components/ui/approval-card"

export function Example() {
  const [status, setStatus] =
    useState<"pending" | "approved" | "rejected">("pending")

  return (
    <ApprovalCard
      title="Save the revision notes?"
      metadata="Writing review · notes/revision.md"
      risk="medium"
      details={[{ label: "Destination", value: "notes/revision.md" }]}
      status={status}
      onApprove={() => setStatus("approved")}
      onReject={() => setStatus("rejected")}
    />
  )
}`,
  },
  {
    id: "chat-composer",
    label: "ChatComposer",
    description: "Try a writing review with attachments, model selection, and a stoppable response.",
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
    Demo: ModelPickerDemo,
    code: `import { ModelPicker } from "@/components/ui/model-picker"

export function Example() {
  return (
    <ModelPicker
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
] as const

export function AiShowcase() {
  return (
    <section id="ai-components" aria-labelledby="ai-components-title" className="mx-auto flex w-full max-w-[880px] min-w-0 flex-col gap-9 sm:gap-12">
      <div className="flex flex-col gap-2 border-t border-[var(--lui-border)] pt-9 sm:pt-12">
        <Heading as="h2" level="display" id="ai-components-title">AI components</Heading>
        <Text tone="muted">Follow a plan, check the evidence, and review decisions in writing and code.</Text>
      </div>
      <div className="flex min-w-0 flex-col gap-10 sm:gap-14">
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
          >
            <showcase.Demo />
          </ShowcaseSection>
        ))}
      </div>
    </section>
  )
}
