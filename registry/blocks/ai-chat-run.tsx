"use client"

import * as React from "react"
import { BookOpenText, ListChecks } from "lucide-react"

import { ApprovalCard, type ApprovalCardProps } from "@/components/ui/approval-card"
import { Badge, type BadgeProps } from "@/components/ui/badge"
import { CitationPill } from "@/components/ui/citation-pill"
import type { CitedSource } from "@/components/ui/cited-answer"
import { DecisionInbox, type DecisionInboxProps } from "@/components/ui/decision-inbox"
import { ModelPicker, type ModelPickerProps } from "@/components/ui/model-picker"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Heading, Text } from "@/components/ui/typography"
import { AiChatProgress, type AiChatProgressProps } from "./ai-chat-progress"
import { AppShellFlat, useShellInspector, type AppShellFlatProps } from "./app-shell-flat"

/** Accepts AppShellFlat's sidebar controls, including its default desktop rail and compact slots. */
export interface AiChatRunProps extends Omit<AppShellFlatProps, "children" | "inspector" | "headerLeft" | "headerRight"> {
  title: string
  status?: BadgeProps
  modelPicker?: ModelPickerProps
  progress: Omit<AiChatProgressProps, "embedded">
  inbox?: DecisionInboxProps
  approval?: ApprovalCardProps
  renderExcerpt?: (source: CitedSource) => React.ReactNode
  onSelectSource?: (source: CitedSource) => void
  decisionsLabel?: string
  sourcesLabel?: string
}

function RunModelPicker(props: ModelPickerProps) {
  const { drawer } = useShellInspector()
  return <ModelPicker variant="ghost" compact={drawer} {...props} />
}

function RunConversation({ progress, selectedId, onSelect }: {
  progress: AiChatRunProps["progress"]
  selectedId?: string
  onSelect: (source: CitedSource) => void
}) {
  const inspector = useShellInspector()
  const sourcePanel = {
    selectedId: inspector.open ? selectedId : undefined,
    onSelect(source: CitedSource) {
      onSelect(source)
      if (!inspector.open) inspector.setOpen(true)
    },
  }
  return (
    <AiChatProgress
      {...progress}
      embedded
      answer={progress.answer && { ...progress.answer, sourcePanel }}
    />
  )
}

export function AiChatRun({
  title, status, modelPicker, progress, inbox, approval, renderExcerpt, onSelectSource,
  decisionsLabel = "Decisions", sourcesLabel = "Sources", ...shell
}: AiChatRunProps) {
  const [tab, setTab] = React.useState(inbox || approval ? "decisions" : "sources")
  const [selectedId, setSelectedId] = React.useState<string>()
  const sources = progress.answer?.sources ?? []
  const selected = sources.find((source) => source.id === selectedId) ?? sources[0]
  function select(source: CitedSource) {
    setSelectedId(source.id)
    setTab("sources")
    onSelectSource?.(source)
  }

  const inspector = (
    <Tabs variant="pill" value={tab} onValueChange={setTab} className="min-w-0 gap-5">
      <TabsList aria-label={shell.inspectorTitle ?? "Inspector"} className="w-full">
        <TabsTrigger className="flex-1" value="decisions">
          <ListChecks aria-hidden="true" />{decisionsLabel}
        </TabsTrigger>
        <TabsTrigger className="flex-1" value="sources">
          <BookOpenText aria-hidden="true" />{sourcesLabel}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="decisions" forceMount className="flex min-w-0 flex-col gap-4 data-[state=inactive]:hidden">
        {inbox && <DecisionInbox {...inbox} />}
        {approval && <ApprovalCard {...approval} />}
        {!inbox && !approval && <Text variant="meta" tone="muted">No pending decisions</Text>}
      </TabsContent>
      <TabsContent value="sources" className="min-w-0">
        {selected ? (
          <>
            <div className="flex flex-wrap gap-2">
              {sources.map((source) => (
                <CitationPill
                  key={source.id}
                  index={source.index}
                  label={source.label}
                  aria-pressed={selected.id === source.id}
                  className="aria-pressed:text-[var(--lui-accent-signal)] aria-pressed:[&>span]:text-[var(--lui-accent-signal)]"
                  onSelect={() => select(source)}
                />
              ))}
            </div>
            <div className="mt-6" aria-live="polite" aria-atomic="true">
              <blockquote
                key={selected.id}
                data-slot="source-excerpt"
                data-source-id={selected.id}
                className="lui-blur-in flex flex-col gap-2 border-l border-[var(--lui-accent-signal)] pl-4 [overflow-wrap:anywhere]"
              >
                <Heading as="h3">{selected.title ?? selected.label}</Heading>
                <div className="whitespace-pre-wrap text-[var(--lui-fg-secondary)]">
                  {renderExcerpt ? renderExcerpt(selected) : selected.excerpt}
                </div>
                {selected.meta && <Text variant="caption" tone="muted">{selected.meta}</Text>}
              </blockquote>
            </div>
          </>
        ) : <Text variant="meta" tone="muted">No sources yet</Text>}
      </TabsContent>
    </Tabs>
  )

  return (
    <AppShellFlat
      defaultInspectorOpen
      {...shell}
      headerLeft={
        <>
          <Heading as="h1" className="truncate" title={title}>{title}</Heading>
          {status && <Badge {...status} />}
        </>
      }
      headerRight={modelPicker && <div className="max-w-[34%]"><RunModelPicker {...modelPicker} /></div>}
      inspector={inspector}
    >
      <RunConversation progress={progress} selectedId={tab === "sources" ? selected?.id : undefined} onSelect={select} />
    </AppShellFlat>
  )
}
