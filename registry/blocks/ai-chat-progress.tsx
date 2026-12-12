"use client"

import * as React from "react"

import { ActionBar } from "@/components/ui/action-bar"
import { AgentPlan, type AgentPlanProps } from "@/components/ui/agent-plan"
import { ChatComposer, type ChatComposerProps } from "@/components/ui/chat-composer"
import { CitedAnswer, type CitedAnswerProps } from "@/components/ui/cited-answer"
import { Message, MessageContent, MessageGroup } from "@/components/ui/message"
import { ThinkingLoader, type ThinkingLoaderProps } from "@/components/ui/thinking-loader"
import { ToolCallGroup, type ToolCallGroupProps } from "@/components/ui/tool-call-card"
import { Text } from "@/components/ui/typography"
import { cn } from "@/lib/utils"

export interface AiChatProgressProps {
  prompt: React.ReactNode
  thinking?: ThinkingLoaderProps
  plan?: AgentPlanProps
  tools?: ToolCallGroupProps
  answer?: CitedAnswerProps
  stage?: React.ReactNode
  controls?: React.ReactNode
  history?: React.ReactNode
  children?: React.ReactNode
  composer?: Omit<ChatComposerProps, "onSubmit" | "streaming" | "onStop">
  onSubmit: ChatComposerProps["onSubmit"]
  streaming?: boolean
  onStop?: () => void
  embedded?: boolean
}

export function AiChatProgress({
  prompt, thinking, plan, tools, answer, stage, controls, history, children,
  composer, onSubmit, streaming, onStop, embedded = false,
}: AiChatProgressProps) {
  const feed = React.useRef<HTMLDivElement>(null)
  const follow = React.useRef(true)

  // Only follow a live response while the reader stays near its end.
  React.useLayoutEffect(() => {
    const node = feed.current
    if (node && streaming && follow.current) node.scrollTop = node.scrollHeight
  }, [streaming, thinking, plan, tools, answer, children])

  return (
    <div
      data-slot="ai-chat-progress"
      className={cn("lui-block flex min-h-0 min-w-0 flex-col", embedded ? "h-full" : "lui-block-viewport")}
    >
      {(stage || controls) && (
        <header className="flex min-h-14 shrink-0 items-center justify-between gap-2 px-4 md:px-6">
          <Text as="div" variant="meta" tone="secondary" role="status" className="min-w-0 truncate">{stage}</Text>
          {controls && <ActionBar compact>{controls}</ActionBar>}
        </header>
      )}
      <div
        ref={feed}
        data-slot="progress-feed"
        className="min-h-0 flex-1 overflow-y-auto px-4 md:px-6"
        onScroll={({ currentTarget: node }) => {
          follow.current = node.scrollHeight - node.scrollTop - node.clientHeight < 40
        }}
      >
        <MessageGroup className="mx-auto max-w-[740px] pt-4 pb-6">
          {history}
          <Message role="user"><MessageContent>{prompt}</MessageContent></Message>
          {(thinking || plan || tools || answer) && (
            <Message role="assistant" className="items-stretch gap-4">
              {thinking && <ThinkingLoader {...thinking} />}
              {plan && <AgentPlan {...plan} />}
              {tools && <ToolCallGroup {...tools} />}
              {answer && <CitedAnswer {...answer} />}
            </Message>
          )}
          {children}
        </MessageGroup>
      </div>
      <div className="shrink-0 px-4 pt-2 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] md:px-6">
        <div className="mx-auto max-w-[740px]">
          <ChatComposer {...composer} streaming={streaming} onStop={onStop} onSubmit={onSubmit} />
        </div>
      </div>
    </div>
  )
}
