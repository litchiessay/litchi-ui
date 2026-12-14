# Litchi UI

An **affectUI-inspired** tactile React 19 + Tailwind CSS v4 shadcn component registry shared across **codemdr** and **oh-my-essay**.

- [Interactive preview](https://litchiessay.github.io/litchi-ui/)
- [Registry manifest](https://litchiessay.github.io/litchi-ui/r/registry.json)
- [AI-readable component index](https://litchiessay.github.io/litchi-ui/llms.txt)

## Highlights

- **React 19 Native**: Uses native `ref` props across all primitives without `forwardRef` boilerplate.
- **Zero Framer Motion**: Tactile micro-interactions powered by native **Web Animations API (`element.animate`)** and CSS keyframes (`cubic-bezier(0.25, 1, 0.5, 1)`), with full `prefers-reduced-motion` support.
- **WeChat WebView & H5 Safe**:
  - Standard `hex` / `rgba(...)` color tokens (avoid OKLCH and CSS color mixing).
  - No critical CSS `@layer` priority lock-in.
  - `85vh` fallback before `85svh` and `env(safe-area-inset-bottom)` for mobile drawers.
  - `16px` mobile input sizing (`< 768px`) to prevent iOS / WeChat auto-zoom, plus built-in CJK IME composition Enter guards (`useImeComposition`).
- **Brand Overridable**: Neutral restrained charcoal by default (auto-inverts in dark mode); override `--lui-primary` / `--lui-primary-top` / `--lui-primary-bottom` / `--lui-accent` or apply `data-brand="litchi-blue"` (`#0075de`).

## Quick Install via shadcn CLI

```bash
# Install theme tokens
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/litchi-theme.json

# Install individual components
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/typography.json
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/button.json
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/action-bar.json
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/card.json
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/tabs.json
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/code-block.json
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/media-preview.json
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/combobox.json
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/data-table.json
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/date-picker.json
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/date-range-picker.json
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/agent-plan.json
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/cited-answer.json
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/decision-inbox.json
```

Import the installed `src/styles/litchi-theme.css` from your root stylesheet after Tailwind. The CLI places components in the UI directory configured by `aliases.ui` in `components.json`.

## Included Registry Items

| Category | Registry Items |
| --- | --- |
| Theme & Libs | `litchi-theme`, `utils`, `motion`, `use-ime-composition` |
| Core UI (17 groups) | `typography`, `button`, `action-bar`, `card`, `badge`, `input`, `textarea`, `input-group`, `combobox`, `data-table`, `date-picker`, `date-range-picker`, shared `calendar`, `tabs`, `dialog`, `sheet`, `dropdown-menu`, `tooltip`, `code-block`, `media-preview` |
| AI UI (10 groups) | `agent-plan`, `cited-answer`, `decision-inbox`, `thinking-loader`, `tool-call-card`, `chat-composer`, `message` + `attachment`, `citation-pill`, `model-picker`, `approval-card` |
| [Blocks (4)](https://litchiessay.github.io/litchi-ui/#blocks) | `app-shell-flat`, `ai-chat-overview`, `ai-chat-progress`, `ai-chat-run` |

## Full-page blocks

Install a single block or all four. Each registry entry includes its dependencies. The source files land in the same UI alias as the primitives.

```bash
npx shadcn@latest add \
  https://litchiessay.github.io/litchi-ui/r/app-shell-flat.json \
  https://litchiessay.github.io/litchi-ui/r/ai-chat-overview.json \
  https://litchiessay.github.io/litchi-ui/r/ai-chat-progress.json \
  https://litchiessay.github.io/litchi-ui/r/ai-chat-run.json
```

| Preview | Composition |
| --- | --- |
| [AppShellFlat](https://litchiessay.github.io/litchi-ui/#app-shell-flat) | Add `brand`, `sidebarHeader`, `navGroups`, `sidebarFooter`, `headerLeft`, `headerRight` and an optional `inspector`. Each group contains an `id`, optional `label` and `items`. |
| [AiChatOverview](https://litchiessay.github.io/litchi-ui/#ai-chat-overview) | Set `title`, `description`, `starters`, `modelPicker` and `recentRuns`. Starters fill the composer. Use `onAttach` for the file chooser and `onSelectRun` to resume a job. |
| [AiChatProgress](https://litchiessay.github.io/litchi-ui/#ai-chat-progress) | Pass `prompt`, then update `thinking`, `plan`, `tools` and `answer` with the corresponding primitive props. The composer stays below the scrolling thread. Use `streaming`, `onStop` and `onSubmit` for execution, and `stage` and `controls` for the optional toolbar. |
| [AiChatRun](https://litchiessay.github.io/litchi-ui/#ai-chat-run) | Supply shell props, `title`, `status` (Badge props), `modelPicker` and `progress`. Provide `inbox` for DecisionInbox or `approval` for ApprovalCard. Click a citation to open the inspector at its source. Use `renderExcerpt` to render the full passage or code. |

```tsx
import { AppShellFlat } from "@/components/ui/app-shell-flat"
import { AiChatOverview } from "@/components/ui/ai-chat-overview"

export function Home({ send }: { send: (draft: string) => void }) {
  return (
    <AppShellFlat brand="Writing" headerLeft="Workspace">
      <AiChatOverview
        embedded
        title="What would you like to review?"
        starters={[{ id: "compare", label: "Compare drafts", prompt: "Compare these drafts." }]}
        onSubmit={send}
      />
    </AppShellFlat>
  )
}
```

All four blocks fill the viewport by default. Set `embedded` inside a fixed-height parent or shell. Below 768px of available width the navigation becomes a left Sheet. Below 1000px the 352px inspector becomes a right Sheet. Drawers start closed. For controlled layouts pair `sidebarOpen` and `inspectorOpen` with their respective change callbacks.

In `AppShellFlat` and `AiChatRun`, the 248px desktop sidebar collapses to a 60px icon rail by default (`sidebarCollapsedMode="rail"`). Set `sidebarCollapsedMode="hidden"` to collapse it to 0px. Use `brandIcon`, `sidebarRailHeader` and `sidebarRailFooter` for a compact brand, quick action and account control. Navigation items keep their `onSelect` handlers and show their `label` and optional `meta` in a tooltip on hover or keyboard focus. Supply `icon` for a custom glyph. Items without one use a document icon.

The previews use local data. Keep uploads, run history, progress, and approval results in your application. Use a stable run ID as the React `key` when changing conversations. [Open the full writing and code workspace](https://litchiessay.github.io/litchi-ui/?block=ai-chat-run) and use the navigation tabs to switch examples.

## Responsive typography

[Compare the seven styles](https://litchiessay.github.io/litchi-ui/#typography) in the preview. `Heading` and `Text` accept native React 19 refs. Use `as` to choose an HTML element independently of its visual style. The default heading is a section h2. Page and display headings default to h1.

| Style | Desktop (≥768px) | Mobile (<768px) | Use |
| --- | ---: | ---: | --- |
| `display` | 28px | 24px | Hero titles |
| `page` | 20px | 18px | Page titles |
| `section` | 16px | 16px | Card, dialog and sheet titles |
| `body` | 14px | 15px | Paragraphs and chat messages |
| `control` | 14px | 15px | Medium buttons and control labels |
| `meta` | 13px | 13px | Descriptions, tool names and summaries |
| `caption` | 12px | 12px | Badges, tooltips, shortcuts, line numbers and timestamps |

```tsx
import { Heading, Text } from "@/components/ui/typography"

<article>
  <Heading level="page">作文批改</Heading>
  <Text variant="meta" tone="muted">还有两条修改建议</Text>
  <Heading>第二段</Heading>
  <Text>写一写在桥边停下时，你听见了什么。</Text>
  <Text as="span" variant="caption" tone="secondary">09:41 已保存</Text>
</article>
```

Use `.lui-text-*` classes for plain HTML, including `.lui-text-control` for a control label. The theme sets size, weight, line height and letter spacing together. Keep `litchi-theme.css` up to date when upgrading components. Never hard-code pixel sizes, render text below 12px or pass `text-*` classes to `Button`, `Input` or `Badge`.

Small and large buttons use 13px and 15px. `Input`, `Textarea` and `InputGroup` use 13/14/15px for `sm/md/lg` on desktop. All editable fields stay at 16px on mobile. Multiline fields keep their row-based height.

## Control sizing and action groups

Use `size="sm"` (32px), `size="md"` (38px, default), or `size="lg"` (44px) to align `Button`, `Input`, and single-line `InputGroup`. `Button size="icon"` is 38×38px and `Badge` is 22px tall with or without a dot. Use `Button fullWidth` for a full-row action.

`ActionBar` keeps actions aligned and wraps when space runs out. Choose `align="start"`, `"end"`, or `"between"`, enable `compact` for an 8px gap, and use `stackOnMobile` to stack full-width actions below `sm`. [Try the ActionBar preview.](https://litchiessay.github.io/litchi-ui/#action-bar)

## Search, tables and dates

| Playground | What you can try |
| --- | --- |
| [Combobox](https://litchiessay.github.io/litchi-ui/#combobox) | Search grouped classes with a Chinese IME, or use the arrow keys and Enter to select several files. Escape closes the list. |
| [DataTable](https://litchiessay.github.io/litchi-ui/#data-table) | Sort by submissions, filter assignments, select across pages and mark the selection complete. Scroll horizontally inside the card on mobile. |
| [DatePicker](https://litchiessay.github.io/litchi-ui/#date-picker) | Choose a deadline, jump to today or clear the date. |
| [DateRangePicker](https://litchiessay.github.io/litchi-ui/#date-range-picker) | Try a preset or select two dates in either order. A second month appears at 768px. |

The three pickers use the same `sm`, `md` and `lg` sizes as Button. Pass `defaultValue` for an initial selection or pair `value` with `onValueChange` for controlled input. With `clearable`, empty values are `""` for a single option, `[]` for multiple options and `null` for dates. Multi-select enables clearing by default.

```tsx
import { Combobox } from "@/components/ui/combobox"
import { DateRangePicker } from "@/components/ui/date-range-picker"

export function Filters() {
  return (
    <div className="flex flex-wrap gap-3">
      <Combobox
        multiple
        placeholder="班级"
        options={[{ value: "7-1", label: "七年级一班", group: "七年级" }]}
      />
      <DateRangePicker locale="zh-CN" weekStartsOn={1} clearable />
    </div>
  )
}
```

For `DataTable<T>`, supply `data` and `columns`. Use `accessorKey` or `accessorFn(row)` for search and sort values, and `cell(row, value)` for presentation. Give each row a stable `id` or pass `getRowId` when data changes. The header selects the current page. `selectionActions(rows, clear)` receives selected rows across pages, including rows hidden by the search. Call `clear()` after a successful batch action.

Both date pickers install the shared [Calendar](https://litchiessay.github.io/litchi-ui/r/calendar.json). Use local `Date` objects for `min`, `max` and selections. Limits include both endpoints and ignore time of day. `isDateDisabled(day)` can exclude individual dates from selection. Use the arrows to move by day or week, Home and End for week boundaries, Page Up and Page Down for months, and Shift with either page key for years. Enter selects a date. Escape discards an unfinished range. Replace the default presets with `[{ label, range: { from, to } }]` or hide them with `presets={[]}`.

## Image and PDF previews

Install `media-preview` and add `attachment` when files should open from an attachment chip. [Try both preview modes.](https://litchiessay.github.io/litchi-ui/#media-preview)

```bash
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/media-preview.json https://litchiessay.github.io/litchi-ui/r/attachment.json
```

```tsx
import { useState } from "react"
import { Attachment } from "@/components/ui/attachment"
import { MediaPreview, type MediaPreviewItem } from "@/components/ui/media-preview"

export function EssayPreview({ scanUrl }: { scanUrl: string }) {
  const [open, setOpen] = useState(false)
  const scan: MediaPreviewItem = {
    id: "river-walk",
    kind: "image",
    title: "river-walk-scan.png",
    src: scanUrl,
    overlay: <span className="lui-text-caption absolute top-[53%] left-[46%]">Vivid image</span>,
  }

  return (
    <>
      <MediaPreview item={scan} allowFullscreen />
      <Attachment name={scan.title} previewUrl={scan.src} onPreview={() => setOpen(true)} />
      <MediaPreview item={scan} mode="dialog" open={open} onOpenChange={setOpen} />
    </>
  )
}
```

- Pass `items` with stable file IDs for a gallery. `activeIndex` and `onActiveIndexChange` control its zero-based selection. Use `defaultActiveIndex` for an initial selection and `defaultOpen` to start an uncontrolled dialog open. Selecting another file resets its view.
- Set `alt` and `meta` for alternative text and file details. Position `overlay` elements in image coordinates using percentages. The overlay shares the fitted image's zoom, pan and rotation. Use `pointer-events-auto` on an overlay control that needs interaction.
- Focus an inline preview to use `←` and `→` for files, `+` and `-` for zoom, `0` to fit and `R` to rotate. Escape closes the lightbox. Images also support double-click, Ctrl/Cmd-wheel, drag above 100%, and pinch.
- Set `downloadUrl` and `downloadName` to control the default download link. Use `onDownload(item)` for application-managed downloads.

### PDF adapters

The default uses the browser's PDF viewer when available and offers open-in-new-tab and download actions as a fallback. Supply `pageCount` for the native viewer's page controls. Native viewers handle their own keyboard and document controls when the iframe has focus. Use a renderer adapter for consistent rotation, page counts and zoom across browsers.

Pass `renderPdf={(context) => <YourPdfPage {...context} />}` to `MediaPreview` or set `item.renderPdf` to override one file. Render the document from `context.item.src`, report its page count with `onPageCountChange(count)`, call `onReady()` once it is usable and send loading or rendering failures to `onError(error)`. The adapter receives a one-based `page`, `zoom` relative to fit and a clockwise `rotation` in degrees. It owns the rendered PDF area.

- **PDF.js (`pdfjs-dist`)**. Configure its worker in the app. Open the document with `getDocument`, report `numPages`, and render `getPage(page)` to your canvas. Use `getViewport` with the fitted base scale multiplied by `zoom`, and compose the document's page rotation with `rotation`. Cancel in-flight renders when the view changes and destroy the loading task when closing or switching documents. [PDF.js examples](https://mozilla.github.io/pdf.js/examples/index.html)
- **EmbedPDF (`@embedpdf`)**. Mount a headless viewer in the adapter. Report the opened document's page count and map the preview controls to the stage's page, fit-relative scale and view rotation. Render the page or tiles with the installed EmbedPDF version's render plugin. [EmbedPDF headless React setup](https://www.embedpdf.com/docs/headless/react/setup) · [Stage API](https://www.embedpdf.com/docs/headless/react/viewing/stage)

## AI Components

| Component | What you can try |
| --- | --- |
| [AgentPlan](https://litchiessay.github.io/litchi-ui/#agent-plan) | Grade 26 essays or trace the Enter key through ChatComposer. Interrupt a step and resume it. |
| [CitedAnswer & InlineCitation](https://litchiessay.github.io/litchi-ui/#cited-answer) | Check a Chinese essay or English code explanation against its sources. Copy the answer with numbered references. |
| [DecisionInbox](https://litchiessay.github.io/litchi-ui/#decision-inbox) | Answer three questions, undo a choice, and watch the next question open. Reset to replay. |
| ThinkingLoader | Run a phased thought, check its duration, and open the summary. |
| ToolCallCard & ToolCallGroup | Expand a group, watch live timing, copy tool JSON, and retry failed calls. |
| ChatComposer | Submit a CJK-safe draft, select a model, add an attachment, and stop a simulated stream. |
| Message & Attachment | Compose user, assistant, and system messages with previews, upload status, and copy actions. |
| CitationPill | Preview a source path or essay excerpt and click to highlight the cited text. |
| ModelPicker | Browse grouped models and compare capability tags. |
| ApprovalCard | Read the risk level, reveal the command and parameters, then approve or reject the action. |

Every AI showcase includes copyable installation and usage examples. [Try the AI playgrounds.](https://litchiessay.github.io/litchi-ui/#ai-components)

### M4 workflow components

Give each `AgentPlan` step a stable `id`. Your app owns the work, state changes and retries. With `progress: { current: 12, total: 26 }`, a running step shows a counter and elapsed time like `12/26 · 1.4s`. The timer starts when the step runs or at the supplied `startedAt` timestamp in epoch milliseconds. Pass `durationMs` to display a fixed time, including when a step finishes or pauses.

Add a `unit` to `progress` or use `progressText: "4.2 / 12 MB"` to customize the counter. Set a step's `meta` to replace the entire right-hand side, or use `meta: null` to hide it. The top bar gives each step equal weight and includes fractional progress for running and waiting steps. If your app computes its own total, pass `overallProgress={{ current: 64, total: 100 }}` to `AgentPlan`.

`CitedAnswer` pairs each `sourceId` in the answer with a `CitedSource.id`. The same source can appear more than once. Use `onOpenSource` to show the original passage or navigate to a file.

```tsx
import { CitedAnswer } from "@/components/ui/cited-answer"

<CitedAnswer
  segments={["开头的动作写出了赶路时的急切。", { sourceId: "start" }]}
  sources={[{ id: "start", index: 1, label: "第1段", excerpt: "我三步并作两步跑上桥。" }]}
  defaultOpen
/>
```

`DecisionInbox` calls `onDecide(item, choice)` immediately. Keep the item mounted during the 1100ms confirmation window so `onUndo(item)` can reverse the choice. Set `autoDismissMs={0}` to leave confirmations visible. Use a new React `key` to reset a batch.

## Agent Skill

The Litchi UI skill covers the sizing and variant rules, gradual adoption in an existing shadcn project, AI component composition, and WeChat WebView compatibility. [Litchi UI skill for Orca, Codex, Claude, and Antigravity](skills/litchi-ui/SKILL.md)

## Local Development

```bash
npm install
npm run dev            # Start interactive preview site
npm run typecheck      # Strict TypeScript check
npm run registry:validate
npm run registry:build # Generate public/r/*.json
npm run build          # Build static preview site + /r/*.json into dist/
VITE_BASE_PATH=/litchi-ui/ npm run build
```
