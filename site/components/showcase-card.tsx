import * as React from "react"
import { Code2, ChevronDown, ChevronUp } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/ui/code-block"
import { cn } from "@/lib/utils"

export interface ShowcaseSectionProps {
  id: string
  index: string
  title: string
  description: string
  registryItem: string
  usageCode: string
  children: React.ReactNode
  stageClassName?: string
}

export function ShowcaseSection({
  id,
  index,
  title,
  description,
  registryItem,
  usageCode,
  children,
  stageClassName,
}: ShowcaseSectionProps) {
  const [showCode, setShowCode] = React.useState(false)
  const installCmd = `npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/${registryItem}.json`

  return (
    <section
      id={id}
      className="scroll-mt-24 flex flex-col gap-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[11.5px] font-medium tracking-wider text-[var(--lui-fg-subtle)]">
              {index}
            </span>
            <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--lui-fg)]">
              {title}
            </h2>
          </div>
          <p className="max-w-2xl text-[14px] leading-relaxed text-[var(--lui-fg-muted)]">
            {description}
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => setShowCode((prev) => !prev)}
          icon={<Code2 />}
          iconRight={showCode ? <ChevronUp /> : <ChevronDown />}
          className="self-start sm:self-auto"
        >
          {showCode ? "Hide code" : "Install & code"}
        </Button>
      </div>

      <div
        className={cn(
          "site-stage-grid rounded-[var(--lui-radius-card)] border border-[var(--lui-border)] bg-[var(--lui-surface)] p-5 sm:p-7 [box-shadow:var(--lui-shadow-card)]",
          stageClassName
        )}
      >
        {children}
      </div>

      {showCode ? (
        <div className="lui-blur-in grid gap-3 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <CodeBlock
              filename="Install via shadcn CLI"
              language="bash"
              code={installCmd}
            />
          </div>
          <div className="lg:col-span-7">
            <CodeBlock
              filename={`${registryItem}.tsx`}
              language="tsx"
              code={usageCode}
              showLineNumbers
            />
          </div>
        </div>
      ) : null}
    </section>
  )
}
