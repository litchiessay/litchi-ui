---
name: litchi-ui
description: Install and compose the Litchi UI shadcn registry in React 19 and Tailwind v4 apps. Use for codemdr or oh-my-essay Web interfaces that need full-page chat blocks, responsive workspaces, searchable selects, tables, date pickers, tool activity, citations, model selection, attachments, or human approvals with WeChat WebView compatibility.
---

# Litchi UI

Use Litchi UI when a screen calls for the shared Neutral or Litchi Blue design system. Compose the existing primitives for ordinary forms and overlays. Use the AI items for conversation and agent workflows, with application state supplying stream text, tool results, upload state, and approval decisions.

## Install

Choose item names from the [component index](https://litchiessay.github.io/litchi-ui/llms.txt) and copy a usage example from the [playground](https://litchiessay.github.io/litchi-ui/#ai-components).

```bash
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/chat-composer.json
```

For repeated installs, merge the namespace into the app's existing `components.json`.

```json
{
  "registries": {
    "@litchi": "https://litchiessay.github.io/litchi-ui/r/{name}.json"
  }
}
```

```bash
npx shadcn@latest add @litchi/message @litchi/attachment @litchi/citation-pill
npx shadcn@latest add @litchi/agent-plan @litchi/cited-answer @litchi/decision-inbox
npx shadcn@latest add @litchi/combobox @litchi/data-table @litchi/date-picker @litchi/date-range-picker
npx shadcn@latest add @litchi/media-preview @litchi/attachment
npx shadcn@latest add @litchi/app-shell-flat @litchi/ai-chat-overview @litchi/ai-chat-progress @litchi/ai-chat-run
```

### Adopt in an existing shadcn project

1. For gradual adoption, set `"ui": "@/components/litchi-ui"` inside `aliases` in `components.json`, then install the Litchi items. The CLI writes UI files there and rewrites their mutual imports. Import new primitives from that alias while existing `@/components/ui/button` and `@/components/ui/dropdown-menu` callers keep their original imports. For a site-wide migration, use the existing UI alias and pass `--overwrite` to upgrade matching primitives.
2. In the root stylesheet, import `./styles/litchi-theme.css` after Tailwind and before the project's existing `:root` and dark theme variables during gradual adoption. This preserves the 19 shared shadcn variable values in codemdr. For a site-wide migration, load the legacy variables first and Litchi's theme after them. When the old variables are inline, move them into a stylesheet imported before Litchi so all `@import` statements stay at the top. Load any deliberate product `--lui-*` overrides after the theme.

## Responsive typography

Use the [typography preview](https://litchiessay.github.io/litchi-ui/#typography) to compare all seven styles. Install `@litchi/typography` or [typography.json](https://litchiessay.github.io/litchi-ui/r/typography.json). Update the installed `litchi-theme.css` alongside the components.

| Style | Desktop (≥768px) | Mobile (<768px) | Use |
| --- | ---: | ---: | --- |
| `display` | 28px | 24px | Hero titles |
| `page` | 20px | 18px | Page titles |
| `section` | 16px | 16px | Card, dialog and sheet titles |
| `body` | 14px | 15px | Paragraphs and chat messages |
| `control` | 14px | 15px | Medium buttons and control labels |
| `meta` | 13px | 13px | Descriptions, tool names and summaries |
| `caption` | 12px | 12px | Badges, tooltips, shortcuts, line numbers and timestamps |

- Use `<Heading>`, `<Text>` or a `.lui-text-*` class for every title, paragraph and description. Each style maps to a class and token, for example `.lui-text-page` and `--lui-text-page`. Let `litchi-theme.css` switch sizes at 768px. Never assemble responsive sizes such as `text-xs md:text-sm`.
- Never hard-code pixel font sizes in app code, including `text-[11px]`, `text-[13.5px]`, inline styles or CSS. No text may render below 12px, including metadata, code and floating menus.
- Never pass `text-*` classes to `<Button>`, `<Input>` or `<Badge>`. Choose the control's `size` and `variant` where supported. Small and large buttons use 13px and 15px on both screens. Editable fields use 13/14/15px on desktop and stay at 16px on mobile through `.lui-input-responsive`.
- `Heading` uses `level="section"` (h2) by default. `page` and `display` use h1. Choose `tone="default"` or `"muted"`. `Text` defaults to `variant="body"` (p) and accepts `meta` and `caption`. Its tones are `default`, `secondary`, `muted` and `danger`. Use `as` to change the HTML element while keeping the type style.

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

## Anti-Drift Rules

- Never override `h-*`, `min-h-*`, `py-*`, `px-*`, `text-*`, `rounded-*`, or `leading-*` in `className` on `Button`, `Input`, or `Badge`. Apply the same rule to single-line `InputGroup` and its input. This also applies to responsive overrides, `size-*`, and arbitrary CSS equivalents. Use `className` for placement such as `flex-1` on an input beside a button.
- Change control size with `size`. `Button`, `Input`, and single-line `InputGroup` share 32px, 38px, and 44px heights across breakpoints. Set `size` on `InputGroup` itself. `Badge` has a fixed 22px height with or without `dot`.
- Use `Button fullWidth` for a full-row button and `variant` for appearance. `Input` and `InputGroup` already fill their available width. Use `Button size="icon"` for a 38×38px icon button, or pass `icon` without children at `sm` or `lg` for a 32×32px or 44×44px button. Supply an `aria-label` for icon-only buttons and let the primitive size the SVG.
- Group related actions with `ActionBar`. Use `align="start"` (default), `"end"`, or `"between"`. Set `compact` for an 8px gap (default 10px) and `stackOnMobile` for full-width children below `sm` (640px by default).

| Scenario | Size | Variant |
| --- | --- | --- |
| Card corner, table row, top toolbar, supporting action | `size="sm"` · 32px | `secondary` or `ghost` |
| Modal confirmation, form submission, primary card action | `size="md"` · 38px | `primary` |
| Landing-page hero or full-row mobile H5 primary action | `size="lg" fullWidth` · 44px | `primary` |
| Two-button confirmation | `size="md"` · 38px | `primary` for confirm, `secondary` or `ghost` for cancel |
| Destructive action | Match the surrounding actions | `destructive` |
| Action on an image or gradient | Match the surrounding actions | `glass` |

```tsx
import { ActionBar } from "@/components/ui/action-bar"
import { Button } from "@/components/ui/button"

<ActionBar align="end" stackOnMobile>
  <Button size="md" variant="secondary">取消</Button>
  <Button size="md" variant="primary" type="submit">保存修改</Button>
</ActionBar>
```

## Build filters and task lists

- Match `Combobox`, `DatePicker` and `DateRangePicker` to adjacent controls with `size="sm"`, `"md"` or `"lg"`. The React 19 ref points to the trigger. Use `defaultValue` for uncontrolled input, or `value` and `onValueChange` for controlled input. Set `clearable` and localize `clearLabel` when needed.
- Give each `Combobox` option a unique nonempty string `value` and a `label`. Add `group`, `icon`, `description` or `disabled` as needed. Use a string for single selection and a string array with `multiple`. Clear with `""` or `[]`. The embedded Input uses `useImeComposition`. Keep selection on its guarded `onEnterPress` path.
- Supply `DataTable<T>` with `data` and `columns: DataTableColumn<T>[]`. Use `accessorKey` or `accessorFn(row)` for comparable, searchable values. Use `cell(row, value)` for formatted content such as a Badge. Enable `sortable` per column. Use `align="right"` for numbers and `width` for column sizing.
- Give rows a stable `id` or provide `getRowId`. The index fallback suits static lists only. Enable `searchable`, add filters to `toolbarExtra` and set `pageSize` for client-side pagination. With `selectable`, the header selects the current page. `selectionActions(rows, clear)` includes selected rows across pages and searches. Call `clear()` after a successful operation. The table ref targets the native table.
- Both date pickers install `@litchi/calendar`. Use local `Date` objects and day-level inclusive `min` and `max` bounds. Set `isDateDisabled` to rule out individual endpoints. Pass `locale="zh-CN"` and `weekStartsOn={1}` for Chinese labels and Monday-first weeks. Set `showToday={false}` to remove the single-date shortcut.
- For a range, store `{ from: Date, to: Date } | null`. The second click commits both dates in order. Escape discards the pending start. Use `presets={[{ label, range: { from, to } }]}` for application periods or `presets={[]}` to hide shortcuts. Keep the six-week grid and the one-month mobile layout. Apply the brand and dark mode to the document root for Radix portals.

## Preview images and PDFs

- Use `MediaPreview` with an `item` or a readonly `items` list. Supply a stable `id`, `kind`, `src` and `title` for each item, plus `alt` and `meta` when appropriate. The default inline mode fits an inspector. Enable `allowFullscreen` for its lightbox action. For an attachment launcher, set the zero-based `activeIndex` and open `mode="dialog"` from `Attachment.onPreview`. Pass `onActiveIndexChange` and `onOpenChange` to keep the host in sync. [Interactive examples](https://litchiessay.github.io/litchi-ui/#media-preview)
- Put essay marks in `item.overlay` and use percentage coordinates in the image's bounds. The markup shares the image transform for drag, pinch, zoom and rotation. Use `pointer-events-auto` on interactive overlay elements. Keep annotation labels on the 12px caption scale or larger at fit.
- Use `renderPdf={(context) => <AppPdfPage {...context} />}` to connect the host's renderer. `item.renderPdf` takes precedence. Adapt the one-based `page`, fit-relative `zoom` and clockwise `rotation`. Use `onPageCountChange(count)` once the count is known, `onReady()` when usable and `onError(error)` for document or page failures. Use the renderer component to manage its document and cancel asynchronous work on cleanup.
- With `pdfjs-dist`, configure its worker in the host, open `context.item.src` with `getDocument`, report `numPages` and render `getPage(page)` through `getViewport` at fit scale times `zoom`. Apply the rotation as a view transform. [PDF.js examples](https://mozilla.github.io/pdf.js/examples/index.html)
- With `@embedpdf`, use the headless stage and render plugin in the host. Synchronize the stage's page, zoom and view rotation and report the loaded document's page count. The built-in browser PDF viewer is available without an adapter. Provide `pageCount` for its outer page controls. [EmbedPDF headless React](https://www.embedpdf.com/docs/headless/react/setup) · [Stage controls](https://www.embedpdf.com/docs/headless/react/viewing/stage)
- Use `downloadUrl` and `downloadName` for the built-in download action or handle `onDownload(item)` in the host. `Attachment` preview, retry and remove are separate controls in the same 54px chip.

## Build a full-page workspace

Choose a [block](https://litchiessay.github.io/litchi-ui/#blocks) or compose a home screen from two. Import each file from your configured UI alias. For example, install the shell and overview together.

```bash
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/app-shell-flat.json https://litchiessay.github.io/litchi-ui/r/ai-chat-overview.json
```

```tsx
import { AppShellFlat } from "@/components/ui/app-shell-flat"
import { AiChatOverview } from "@/components/ui/ai-chat-overview"

export function Workspace({ send }: { send: (draft: string) => void }) {
  return (
    <AppShellFlat brand="Writing" headerLeft="Reviews">
      <AiChatOverview embedded title="Start a review" onSubmit={send} />
    </AppShellFlat>
  )
}
```

- Only the outermost block needs viewport height. Set `embedded` on blocks inside a shell or bounded preview. `AppShellFlat` accepts grouped navigation as `navGroups={[{ id, label, items }]}`. Items use `id`, `label`, `onSelect`, optional `active`, `icon`, `badge`, `meta` and `status` (idle/running/attention/done). Use controlled open props with their callbacks or `defaultSidebarOpen` and `defaultInspectorOpen` for desktop. The inspector uses a Sheet below 1000px of frame width, and navigation does so below 768px.
- The 248px desktop sidebar in `AppShellFlat` and `AiChatRun` collapses to a 60px icon rail by default (`sidebarCollapsedMode="rail"`). Set `sidebarCollapsedMode="hidden"` for a 0px collapsed sidebar. Provide `brandIcon`, `sidebarRailHeader` and `sidebarRailFooter` to customize the rail. Rail items use `icon` or a fallback document glyph. Hover and keyboard focus reveal the item's `label` and optional `meta`. Give icon-only controls in slots an accessible name.
- `AiChatOverview` fills the composer from `starters` with `id`, `label` and `prompt`. Provide `modelPicker`, `onAttach`, `composer.attachments`, `recentRuns` and `onSelectRun(run)`. If you control `composer.value`, update it in `composer.onValueChange` and clear it on submit.
- `AiChatProgress` takes `prompt`, `onSubmit`, `streaming` and `onStop`. Pass primitive props to `thinking`, `plan`, `tools`, `answer` and `composer`. Add `stage` and `controls` for optional playback. Update the same steps from your stream and leave the composer outside the scrolling conversation.
- `AiChatRun` already contains the shell and progress block. Pass the conversation as `progress`, plus `title`, `status` (Badge props), `modelPicker` and `inbox` or `approval`. Set `key` to the run ID. Store completed decisions and per-run drafts in the app so closing a Sheet or switching runs preserves them. Inline citations automatically select the source tab. Supply `renderExcerpt(source)` for full text or code and `onSelectSource` to track selection. With a separate custom inspector, use `CitedAnswer.sourcePanel` with `selectedId` and `onSelect(source)`.

## Compose AI workflows

- Show user-facing milestones with `AgentPlan`. Keep a stable `AgentPlanStep.id` while changing `status` from `pending` to `running` and `completed`. Use epoch milliseconds for `startedAt` and elapsed milliseconds for `durationMs`. Supply `actionLabel` and `onAction` for a waiting step, or `error` and `onRetry` for a failed step. Pass an `ActionBar` through `footer` for whole-plan actions. Use `open` and `onOpenChange` together for controlled disclosure.
  - For batch work, pass `progress: { current: 12, total: 26 }` to show `12/26 · 1.4s` beside the step title. Add an optional `unit` or set `progressText` to customize the counter. Use `meta` for custom inline content in place of both values, or `meta: null` to hide them.
  - Running steps time themselves from `startedAt` or the start of the running state. Pass `durationMs` to show a fixed time, including on completed, waiting and failed steps. Without a counter, the step shows just the time.
  - Keep execution, retry policy and weighting in your app. By default the top bar counts completed steps plus running and waiting fractions. For app-computed progress, pass `overallProgress={{ current: 64, total: 100 }}` to `AgentPlan`. Use positive finite totals. Counts are clamped between zero and the total.
- Give `CitedAnswer` a `sources` array of `CitedSource` objects with `id`, numeric `index`, `label`, `excerpt`, optional `title` and `meta`. Interleave text and references in `segments`, for example `["Keep the line break.", { sourceId: "shift" }]`. Match by ID and preserve numbering as `streaming` text arrives. Use `onOpenSource` for the full passage or file. For custom prose, render `InlineCitation` with `source`, `aria-pressed` and `onClick`. Keep the 12px caption size.
- For multiple two-choice questions, give `DecisionInbox` stable `DecisionItem` IDs and set `collapsed` on later items. Wire `onDecide(item, choice)` and `onUndo(item)` to reversible application state. Keep rows mounted for the 1100ms undo window. Set `autoDismissMs={0}` for persistent confirmations and use a new React `key` for a fresh batch. Localize `pendingLabel` and `emptyTitle` when needed.
- Feed actual status and timing into `ThinkingLoader` and `ToolCallCard`. Supply stable IDs and an overall wall-clock duration for `ToolCallGroup`.
- Use `ChatComposer` with `ModelPicker` in `toolbarStart` and `AttachmentGroup` in `attachments`. Clear a controlled draft through `onValueChange` state after send. Wire `onStop` to the host's stream cancellation.
- Render roles with `Message` and put text or rich content in `MessageContent`. Use `MessageActions copyText` for accessible copy feedback. Use `CitationPill onSelect` to focus the supplied source, such as `web/Composer.tsx:42–58` or `第2段 · 立意扣题`.
- Render `ApprovalCard` from the host's decision state. Connect its callbacks to the host's approval flow, then update `status` after the decision resolves.

## Apply product branding

- **codemdr** uses Neutral by default. Set `data-brand="codemdr"` on the document root when adding an app-specific override.
- **oh-my-essay** can set `data-brand="litchi-blue"` on the document root to use the built-in `#0075de` light preset and its dark equivalents. Change the product values in a selector loaded after the library theme when a different blue is required.
- Set `data-theme="dark"` or `.dark` on the root. Radix menus and tooltips render into a portal, so root-level variables cover the overlay and its trigger.

```css
/* Example codemdr override, loaded after the Litchi theme. */
:root[data-brand="codemdr"] {
  --lui-primary: #18181b;
  --lui-primary-top: #2f2f35;
  --lui-primary-bottom: #141417;
  --lui-primary-fg: #ffffff;
  --lui-accent: #18181b;
  --lui-ring: rgba(24, 24, 27, 0.22);
}

:root[data-brand="codemdr"][data-theme="dark"] {
  --lui-primary: #f4f4f6;
  --lui-primary-top: #ffffff;
  --lui-primary-bottom: #dfdfe5;
  --lui-primary-fg: #111114;
  --lui-accent: #f4f4f6;
  --lui-ring: rgba(244, 244, 246, 0.24);
}
```

Tune `--lui-primary-hover-top`, `--lui-primary-hover-bottom`, `--lui-primary-border`, and `--lui-ring-border` alongside a new primary palette. Check Neutral and branded surfaces in both modes.

## Keep WebView behavior

- Use the radius tokens for geometry. Controls use `--lui-radius-pill`, inner items use `--lui-radius-item` or `--lui-radius-md`, menus use `--lui-radius-menu`, multiline fields use `--lui-radius-field`, the composer uses `--lui-radius-composer`, and panels use `--lui-radius-card`.
- Use `useImeComposition` for Enter handlers outside Composer. Preserve Shift+Enter for line breaks and at least 16px editable text below 768px to prevent iOS and WeChat H5 auto-zoom.
- Use hex/rgba theme colors and plain CSS for critical surfaces. Avoid OKLCH and CSS color mixing in WebView-facing styles. Place the `vh` fallback before `svh` when bounding an overlay. Use native WAAPI and shared CSS keyframes with `prefers-reduced-motion`. Keep Framer Motion out of the dependency tree.
- Verify on Chromium at desktop and mobile widths. Exercise composition confirmation, long code and filenames, keyboard focus, tooltips and menus, stream cancellation, and approval transitions.
