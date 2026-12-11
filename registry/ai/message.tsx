"use client"

import * as React from "react"
import { Info, Sparkles, UserRound } from "lucide-react"
import { Avatar } from "radix-ui"

import { CopyButton } from "@/components/ui/code-block"
import { cn } from "@/lib/utils"

export type MessageRole = "user" | "assistant" | "system"

const MessageRoleContext = React.createContext<MessageRole>("assistant")

export function MessageGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="message-group" className={cn("flex min-w-0 flex-col gap-5", className)} {...props} />
}

export interface MessageProps extends Omit<React.ComponentProps<"article">, "role"> {
  role: MessageRole
}

export function Message({ role, className, children, ...props }: MessageProps) {
  return (
    <MessageRoleContext.Provider value={role}>
      <article
        data-slot="message"
        data-role={role}
        className={cn(
          "flex min-w-0 flex-col gap-2",
          role === "user" ? "items-end" : "items-start",
          className
        )}
        {...props}
      >
        {children}
      </article>
    </MessageRoleContext.Provider>
  )
}

interface MessageAvatarProps extends React.ComponentProps<typeof Avatar.Root> {
  src?: string
  alt?: string
}

const roleIcons = { user: UserRound, assistant: Sparkles, system: Info }

export function MessageAvatar({ src, alt = "", className, children, ...props }: MessageAvatarProps) {
  const Icon = roleIcons[React.useContext(MessageRoleContext)]

  return (
    <Avatar.Root
      data-slot="message-avatar"
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-[var(--lui-radius-pill)] border border-[var(--lui-border-strong)] bg-[var(--lui-surface-muted)] text-[var(--lui-fg-secondary)]",
        className
      )}
      {...props}
    >
      {src ? <Avatar.Image src={src} alt={alt} className="size-full object-cover" /> : null}
      <Avatar.Fallback className="flex size-full items-center justify-center text-xs font-medium">
        {children ?? <Icon aria-hidden="true" className="size-4" />}
      </Avatar.Fallback>
    </Avatar.Root>
  )
}

export function MessageHeader({ className, ...props }: React.ComponentProps<"header">) {
  return (
    <header
      data-slot="message-header"
      className={cn("flex max-w-full flex-wrap items-center gap-2 text-[13px] font-medium text-[var(--lui-fg-secondary)] [overflow-wrap:anywhere]", className)}
      {...props}
    />
  )
}

export interface MessageContentProps extends React.ComponentProps<"div"> {
  streaming?: boolean
}

export function MessageContent({ streaming = false, children, className, ...props }: MessageContentProps) {
  const role = React.useContext(MessageRoleContext)

  return (
    <div
      data-slot="message-content"
      data-streaming={streaming || undefined}
      className={cn(
        "min-w-0 max-w-full text-[15px] leading-relaxed text-[var(--lui-fg)] [overflow-wrap:anywhere]",
        typeof children === "string" && "whitespace-pre-wrap",
        role === "user" && "max-w-[min(92%,40rem)] rounded-[var(--lui-radius-field)] border border-[var(--lui-border)] bg-[var(--lui-surface-muted)] px-4 py-2.5",
        role === "system" && "rounded-[var(--lui-radius-item)] border border-[var(--lui-border)] bg-[var(--lui-surface-subtle)] px-3 py-2 text-[13px] text-[var(--lui-fg-secondary)]",
        className
      )}
      {...props}
    >
      {children}
      {streaming ? (
        <span aria-hidden="true" className="lui-stream-cursor ml-1 inline-block h-[0.9em] w-0.5 rounded-[var(--lui-radius-pill)] bg-[var(--lui-accent)] align-[-0.08em]" />
      ) : null}
    </div>
  )
}

export function MessageFooter({ className, ...props }: React.ComponentProps<"footer">) {
  return (
    <footer
      data-slot="message-footer"
      className={cn("flex max-w-full flex-wrap items-center gap-2 text-[13px] text-[var(--lui-fg-secondary)]", className)}
      {...props}
    />
  )
}

export interface MessageActionsProps extends React.ComponentProps<"div"> {
  copyText?: string
  /** Hover actions stay visible on touch devices and when the message contains focus. */
  visibility?: "always" | "hover"
}

export function MessageActions({
  copyText,
  visibility = "always",
  className,
  children,
  ...props
}: MessageActionsProps) {
  return (
    <div
      role="group"
      aria-label="Message actions"
      data-slot="message-actions"
      data-visibility={visibility}
      className={cn("lui-message-actions flex max-w-full flex-wrap items-center gap-1.5", className)}
      {...props}
    >
      {copyText ? <CopyButton text={copyText} targetLabel="message" size="icon" variant="ghost" /> : null}
      {children}
    </div>
  )
}
