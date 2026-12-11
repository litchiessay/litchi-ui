"use client"

import * as React from "react"
import { ArrowUp, Square } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useImeComposition } from "@/lib/use-ime-composition"
import { cn } from "@/lib/utils"

export interface ChatComposerProps
  extends Omit<React.ComponentProps<"textarea">, "children" | "value" | "defaultValue" | "onChange" | "onSubmit"> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Receives the trimmed draft. The caller clears a controlled value. */
  onSubmit: (value: string) => void
  streaming?: boolean
  onStop?: () => void
  attachments?: React.ReactNode
  toolbarStart?: React.ReactNode
  toolbarEnd?: React.ReactNode
  /** Enable attachment-only sends when the caller has an attachment ready. */
  allowEmptySubmit?: boolean
  sendLabel?: string
  stopLabel?: string
}

function resizeTextarea(textarea: HTMLTextAreaElement) {
  textarea.style.height = "auto"
  textarea.style.height = `${textarea.scrollHeight}px`
}

export function ChatComposer({
  value,
  defaultValue = "",
  onValueChange,
  onSubmit,
  streaming = false,
  onStop,
  attachments,
  toolbarStart,
  toolbarEnd,
  allowEmptySubmit = false,
  sendLabel = "Send message",
  stopLabel = "Stop response",
  className,
  disabled,
  readOnly,
  onCompositionStart,
  onCompositionEnd,
  onKeyDown,
  rows = 1,
  ref,
  ...props
}: ChatComposerProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const draft = value ?? internalValue
  const trimmed = draft.trim()
  const canSend = !disabled && !readOnly && !streaming && (allowEmptySubmit || trimmed.length > 0)

  const setTextareaRef = React.useCallback((node: HTMLTextAreaElement | null) => {
    textareaRef.current = node
    if (typeof ref === "function") {
      const cleanup = ref(node)
      if (cleanup) {
        return () => {
          textareaRef.current = null
          cleanup()
        }
      }
    } else if (ref) {
      ref.current = node
    }
  }, [ref])

  const changeDraft = (next: string) => {
    if (value === undefined) setInternalValue(next)
    onValueChange?.(next)
  }

  const { isComposingRef, handleCompositionStart, handleCompositionEnd, handleKeyDown } =
    useImeComposition<HTMLTextAreaElement>({
      onCompositionStart,
      onCompositionEnd,
      onKeyDown,
      onEnterPress: (event) => {
        if (readOnly || event.altKey || event.ctrlKey || event.metaKey) return
        event.preventDefault()
        submit()
      },
    })

  function submit() {
    if (!canSend || isComposingRef.current) return
    onSubmit(trimmed)
    if (value === undefined) changeDraft("")
  }

  React.useLayoutEffect(() => {
    if (textareaRef.current) resizeTextarea(textareaRef.current)
  }, [draft, rows])

  React.useEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return

    const resize = () => resizeTextarea(textarea)
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", resize)
      return () => window.removeEventListener("resize", resize)
    }

    let width = textarea.offsetWidth
    const observer = new ResizeObserver(() => {
      if (textarea.offsetWidth === width) return
      width = textarea.offsetWidth
      resize()
    })
    observer.observe(textarea)
    return () => observer.disconnect()
  }, [])

  const actionLabel = streaming ? stopLabel : sendLabel

  return (
    <div
      data-slot="chat-composer"
      data-streaming={streaming || undefined}
      className={cn("lui-composer flex w-full min-w-0 flex-col gap-1.5 rounded-[var(--lui-radius-composer)] p-3", className)}
    >
      {attachments ? <div data-slot="composer-attachments" className="min-w-0 px-1 pt-1">{attachments}</div> : null}
      <textarea
        aria-label="Message"
        enterKeyHint="send"
        {...props}
        ref={setTextareaRef}
        data-slot="composer-input"
        rows={rows}
        value={draft}
        disabled={disabled}
        readOnly={readOnly}
        onChange={(event) => changeDraft(event.target.value)}
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
        onKeyDown={handleKeyDown}
        className="lui-input-responsive box-border min-h-11 max-h-[200px] w-full min-w-0 resize-none overflow-y-auto bg-transparent px-2 py-2 text-[14.5px] leading-relaxed tracking-[-0.01em] text-[var(--lui-fg)] placeholder:text-[var(--lui-fg-muted)] outline-none disabled:cursor-not-allowed disabled:opacity-55"
      />
      <div data-slot="composer-toolbar" className="flex min-w-0 items-end justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">{toolbarStart}</div>
        <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
          {toolbarEnd}
          <Button
            size="icon"
            className={streaming ? "[&_svg]:size-3" : undefined}
            aria-label={actionLabel}
            title={actionLabel}
            disabled={streaming ? disabled || !onStop : !canSend}
            onClick={streaming ? onStop : submit}
            morphKey={streaming ? "stop" : "send"}
            icon={streaming ? <Square aria-hidden="true" className="fill-current" /> : <ArrowUp aria-hidden="true" />}
          />
        </div>
      </div>
    </div>
  )
}
