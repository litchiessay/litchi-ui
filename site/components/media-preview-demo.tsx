import * as React from "react"

import { Attachment, AttachmentGroup } from "@/components/ui/attachment"
import { MediaPreview, type MediaPreviewItem, type MediaPreviewPdfContext } from "@/components/ui/media-preview"
import { Heading } from "@/components/ui/typography"
import rubricUrl from "@site/assets/grade7-rubric.pdf?url&no-inline"
import workflowUrl from "@site/assets/review-workflow.svg?no-inline"
import scanPngUrl from "@site/assets/river-walk-scan.png"
import scanSvgUrl from "@site/assets/river-walk-scan.svg?no-inline"

const rubricPages = [
  {
    title: "Writing feedback",
    summary: "Review of A walk by the river.",
    rows: [
      ["Observation", "The ribbon of light gives the reader a clear image."],
      ["Sequence", "The walk moves from the house to the bridge in order."],
      ["Next step", "Add one sound before you describe the leaf."],
    ],
  },
  {
    title: "Revise one paragraph",
    summary: "Use a detail you could have heard at the bridge.",
    rows: [
      ["Read", "Find the sentence where you first lean over the rail."],
      ["Draft", "Describe the water, the wind, or your footsteps."],
      ["Reread", "Keep the sound that best fits the pace of the walk."],
    ],
  },
  {
    title: "Review your draft",
    summary: "Read the finished paragraph aloud before submitting.",
    rows: [
      ["Setting", "The reader can picture where you are standing."],
      ["Detail", "A specific sound supports the image of the river."],
      ["Ending", "The final sentence leaves room for a quiet pause."],
    ],
  },
]

function RubricPage({ page, zoom, rotation, onPageCountChange, onReady }: MediaPreviewPdfContext) {
  React.useEffect(() => {
    onPageCountChange(rubricPages.length)
    onReady()
  }, [onPageCountChange, onReady])

  const content = rubricPages[page - 1]
  return (
    <div className="absolute inset-0 overflow-auto">
      <div className="grid min-h-full min-w-full place-items-center p-3 sm:p-5">
        <article
          aria-label={`Rubric page ${page}`}
          className="grid w-full max-w-[400px] gap-4 rounded-sm bg-[#fffefa] p-5 text-[#232322] [box-shadow:var(--lui-shadow-float)] sm:p-6"
          style={{ transform: `rotate(${rotation}deg) scale(${zoom})` }}
        >
          <header className="flex flex-col gap-1 border-b border-[#deddd7] pb-3">
            <p className="lui-text-caption font-mono text-[#5c5b57]">Grade 7 · Writing</p>
            <h3 className="lui-text-page">{content.title}</h3>
            <p className="lui-text-meta text-[#53524d]">{content.summary}</p>
          </header>
          <dl className="m-0 grid gap-2.5">
            {content.rows.map(([term, description]) => (
              <div className="grid gap-0.5" key={term}>
                <dt className="lui-text-meta font-semibold">{term}</dt>
                <dd className="lui-text-meta m-0 text-[#53524d]">{description}</dd>
              </div>
            ))}
          </dl>
          <p className="lui-text-caption border-t border-[#deddd7] pt-2 font-mono text-[#5c5b57]">{page} / {rubricPages.length}</p>
        </article>
      </div>
    </div>
  )
}

function ScanAnnotation() {
  return (
    <>
      <span aria-hidden="true" className="absolute top-[52%] left-[36%] h-[3.5%] w-[42%] rounded-sm bg-[var(--lui-accent-range)]" />
      <span className="absolute top-[56.5%] right-[6%] inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--lui-surface-elevated)] px-2 py-1 [box-shadow:var(--lui-shadow-paper)]">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-[var(--lui-accent-signal)]" />
        <span className="lui-text-caption font-medium text-[var(--lui-accent-signal)]">Vivid image</span>
      </span>
    </>
  )
}

const scan: MediaPreviewItem = {
  id: "river-walk-scan",
  kind: "image",
  title: "river-walk-scan.svg",
  src: scanSvgUrl,
  alt: "Handwritten essay draft titled A walk by the river",
  meta: "720 × 860 · Essay draft",
  overlay: <ScanAnnotation />,
}

const rubric: MediaPreviewItem = {
  id: "grade7-rubric",
  kind: "pdf",
  title: "grade7-rubric.pdf",
  src: rubricUrl,
  meta: "3 pages · Writing feedback",
}

const examples: readonly MediaPreviewItem[] = [scan, {
  id: "review-workflow",
  kind: "image",
  title: "review-workflow.svg",
  src: workflowUrl,
  alt: "Essay review workflow from scan intake to student feedback",
  meta: "840 × 610 · Workflow",
}, rubric]

const attachments: readonly MediaPreviewItem[] = [
  { ...scan, title: "river-walk-scan.png", src: scanPngUrl },
  { ...rubric, renderPdf: (context) => <RubricPage {...context} /> },
]

export function MediaPreviewDemo() {
  const [activeIndex, setActiveIndex] = React.useState(0)
  const [open, setOpen] = React.useState(false)

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <MediaPreview items={examples} allowFullscreen renderPdf={(context) => <RubricPage {...context} />} />
      <div className="flex min-w-0 flex-col gap-2.5">
        <Heading as="h3" level="section">Attachments</Heading>
        <AttachmentGroup>
          {attachments.map((item, index) => (
            <Attachment
              key={item.id}
              name={item.title}
              size={item.kind === "image" ? "720 × 860" : "3 pages"}
              previewUrl={item.kind === "image" ? item.src : undefined}
              onPreview={() => { setActiveIndex(index); setOpen(true) }}
            />
          ))}
        </AttachmentGroup>
      </div>
      <MediaPreview items={attachments} mode="dialog" activeIndex={activeIndex} onActiveIndexChange={setActiveIndex} open={open} onOpenChange={setOpen} />
    </div>
  )
}

export const MEDIA_PREVIEW_USAGE = `import { useState } from "react"
import { Attachment } from "@/components/ui/attachment"
import { MediaPreview, type MediaPreviewItem } from "@/components/ui/media-preview"

export function Example({ items }: { items: readonly MediaPreviewItem[] }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [open, setOpen] = useState(false)

  return (
    <>
      <MediaPreview items={items} allowFullscreen />
      {items.map((item, index) => (
        <Attachment key={item.id} name={item.title} onPreview={() => {
          setActiveIndex(index)
          setOpen(true)
        }} />
      ))}
      <MediaPreview items={items} mode="dialog" open={open} onOpenChange={setOpen}
        activeIndex={activeIndex} onActiveIndexChange={setActiveIndex} />
    </>
  )
}`
