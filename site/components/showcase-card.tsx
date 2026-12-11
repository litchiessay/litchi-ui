import * as React from "react"
import { Code2, ChevronDown, ChevronUp } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/ui/code-block"
import { cn } from "@/lib/utils"

export interface ShowcaseSectionProps {
  id: string
  index?: string
  title: string
  description: string
  registryItem: string
  additionalRegistryItems?: readonly string[]
  usageCode: string
  children: React.ReactNode
  headingLevel?: 2 | 3
  className?: string
  stageClassName?: string
}

export function ShowcaseSection({
  id,
  index,
  title,
  description,
  registryItem,
  additionalRegistryItems = [],
  usageCode,
  children,
  headingLevel = 2,
  className,
  stageClassName,
}: ShowcaseSectionProps) {
  const [showCode, setShowCode] = React.useState(false)
  const panelId = React.useId()
  const itemUrls = [registryItem, ...additionalRegistryItems].map((name) => `https://litchiessay.github.io/litchi-ui/r/${name}.json`)
  const installCmd = `npx shadcn@latest add ${itemUrls.join(" ")}`
  const Heading = headingLevel === 3 ? "h3" : "h2"

  return (
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      className={cn("flex min-w-0 flex-col gap-4 outline-none", className)}
    >
      <div className={cn(
        "min-w-0 gap-3",
        headingLevel === 3
          ? "grid grid-cols-[minmax(0,1fr)_auto] items-start"
          : "flex flex-col sm:flex-row sm:items-end sm:justify-between"
      )}>
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-2.5">
            {index ? (
              <span className="font-mono text-[11.5px] font-medium tracking-wider text-[var(--lui-fg-subtle)]">
                {index}
              </span>
            ) : null}
            <Heading id={`${id}-title`} className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--lui-fg)]">
              {title}
            </Heading>
          </div>
          <p className="max-w-2xl text-[14px] leading-relaxed text-[var(--lui-fg-muted)]">
            {description}
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => setShowCode((prev) => !prev)}
          aria-expanded={showCode}
          aria-controls={panelId}
          icon={<Code2 />}
          iconRight={showCode ? <ChevronUp /> : <ChevronDown />}
          className="self-start max-md:min-h-10"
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
        <div id={panelId} className={cn("lui-blur-in grid min-w-0 gap-3", headingLevel === 2 && "lg:grid-cols-12")}>
          <div className={cn("min-w-0", headingLevel === 2 && "lg:col-span-5")}>
            <CodeBlock
              filename="Install via shadcn CLI"
              language="bash"
              code={installCmd}
            />
          </div>
          <div className={cn("min-w-0", headingLevel === 2 && "lg:col-span-7")}>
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
