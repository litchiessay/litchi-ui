"use client"

import * as React from "react"
import { ArrowUpRight, Plus } from "lucide-react"

import { ActionBar } from "@/components/ui/action-bar"
import { Button } from "@/components/ui/button"
import { ChatComposer, type ChatComposerProps } from "@/components/ui/chat-composer"
import { ModelPicker, type ModelPickerProps } from "@/components/ui/model-picker"
import { Heading, Text } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import { RunStatusDot, type RunStatus } from "./run-status"

export interface ChatStarter {
  id: string
  label: string
  prompt: string
  icon?: React.ReactNode
}

export interface RecentRun {
  id: string
  title: string
  status: RunStatus
  meta?: string
}

export interface AiChatOverviewProps {
  title: React.ReactNode
  description?: React.ReactNode
  modelPicker?: ModelPickerProps
  starters?: readonly ChatStarter[]
  recentRuns?: readonly RecentRun[]
  recentTitle?: React.ReactNode
  onSelectRun?: (run: RecentRun) => void
  onAttach?: () => void
  onSubmit: ChatComposerProps["onSubmit"]
  composer?: Omit<ChatComposerProps, "onSubmit" | "ref">
  embedded?: boolean
}

export function AiChatOverview({
  title, description, modelPicker, starters, recentRuns, recentTitle = "Recent runs",
  onSelectRun, onAttach, onSubmit, composer, embedded = false,
}: AiChatOverviewProps) {
  const [draft, setDraft] = React.useState(composer?.defaultValue ?? "")
  const input = React.useRef<HTMLTextAreaElement>(null)
  const controlled = composer?.value !== undefined
  function change(value: string) {
    if (!controlled) setDraft(value)
    composer?.onValueChange?.(value)
  }

  return (
    <div
      data-slot="ai-chat-overview"
      className={cn("lui-block flex min-h-0 min-w-0 flex-col overflow-auto px-4 md:px-8", embedded ? "h-full" : "lui-block-viewport")}
    >
      <div className="mx-auto my-auto flex w-full max-w-[680px] shrink-0 flex-col gap-7 pt-8 pb-12 md:pb-20">
        <div className="flex flex-col gap-2 text-center [overflow-wrap:anywhere]">
          <Heading level="display">{title}</Heading>
          {description && <Text variant="meta" tone="muted">{description}</Text>}
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <ChatComposer
            {...composer}
            ref={input}
            value={composer?.value ?? draft}
            onValueChange={change}
            onSubmit={(value) => {
              onSubmit(value)
              if (!controlled) change("")
            }}
            toolbarStart={
              <>
                {onAttach && <Button variant="ghost" size="sm" aria-label="Add attachment" icon={<Plus />} onClick={onAttach} />}
                {modelPicker && <ModelPicker variant="ghost" {...modelPicker} />}
                {composer?.toolbarStart}
              </>
            }
          />
          {starters?.length ? (
            <ActionBar compact className="justify-center">
              {starters.map((starter) => (
                <Button
                  key={starter.id}
                  variant="secondary"
                  size="sm"
                  icon={starter.icon}
                  disabled={composer?.disabled || composer?.readOnly}
                  onClick={() => { change(starter.prompt); input.current?.focus({ preventScroll: true }) }}
                >
                  {starter.label}
                </Button>
              ))}
            </ActionBar>
          ) : null}
        </div>
        {recentRuns?.length ? (
          <div className="mt-3 flex min-w-0 flex-col gap-1 md:mt-6">
            <Text variant="meta" tone="muted" className="px-2 pb-1">{recentTitle}</Text>
            {recentRuns.map((run) => (
              <button
                key={run.id}
                type="button"
                disabled={!onSelectRun}
                onClick={() => onSelectRun?.(run)}
                className="lui-focus-ring flex min-h-11 items-center gap-2 rounded-[var(--lui-radius-item)] px-2 text-left transition-colors enabled:cursor-pointer enabled:hover:bg-[var(--lui-bg)] motion-reduce:transition-none"
              >
                <RunStatusDot status={run.status} />
                <Text as="span" className="min-w-0 flex-1 truncate">{run.title}</Text>
                {run.meta && <Text as="span" variant="caption" tone="muted" className="max-w-[44%] truncate tabular-nums">{run.meta}</Text>}
                {onSelectRun && <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0 text-[var(--lui-fg-muted)]" />}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}
