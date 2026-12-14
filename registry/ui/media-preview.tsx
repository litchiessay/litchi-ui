"use client"

import * as React from "react"
import {
  ChevronLeft, ChevronRight, Download, ExternalLink, FileText, ImageOff,
  Maximize2, Minus, Plus, RotateCw, X, type LucideIcon,
} from "lucide-react"
import { Dialog as DialogPrimitive } from "radix-ui"

import { Button, type ButtonProps } from "@/components/ui/button"
import { Dialog, DialogClose, DialogOverlay, DialogPortal, DialogTrigger } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

export interface MediaPreviewItem {
  id: string
  kind: "image" | "pdf"
  src: string
  title: string
  meta?: string
  alt?: string
  downloadUrl?: string
  downloadName?: string
  pageCount?: number
  /** Position annotations relative to the image, for example with percentage coordinates. */
  overlay?: React.ReactNode
  renderPdf?: (context: MediaPreviewPdfContext) => React.ReactNode
}

export interface MediaPreviewPdfContext {
  item: MediaPreviewItem
  /** One-based page number. */
  page: number
  pageCount: number | undefined
  /** Scale relative to fit, where 1 is 100%. */
  zoom: number
  /** Clockwise rotation in degrees. */
  rotation: number
  onPageCountChange: (count: number) => void
  onReady: () => void
  onError: (error?: unknown) => void
}

export type MediaPreviewProps = {
  activeIndex?: number
  defaultActiveIndex?: number
  onActiveIndexChange?: (index: number) => void
  mode?: "inline" | "dialog"
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  renderPdf?: MediaPreviewItem["renderPdf"]
  allowFullscreen?: boolean
  onDownload?: (item: MediaPreviewItem) => void
} & (
  | { items: readonly MediaPreviewItem[]; item?: never }
  | { item: MediaPreviewItem; items?: never }
)

type Point = { x: number; y: number }
type Dimensions = { width: number; height: number }
type Transform = { zoom: number; rotation: number; pan: Point }
type UpdateTransform = (update: (transform: Transform) => Transform) => void

const MIN_ZOOM = 0.25
const MAX_ZOOM = 4
const ZOOM_STEP = 0.25
const FIT: Transform = { zoom: 1, rotation: 0, pan: { x: 0, y: 0 } }
const interactive = "button, a, input, textarea, select, [contenteditable], [role='textbox'], [role='slider']"

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function normalizePageCount(count: number | undefined) {
  return count !== undefined && Number.isFinite(count) && count >= 1 ? Math.trunc(count) : undefined
}

function zoomAt(transform: Transform, requested: number, from?: Point, to = from): Transform {
  const zoom = clamp(requested, MIN_ZOOM, MAX_ZOOM)
  if (zoom <= 1) return { ...transform, zoom, pan: FIT.pan }
  if (!from || !to) return { ...transform, zoom }

  const ratio = zoom / transform.zoom
  return {
    ...transform,
    zoom,
    pan: {
      x: to.x + (transform.pan.x - from.x) * ratio,
      y: to.y + (transform.pan.y - from.y) * ratio,
    },
  }
}

function relativeToCenter(element: HTMLElement, point: Point): Point {
  const rect = element.getBoundingClientRect()
  return { x: point.x - rect.left - rect.width / 2, y: point.y - rect.top - rect.height / 2 }
}

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function midpoint(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
}

function PreviewButton({ icon: Icon, label, ...props }: Omit<ButtonProps, "icon"> & { icon: LucideIcon; label: string }) {
  return <Button {...props} size="sm" variant="ghost" morph={false} aria-label={label} title={label} icon={<Icon aria-hidden="true" strokeWidth={1.65} />} />
}

function PreviewPagination({ unit, current, total, onChange }: {
  unit: "file" | "page"
  current: number
  total: number | undefined
  onChange: (value: number) => void
}) {
  return (
    <div role="group" aria-label={`${unit === "file" ? "File" : "Page"} navigation`} className={cn(
      "flex shrink-0 items-center rounded-full",
      unit === "file" && "bg-[var(--lui-surface-elevated)] p-0.5 [box-shadow:var(--lui-shadow-paper)]",
    )}>
      <PreviewButton icon={ChevronLeft} label={`Previous ${unit}`} disabled={current <= 1} onClick={() => onChange(current - 1)} />
      <span aria-live="polite" className="lui-text-caption min-w-11 px-0.5 text-center font-mono whitespace-nowrap tabular-nums text-[var(--lui-fg-secondary)]">
        {current} / {total ?? "…"}
      </span>
      <PreviewButton icon={ChevronRight} label={`Next ${unit}`} disabled={!total || current >= total} onClick={() => onChange(current + 1)} />
    </div>
  )
}

function PreviewSkeleton() {
  return (
    <div role="status" className="pointer-events-none absolute inset-0 grid place-items-center">
      <span className="sr-only">Loading preview</span>
      <span aria-hidden="true" className="h-[78%] w-[68%] max-w-[368px] rounded-2xl bg-[var(--lui-subtle)] [box-shadow:var(--lui-shadow-paper)]" />
    </div>
  )
}

function ImagePreview({ item, transform, updateTransform }: {
  item: MediaPreviewItem
  transform: Transform
  updateTransform: UpdateTransform
}) {
  const viewport = React.useRef<HTMLDivElement>(null)
  const pointers = React.useRef(new Map<number, Point>())
  const [available, setAvailable] = React.useState<Dimensions>({ width: 0, height: 0 })
  const [natural, setNatural] = React.useState<Dimensions>()
  const [failed, setFailed] = React.useState(false)
  const [attempt, setAttempt] = React.useState(0)
  const { zoom, rotation, pan } = transform
  const turned = rotation % 180 !== 0
  const fit = natural ? Math.min(
    available.width / (turned ? natural.height : natural.width),
    available.height / (turned ? natural.width : natural.height),
    1,
  ) : 0
  const ready = Boolean(natural && fit > 0 && !failed)

  React.useLayoutEffect(() => {
    const element = viewport.current
    if (!element) return
    const measure = () => setAvailable({ width: element.clientWidth, height: element.clientHeight })
    measure()
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure)
      return () => window.removeEventListener("resize", measure)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  React.useEffect(() => {
    const element = viewport.current
    if (!element || !ready) return
    // React's wheel listener is passive. Consume this gesture before it reaches browser zoom.
    const onWheel = (event: WheelEvent) => {
      if ((!event.ctrlKey && !event.metaKey) || (event.target instanceof Element && event.target.closest(interactive))) return
      event.preventDefault()
      const anchor = relativeToCenter(element, { x: event.clientX, y: event.clientY })
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientHeight : 1
      const ratio = Math.exp(-event.deltaY * unit * 0.002)
      updateTransform((view) => zoomAt(view, view.zoom * ratio, anchor))
    }
    element.addEventListener("wheel", onWheel, { passive: false })
    return () => element.removeEventListener("wheel", onWheel)
  }, [ready, updateTransform])

  const startPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!ready || event.button !== 0 || pointers.current.size >= 2 || (event.pointerType !== "touch" && zoom <= 1)) return
    if (event.target instanceof Element && event.target.closest(interactive)) return
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const movePointer = (event: React.PointerEvent<HTMLDivElement>) => {
    const previous = pointers.current.get(event.pointerId)
    if (!previous) return
    const next = { x: event.clientX, y: event.clientY }
    pointers.current.set(event.pointerId, next)

    if (pointers.current.size === 2) {
      const peer = Array.from(pointers.current.entries()).find(([id]) => id !== event.pointerId)?.[1]
      if (!peer) return
      const from = relativeToCenter(event.currentTarget, midpoint(previous, peer))
      const to = relativeToCenter(event.currentTarget, midpoint(next, peer))
      const ratio = distance(next, peer) / Math.max(distance(previous, peer), 1)
      updateTransform((view) => zoomAt(view, view.zoom * ratio, from, to))
      return
    }

    updateTransform((view) => view.zoom > 1 ? {
      ...view,
      pan: { x: view.pan.x + next.x - previous.x, y: view.pan.y + next.y - previous.y },
    } : view)
  }

  const endPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId)
  }

  return (
    <>
      {!ready && !failed && <PreviewSkeleton />}
      <div
        ref={viewport}
        data-slot="media-preview-image-viewport"
        className={cn("absolute inset-3 flex items-center justify-center sm:inset-5", ready && zoom > 1 && "touch-none cursor-grab active:cursor-grabbing")}
        onPointerDown={startPointer}
        onPointerMove={movePointer}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onLostPointerCapture={endPointer}
        onDoubleClick={(event) => {
          if (!ready || (event.target instanceof Element && event.target.closest(interactive))) return
          const anchor = relativeToCenter(event.currentTarget, { x: event.clientX, y: event.clientY })
          updateTransform((view) => zoomAt(view, view.zoom === 1 ? 2 : 1, anchor))
        }}
      >
        {failed ? (
          <div className="flex flex-col items-center gap-3 text-center" role="status">
            <ImageOff aria-hidden="true" className="size-5 text-[var(--lui-fg-muted)]" strokeWidth={1.5} />
            <p className="lui-text-meta text-[var(--lui-fg-secondary)]">This image couldn’t be loaded.</p>
            <Button size="sm" variant="secondary" onClick={() => { setFailed(false); setAttempt((value) => value + 1) }}>Retry</Button>
          </div>
        ) : (
          <div
            data-slot="media-preview-image-canvas"
            className={cn("relative shrink-0 touch-none rounded-sm [box-shadow:var(--lui-shadow-float)]", !ready && "invisible")}
            style={{
              width: natural ? natural.width * fit : 0,
              height: natural ? natural.height * fit : 0,
              transform: `translate(${pan.x}px, ${pan.y}px) rotate(${rotation}deg) scale(${zoom})`,
            }}
          >
            <img
              key={attempt}
              src={item.src}
              alt={item.alt ?? item.title}
              draggable={false}
              className="absolute inset-0 block size-full rounded-[inherit] select-none"
              onLoad={({ currentTarget: image }) => setNatural({ width: image.naturalWidth, height: image.naturalHeight })}
              onError={() => { setNatural(undefined); setFailed(true) }}
            />
            {ready && item.overlay != null && (
              <div data-slot="media-preview-image-overlay" className="pointer-events-none absolute inset-0">{item.overlay}</div>
            )}
          </div>
        )}
      </div>
    </>
  )
}

function PdfFallback({ item, unavailable, download }: { item: MediaPreviewItem; unavailable?: boolean; download: () => void }) {
  return (
    <div className="flex size-full flex-col items-center justify-center gap-3 px-3 text-center" role="status">
      <FileText aria-hidden="true" className="size-5 text-[var(--lui-fg-muted)]" strokeWidth={1.5} />
      <p className="lui-text-meta text-[var(--lui-fg-secondary)]">
        {unavailable ? "PDF preview is unavailable in this browser." : "This PDF couldn’t be loaded."}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button asChild size="sm" variant="secondary"><a href={item.src} target="_blank" rel="noreferrer">Open in new tab</a></Button>
        <Button size="sm" variant="secondary" onClick={download}>Download PDF</Button>
      </div>
    </div>
  )
}

function AdaptedPdfPreview({ renderPdf, view, download }: {
  renderPdf: NonNullable<MediaPreviewItem["renderPdf"]>
  view: Omit<MediaPreviewPdfContext, "onReady" | "onError">
  download: () => void
}) {
  const [status, setStatus] = React.useState<"loading" | "ready" | "error">("loading")
  const onReady = React.useCallback(() => setStatus("ready"), [])
  const onError = React.useCallback(() => setStatus("error"), [])

  if (status === "error") return <PdfFallback item={view.item} download={download} />
  return (
    <>
      {status === "loading" && <PreviewSkeleton />}
      <div className="relative size-full min-w-0">{renderPdf({ ...view, onReady, onError })}</div>
    </>
  )
}

function nativePdfSource(src: string, page: number, zoom: number) {
  const separator = src.indexOf("#")
  const base = separator < 0 ? src : src.slice(0, separator)
  const options = new URLSearchParams(separator < 0 ? "" : src.slice(separator + 1))
  options.set("page", String(page))
  if (zoom === 1) {
    options.delete("zoom")
    options.set("view", "Fit")
  } else {
    options.delete("view")
    options.set("zoom", String(Math.round(zoom * 100)))
  }
  return `${base}#${options}`
}

function NativePdfPreview({ item, page, zoom, download }: { item: MediaPreviewItem; page: number; zoom: number; download: () => void }) {
  const [status, setStatus] = React.useState<"checking" | "supported" | "unavailable" | "error">("checking")
  const [loadedSource, setLoadedSource] = React.useState<string>()

  React.useEffect(() => {
    if (!navigator.pdfViewerEnabled) {
      setStatus("unavailable")
      return
    }

    let url: URL
    try {
      url = new URL(item.src, document.baseURI)
    } catch {
      setStatus("error")
      return
    }
    if (url.origin !== window.location.origin || (url.protocol !== "http:" && url.protocol !== "https:")) {
      setStatus("supported")
      return
    }

    // Browsers do not expose HTTP failures from iframe navigation to the parent.
    const controller = new AbortController()
    fetch(url, { method: "HEAD", signal: controller.signal }).then((response) => {
      if (controller.signal.aborted) return
      const headUnsupported = response.status === 405 || response.status === 501
      const nonEmbeddable = response.headers.get("content-type")?.includes("text/html") ||
        response.headers.get("content-disposition")?.toLowerCase().startsWith("attachment")
      setStatus(headUnsupported || (response.ok && !nonEmbeddable) ? "supported" : "error")
    }).catch(() => {
      if (!controller.signal.aborted) setStatus("error")
    })
    return () => controller.abort()
  }, [item.src])

  if (status === "error" || status === "unavailable") {
    return <PdfFallback item={item} unavailable={status === "unavailable"} download={download} />
  }
  if (status === "checking") return <PreviewSkeleton />

  const source = nativePdfSource(item.src, page, zoom)
  return (
    <>
      {loadedSource !== source && <PreviewSkeleton />}
      <iframe
        key={source}
        src={source}
        title={item.title}
        className="absolute inset-0 block size-full border-0"
        onLoad={() => setLoadedSource(source)}
        onError={() => setStatus("error")}
      />
    </>
  )
}

export function MediaPreview({
  items, item: singleItem, activeIndex, defaultActiveIndex = 0, onActiveIndexChange,
  mode = "inline", open, defaultOpen = false, onOpenChange, renderPdf, allowFullscreen = false, onDownload,
}: MediaPreviewProps) {
  const files = items ?? (singleItem ? [singleItem] : [])
  const [localIndex, setLocalIndex] = React.useState(defaultActiveIndex)
  const [localOpen, setLocalOpen] = React.useState(defaultOpen)
  const [fullscreen, setFullscreen] = React.useState(false)
  const dialog = mode === "dialog"
  const isOpen = dialog ? open ?? localOpen : allowFullscreen && fullscreen
  const requestedIndex = activeIndex ?? localIndex
  const index = clamp(Number.isFinite(requestedIndex) ? Math.trunc(requestedIndex) : 0, 0, Math.max(0, files.length - 1))
  const item = files[index]
  const source = JSON.stringify([item?.id, item?.kind, item?.src])
  const [view, setView] = React.useState(() => ({ source, transform: FIT, page: 1, reportedPages: undefined as number | undefined }))
  const dialogRef = React.useRef<HTMLDivElement>(null)
  const returnFocus = React.useRef<HTMLElement>(null)
  const downloadLink = React.useRef<HTMLAnchorElement>(null)
  const nativePdfLink = React.useRef<HTMLAnchorElement>(null)

  if (view.source !== source) setView({ source, transform: FIT, page: 1, reportedPages: undefined })

  const updateTransform: UpdateTransform = React.useCallback((update) => {
    setView((current) => current.source === source ? { ...current, transform: update(current.transform) } : current)
  }, [source])

  const onPageCountChange = React.useCallback((count: number) => {
    const reportedPages = normalizePageCount(count)
    if (!reportedPages) return
    setView((current) => current.source === source && current.reportedPages !== reportedPages
      ? { ...current, reportedPages, page: Math.min(current.page, reportedPages) }
      : current)
  }, [source])

  if (!item) return null

  const adapter = item.kind === "pdf" ? item.renderPdf ?? renderPdf : undefined
  const nativePdf = item.kind === "pdf" && !adapter
  const pageCount = view.reportedPages ?? normalizePageCount(item.pageCount)
  const page = Math.min(view.page, pageCount ?? 1)
  const { transform } = view
  const { zoom, rotation } = transform
  const canRotate = item.kind === "image" || Boolean(adapter)

  const changeFile = (next: number) => {
    if (next < 0 || next >= files.length || next === index) return
    if (activeIndex === undefined) setLocalIndex(next)
    onActiveIndexChange?.(next)
  }
  const changePage = (next: number) => setView((current) => ({ ...current, page: clamp(next, 1, pageCount ?? 1) }))
  const changeOpen = (next: boolean) => {
    if (!dialog) {
      setFullscreen(next)
      return
    }
    if (open === undefined) setLocalOpen(next)
    onOpenChange?.(next)
  }
  const changeZoom = (step: number) => updateTransform((current) => zoomAt(current, current.zoom + step))
  const reset = () => updateTransform(() => FIT)
  const rotate = () => updateTransform((current) => ({ ...current, rotation: (current.rotation + 90) % 360 }))

  const download = () => {
    if (onDownload) onDownload(item)
    else downloadLink.current?.click()
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return
    if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable], [role='textbox'], [role='slider']")) return
    switch (event.key) {
      case "ArrowLeft":
      case "ArrowRight":
        if (files.length < 2) return
        changeFile(index + (event.key === "ArrowRight" ? 1 : -1))
        break
      case "+":
      case "=":
        changeZoom(ZOOM_STEP)
        break
      case "-":
        changeZoom(-ZOOM_STEP)
        break
      case "0":
        reset()
        break
      case "r":
      case "R":
        if (!canRotate) return
        rotate()
        break
      default:
        return
    }
    event.preventDefault()
  }

  const renderSurface = (lightbox: boolean) => (
    <section
      data-slot="media-preview"
      data-mode={lightbox ? "dialog" : "inline"}
      aria-label={lightbox ? undefined : `Media preview: ${item.title}`}
      tabIndex={lightbox ? undefined : 0}
      onKeyDown={lightbox ? undefined : handleKeyDown}
      className={cn(
        "@container flex min-h-0 w-full min-w-0 flex-col overflow-hidden text-[var(--lui-fg)]",
        lightbox ? "size-full" : "lui-focus-ring rounded-[24px] bg-[var(--lui-surface-elevated)] [box-shadow:var(--lui-shadow-paper)]",
      )}
    >
      <header className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 border-b border-[var(--lui-border-subtle)] px-3 py-2 @min-[36rem]:flex @min-[36rem]:flex-wrap @min-[36rem]:px-4" role="group" aria-label="Preview controls">
        <div className="min-w-0 @min-[36rem]:flex-1 @min-[36rem]:basis-36">
          {lightbox ? (
            <DialogPrimitive.Title className="lui-text-meta truncate font-semibold" title={item.title}>{item.title}</DialogPrimitive.Title>
          ) : <p className="lui-text-meta truncate font-semibold" title={item.title}>{item.title}</p>}
          {item.meta && <p className="lui-text-caption truncate font-mono text-[var(--lui-fg-muted)]" title={item.meta}>{item.meta}</p>}
        </div>

        <div className="col-span-full row-start-2 flex min-w-0 flex-wrap items-center gap-1 @min-[36rem]:ml-auto">
          <div role="group" aria-label="Zoom" className="flex shrink-0 items-center rounded-full bg-[var(--lui-subtle)]">
            <PreviewButton icon={Minus} label="Zoom out" disabled={zoom <= MIN_ZOOM} onClick={() => changeZoom(-ZOOM_STEP)} />
            <Button size="sm" variant="ghost" morph={false} className="min-w-16" aria-label={`Reset zoom, currently ${Math.round(zoom * 100)}%`} onClick={reset}>
              <span className="lui-text-caption font-mono tabular-nums">{Math.round(zoom * 100)}%</span>
            </Button>
            <PreviewButton icon={Plus} label="Zoom in" disabled={zoom >= MAX_ZOOM} onClick={() => changeZoom(ZOOM_STEP)} />
          </div>
          {canRotate && <PreviewButton icon={RotateCw} label="Rotate clockwise" onClick={rotate} />}
          {(adapter || (nativePdf && pageCount !== undefined)) && <PreviewPagination unit="page" current={page} total={pageCount} onChange={changePage} />}
        </div>

        <div className="col-start-2 row-start-1 ml-auto flex shrink-0 items-center gap-0.5">
          {nativePdf && <PreviewButton icon={ExternalLink} label="Open PDF in new tab" onClick={() => nativePdfLink.current?.click()} />}
          <PreviewButton icon={Download} label="Download file" onClick={download} />
          {lightbox ? (
            <DialogClose asChild><PreviewButton icon={X} label="Close preview" /></DialogClose>
          ) : allowFullscreen && (
            <DialogTrigger asChild><PreviewButton icon={Maximize2} label="Open fullscreen preview" /></DialogTrigger>
          )}
        </div>
      </header>

      <div className={cn("flex min-h-0 min-w-0 flex-col bg-[var(--lui-surface-subtle)]", lightbox ? "flex-1" : "h-[396px] sm:h-[428px]")}>
        <div key={source} data-slot="media-preview-stage" className="relative min-h-0 min-w-0 flex-1 overflow-hidden">
          {item.kind === "image" ? (
            <ImagePreview item={item} transform={transform} updateTransform={updateTransform} />
          ) : (lightbox || !isOpen) && (
            adapter ? (
              <AdaptedPdfPreview renderPdf={adapter} view={{ item, page, pageCount, zoom, rotation, onPageCountChange }} download={download} />
            ) : <NativePdfPreview item={item} page={page} zoom={zoom} download={download} />
          )}
        </div>
        {files.length > 1 && (
          <div className="flex shrink-0 justify-center px-2 pt-0.5 pb-3">
            <PreviewPagination unit="file" current={index + 1} total={files.length} onChange={(next) => changeFile(next - 1)} />
          </div>
        )}
      </div>
    </section>
  )

  return (
    <Dialog open={isOpen} onOpenChange={changeOpen}>
      {!onDownload && <a ref={downloadLink} hidden href={item.downloadUrl ?? item.src} download={item.downloadName ?? item.title} target="_blank" rel="noreferrer" />}
      {nativePdf && <a ref={nativePdfLink} hidden href={item.src} target="_blank" rel="noreferrer" />}
      {!dialog && renderSurface(false)}
      <DialogPortal>
        <DialogOverlay className="flex items-center justify-center p-3 sm:p-6">
          <DialogPrimitive.Content
            ref={dialogRef}
            data-slot="dialog-content"
            aria-describedby={undefined}
            className="flex h-full max-h-[820px] min-h-0 w-full max-w-[1120px] min-w-0 overflow-hidden rounded-[28px] bg-[var(--lui-surface-elevated)] [box-shadow:var(--lui-shadow-dialog)] outline-none"
            onKeyDown={handleKeyDown}
            onOpenAutoFocus={(event) => {
              const previous = document.activeElement
              returnFocus.current = previous instanceof HTMLElement && previous !== document.body ? previous : null
              event.preventDefault()
              dialogRef.current?.focus({ preventScroll: true })
            }}
            onCloseAutoFocus={(event) => {
              if (dialog && returnFocus.current?.isConnected) {
                event.preventDefault()
                returnFocus.current.focus({ preventScroll: true })
              }
            }}
          >
            {renderSurface(true)}
          </DialogPrimitive.Content>
        </DialogOverlay>
      </DialogPortal>
    </Dialog>
  )
}
