import * as React from "react"
import { Check, ChevronDown, ChevronUp, Copy, Terminal } from "lucide-react"

import { Button, type ButtonProps } from "@/components/ui/button"
import { useClipboard } from "@/lib/clipboard"
import { cn } from "@/lib/utils"

interface CopyButtonProps extends Pick<ButtonProps, "className" | "size" | "variant"> {
  text: string
  targetLabel: string
  onCopy?: (text: string) => void
}

function CopyButton({
  text,
  targetLabel,
  onCopy,
  size = "sm",
  variant = "secondary",
  className,
}: CopyButtonProps) {
  const { copied, copy } = useClipboard(text)

  const label = `${copied ? "Copied" : "Copy"} ${targetLabel}`
  return (
    <>
      <Button
        size={size}
        variant={variant}
        aria-label={label}
        title={label}
        onClick={async () => { if (await copy()) onCopy?.(text) }}
        className={className}
        morphKey={label}
        icon={copied ? <Check aria-hidden="true" className="text-[var(--lui-success)]" /> : <Copy aria-hidden="true" />}
      >
        {size === "icon" ? null : copied ? "Copied" : "Copy"}
      </Button>
      <span role="status" className="sr-only">{copied ? label : ""}</span>
    </>
  )
}

export interface CodeBlockProps
  extends Omit<React.ComponentProps<"div">, "onCopy"> {
  code: string
  language?: string
  filename?: string
  showLineNumbers?: boolean
  wrapLines?: boolean
  /** Collapse code block with a soft gradient mask when line count exceeds this threshold. */
  maxCollapsedLines?: number
  /** Show the one-click copy button in the header bar. Defaults to true. */
  copyable?: boolean
  /** Optional callback triggered after a successful copy. */
  onCopy?: (code: string) => void
}

function CodeBlock({
  code,
  language,
  filename,
  showLineNumbers = false,
  wrapLines = false,
  maxCollapsedLines,
  copyable = true,
  onCopy,
  className,
  ref,
  ...props
}: CodeBlockProps) {
  const [expanded, setExpanded] = React.useState(false)
  const [wrappedOverflow, setWrappedOverflow] = React.useState(false)
  const preRef = React.useRef<HTMLPreElement>(null)
  const codeId = React.useId()

  const trimmedCode = React.useMemo(() => code.replace(/\n$/, ""), [code])
  const lines = React.useMemo(() => trimmedCode.split("\n"), [trimmedCode])

  const isCollapsible =
    typeof maxCollapsedLines === "number" &&
    maxCollapsedLines > 0 &&
    (lines.length > maxCollapsedLines || (wrapLines && wrappedOverflow))
  const isCollapsed = isCollapsible && !expanded

  React.useLayoutEffect(() => {
    const pre = preRef.current
    const code = pre?.firstElementChild
    if (!wrapLines || !maxCollapsedLines || !pre || !code) return

    const measure = () => {
      const lineHeight = parseFloat(window.getComputedStyle(pre).lineHeight)
      setWrappedOverflow(code.getBoundingClientRect().height > lineHeight * maxCollapsedLines + 1)
    }
    measure()
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure)
      return () => window.removeEventListener("resize", measure)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(code)
    return () => observer.disconnect()
  }, [wrapLines, maxCollapsedLines, trimmedCode])

  const headerLabel = filename || language || "code"
  const showHeader = Boolean(filename || language || copyable)

  return (
    <div
      ref={ref}
      data-slot="code-block"
      className={cn(
        "overflow-hidden rounded-[var(--lui-radius-field)] bg-[var(--lui-code-bg)] text-[var(--lui-code-fg)] [box-shadow:var(--lui-shadow-card)]",
        className
      )}
      {...props}
    >
      {showHeader ? (
        <div
          data-slot="code-block-header"
          className="flex items-center justify-between gap-3 border-b border-[var(--lui-border-subtle)] px-4 py-2.5"
        >
          <div className="flex min-w-0 items-center gap-2">
            <Terminal className="size-3.5 shrink-0 text-[var(--lui-fg-muted)]" />
            <span className="truncate font-mono lui-text-caption text-[var(--lui-fg-secondary)]">
              {headerLabel}
            </span>
            {filename && language ? (
              <span className="shrink-0 rounded-full border border-[var(--lui-border)] bg-[var(--lui-surface)] px-2 py-0.5 font-mono lui-text-caption uppercase text-[var(--lui-fg-muted)]">
                {language}
              </span>
            ) : null}
          </div>

          {copyable ? (
            <CopyButton
              text={trimmedCode}
              targetLabel="code"
              onCopy={onCopy}
            />
          ) : null}
        </div>
      ) : null}

      <div className="relative">
        <pre
          ref={preRef}
          id={codeId}
          data-slot="code-block-pre"
          style={
            isCollapsed && maxCollapsedLines
              ? { maxHeight: `calc(${maxCollapsedLines}em * var(--lui-leading-body) + 2rem)` }
              : undefined
          }
          className={cn(
            "overflow-x-auto p-4 font-mono text-[length:var(--lui-text-meta)] leading-[var(--lui-leading-body)] tab-size-2",
            wrapLines && "whitespace-pre-wrap [overflow-wrap:anywhere]",
            isCollapsed && "overflow-hidden"
          )}
        >
          <code className={wrapLines ? "block" : undefined}>
            {lines.map((line, index) => (
              <span key={index} className="block min-h-[calc(1em*var(--lui-leading-body))]">
                {showLineNumbers ? (
                  <span
                    aria-hidden="true"
                    className="lui-text-caption mr-4 inline-block w-6 shrink-0 text-right text-[var(--lui-code-line-number)] select-none"
                  >
                    {index + 1}
                  </span>
                ) : null}
                <span>{line || " "}</span>
              </span>
            ))}
          </code>
        </pre>

        {isCollapsed ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, var(--lui-code-bg) 88%)",
            }}
          />
        ) : null}
      </div>

      {isCollapsible ? (
        <div className="flex items-center justify-center border-t border-[var(--lui-border)] bg-[var(--lui-code-header)] px-3 py-2">
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={codeId}
            onClick={() => setExpanded((prev) => !prev)}
            className="lui-focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--lui-radius-pill)] px-3.5 py-1 lui-text-caption text-[var(--lui-fg-secondary)] transition-colors hover:bg-[var(--lui-surface-hover)] hover:text-[var(--lui-fg)]"
          >
            {expanded ? (
              <>
                <ChevronUp className="size-3.5" />
                <span>{wrapLines ? "Collapse" : `Collapse (${lines.length} lines)`}</span>
              </>
            ) : (
              <>
                <ChevronDown className="size-3.5" />
                <span>{wrapLines ? "Expand all" : `Expand all ${lines.length} lines`}</span>
              </>
            )}
          </button>
        </div>
      ) : null}
    </div>
  )
}

export { CodeBlock, CopyButton }
