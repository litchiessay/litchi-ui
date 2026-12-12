"use client"

import * as React from "react"
import { ArrowUpRight, Check, ChevronDown, Copy } from "lucide-react"

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useClipboard } from "@/lib/clipboard"
import { prefersReducedMotion } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { CitationPill } from "./citation-pill"

export interface CitedSource {
  id: string
  index: number
  label: string
  title?: string
  excerpt: string
  meta?: string
}

export interface InlineCitationProps extends Omit<React.ComponentProps<"button">, "children"> {
  source: CitedSource
}

export function InlineCitation({ source, className, ...props }: InlineCitationProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            data-slot="inline-citation"
            aria-label={`Source ${source.index}, ${source.label}`}
            className={cn(
              "lui-focus-ring lui-text-caption mx-0.5 inline-flex h-[20px] min-w-[20px] cursor-pointer items-center justify-center rounded-full bg-[var(--lui-citation-bg)] px-1.5 align-[0.12em] text-[var(--lui-fg-secondary)] tabular-nums",
              "transition-colors hover:bg-[var(--lui-surface-active)] aria-pressed:bg-[var(--lui-accent-signal)] aria-pressed:text-white motion-reduce:transition-none",
              className
            )}
            {...props}
          >
            {source.index}
          </button>
        </TooltipTrigger>
        <TooltipContent className="rounded-[var(--lui-radius-menu)] px-3.5 py-2 [overflow-wrap:anywhere]">
          {source.excerpt}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export type AnswerSegment = string | { sourceId: string }

export interface CitedAnswerProps extends Omit<React.ComponentProps<"div">, "children"> {
  sources: readonly CitedSource[]
  segments: readonly AnswerSegment[]
  defaultOpen?: boolean
  streaming?: boolean
  onOpenSource?: (source: CitedSource) => void
  /** Delegate the source list and selection to an external inspector. */
  sourcePanel?: { selectedId?: string; onSelect: (source: CitedSource) => void }
}

export function CitedAnswer({
  sources,
  segments,
  defaultOpen = false,
  streaming = false,
  onOpenSource,
  sourcePanel,
  className,
  ...props
}: CitedAnswerProps) {
  const [open, setOpen] = React.useState(defaultOpen)
  const [selectedId, setSelectedId] = React.useState<string>()
  const panelId = React.useId()
  const panel = React.useRef<HTMLDivElement>(null)
  const byId = new Map(sources.map((source) => [source.id, source]))
  const selected = byId.get(sourcePanel?.selectedId ?? selectedId ?? "") ?? sources[0]
  const content = segments.map((part) => typeof part === "string" ? part : byId.get(part.sourceId))
  const answer = content.map((part) => typeof part === "string" ? part : part ? `[${part.index}]` : "").join("")
  const { copied, copy } = useClipboard(answer)
  const copyLabel = copied ? "Copied answer" : "Copy answer"

  function revealSource() {
    panel.current?.scrollIntoView({ behavior: prefersReducedMotion() ? "instant" : "smooth", block: "nearest" })
  }

  function selectSource(id: string) {
    setSelectedId(id)
    setOpen(true)
    // A closed grid has no height until its disclosure transition finishes.
    if (open || prefersReducedMotion()) requestAnimationFrame(revealSource)
  }

  return (
    <div data-slot="cited-answer" className={cn("min-w-0 text-[var(--lui-fg)]", className)} {...props}>
      <div data-slot="answer-text" aria-busy={streaming} className="lui-text-body whitespace-pre-wrap [overflow-wrap:anywhere]">
        {content.map((part, index) => typeof part === "string" ? part : part ? (
          <InlineCitation
            key={index}
            source={part}
            aria-controls={sourcePanel ? undefined : panelId}
            aria-pressed={sourcePanel ? sourcePanel.selectedId === part.id : open && selected.id === part.id}
            onClick={() => sourcePanel ? sourcePanel.onSelect(part) : selectSource(part.id)}
          />
        ) : null)}
        {streaming ? <span aria-hidden="true" className="lui-stream-cursor ml-1 inline-block h-[0.9em] w-0.5 rounded-full bg-[var(--lui-accent)] align-[-0.08em]" /> : null}
      </div>
      <div className="mt-3 flex min-h-8 items-center justify-between gap-2 text-[var(--lui-fg-muted)]">
        {selected ? (
          <button
            type="button"
            aria-controls={sourcePanel ? undefined : panelId}
            aria-expanded={sourcePanel ? undefined : open}
            className="lui-focus-ring lui-text-meta inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full hover:text-[var(--lui-fg)]"
            onClick={() => sourcePanel ? sourcePanel.onSelect(selected) : setOpen(!open)}
          >
            {sources.length} {sources.length === 1 ? "source" : "sources"}
            {sourcePanel ? <ArrowUpRight aria-hidden="true" className="size-3.5" /> : (
              <ChevronDown aria-hidden="true" strokeWidth={1.6} className={cn("size-3.5 transition-transform motion-reduce:transition-none", open && "rotate-180")} />
            )}
          </button>
        ) : null}
        <button
          type="button"
          className="lui-tool-copy lui-focus-ring relative ml-auto inline-grid size-6 shrink-0 cursor-pointer place-items-center rounded-md hover:bg-[var(--lui-surface-hover)] hover:text-[var(--lui-fg)]"
          aria-label={copyLabel}
          title={copyLabel}
          data-copied={copied ? "" : undefined}
          onClick={copy}
        >
          <Copy aria-hidden="true" strokeWidth={1.6} className="lui-tool-copy-icon absolute size-3.5" />
          <Check aria-hidden="true" className="lui-tool-copy-check absolute size-3.5 text-[var(--lui-accent-signal)]" />
        </button>
        <span role="status" className="sr-only">{copied ? copyLabel : ""}</span>
      </div>
      {selected && !sourcePanel ? (
        <div
          ref={panel}
          id={panelId}
          data-slot="answer-sources"
          data-state={open ? "open" : "closed"}
          className="lui-grid-disclosure scroll-mb-4"
          inert={!open}
          aria-hidden={!open}
          onTransitionEnd={(event) => {
            if (open && event.target === event.currentTarget && event.propertyName === "grid-template-rows") revealSource()
          }}
        >
          <div>
            <div className="flex flex-wrap gap-2 px-1 pt-2 pb-4">
              {sources.map((source) => (
                <CitationPill
                  key={source.id}
                  index={source.index}
                  label={source.label}
                  aria-pressed={selected.id === source.id}
                  className="aria-pressed:text-[var(--lui-accent-signal)] aria-pressed:[&>span]:text-[var(--lui-accent-signal)]"
                  onSelect={() => selectSource(source.id)}
                />
              ))}
            </div>
            <div aria-live="polite" aria-atomic="true">
              <blockquote key={selected.id} className="lui-blur-in flex flex-col gap-1 border-l border-[var(--lui-border-strong)] pl-3.5 [overflow-wrap:anywhere]">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[length:var(--lui-text-meta)] font-medium tracking-[var(--lui-tracking-meta)]">{selected.title ?? selected.label}</span>
                  {onOpenSource ? (
                    <button
                      type="button"
                      className="lui-focus-ring inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--lui-fg-muted)] hover:text-[var(--lui-fg)]"
                      aria-label={`Open source ${selected.index}`}
                      title="Open source"
                      onClick={() => onOpenSource(selected)}
                    >
                      <ArrowUpRight aria-hidden="true" strokeWidth={1.6} className="size-4" />
                    </button>
                  ) : null}
                </div>
                <p className="lui-text-body whitespace-pre-wrap text-[var(--lui-fg-secondary)]">{selected.excerpt}</p>
                {selected.meta ? <span className="lui-text-caption text-[var(--lui-fg-muted)]">{selected.meta}</span> : null}
              </blockquote>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
