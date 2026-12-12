import * as React from "react"
import { ChevronDown, Maximize2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/ui/code-block"
import { Heading, Text } from "@/components/ui/typography"
import { cn } from "@/lib/utils"

export interface ShowcaseSectionProps {
  id: string
  title: string
  description: string
  registryItem: string
  additionalRegistryItems?: readonly string[]
  usageCode: string
  children: React.ReactNode
  headingLevel?: 2 | 3
  previewUrl?: string
}

export function ShowcaseSection({
  id,
  title,
  description,
  registryItem,
  additionalRegistryItems = [],
  usageCode,
  children,
  headingLevel = 2,
  previewUrl,
}: ShowcaseSectionProps) {
  const [showCode, setShowCode] = React.useState(false)
  const panelId = React.useId()
  const itemUrls = [registryItem, ...additionalRegistryItems].map((name) => `https://litchiessay.github.io/litchi-ui/r/${name}.json`)
  const installCmd = `npx shadcn@latest add ${itemUrls.join(" ")}`

  return (
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      className="flex min-w-0 flex-col gap-4 outline-none"
    >
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-x-5 gap-y-1">
        <div className="flex min-w-0 flex-col gap-1 sm:flex-1">
          <Heading as={headingLevel === 3 ? "h3" : "h2"} id={`${id}-title`} level="page">
            {title}
          </Heading>
          <Text tone="muted" className="max-w-xl">
            {description}
          </Text>
        </div>

        {previewUrl && (
          <Button asChild variant="ghost" size="sm">
            <a href={previewUrl} target="_blank" rel="noreferrer">
              <Maximize2 aria-hidden="true" /> Full page
            </a>
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowCode((prev) => !prev)}
          aria-expanded={showCode}
          aria-controls={panelId}
          iconRight={<ChevronDown aria-hidden="true" className={cn(showCode && "rotate-180")} strokeWidth={1.5} />}
          className="-ml-3.5 sm:-mr-3.5 sm:ml-0"
        >
          {showCode ? "Hide code" : "Install & code"}
        </Button>
      </div>

      {previewUrl ? children : <div
        className={cn(
          "min-w-0 rounded-[var(--lui-radius-card)] bg-[var(--lui-surface-subtle)] [--lui-tool-stack-ring:var(--lui-surface-subtle)]",
          headingLevel === 3 ? "px-6 py-12 sm:px-10" : "px-5 py-7 sm:px-8 sm:py-8"
        )}
      >
        {children}
      </div>}

      {showCode ? (
        <div id={panelId} className="lui-blur-in grid min-w-0 gap-3">
          <CodeBlock filename="Install via shadcn CLI" language="bash" code={installCmd} wrapLines />
          <CodeBlock filename={`${registryItem}.tsx`} language="tsx" code={usageCode} showLineNumbers />
        </div>
      ) : null}
    </section>
  )
}
