---
name: litchi-ui
description: Install and compose the Litchi UI shadcn registry in React 19 and Tailwind v4 apps. Use for codemdr or oh-my-essay Web interfaces that need tactile primitives, chat, tool activity, citations, model selection, attachments, or human approvals with WeChat WebView compatibility.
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
```

The CLI writes to the app's configured `aliases.ui` path, typically `@/components/ui`. Check the install diff if an item shares a filename with an existing primitive. Import the generated `src/styles/litchi-theme.css` from the root stylesheet after Tailwind and add product overrides after the theme.

## Compose AI workflows

- Feed actual status and timing into `ThinkingLoader` and `ToolCallCard`. Supply stable IDs and an overall wall-clock duration for `ToolCallGroup`.
- Use `ChatComposer` with `ModelPicker` in `toolbarStart` and `AttachmentGroup` in `attachments`. Clear a controlled draft through `onValueChange` state after send. Wire `onStop` to the host's stream cancellation.
- Render roles with `Message` and put text or rich content in `MessageContent`. Use `MessageActions copyText` for accessible copy feedback. Use `CitationPill onSelect` to focus the supplied source, such as `web/Composer.tsx:42–58` or `第2段 · 立意扣题`.
- Render `ApprovalCard` from the host's decision state. Connect its callbacks to the host's approval flow, then update `status` after the decision resolves.

## Apply product branding

- **codemdr** uses Neutral by default. Import the theme from the Web stylesheet and supply product variables after it. Set `data-brand="codemdr"` on the document root when adding an app-specific override.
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
- Use `useImeComposition` for Enter handlers outside Composer. Preserve Shift+Enter for line breaks and 16px editable text on mobile to prevent iOS zoom.
- Use hex/rgba theme colors and plain CSS for critical surfaces. Place the `vh` fallback before `svh` when bounding an overlay. Use the motion helpers or the shared CSS keyframes and respect `prefers-reduced-motion`.
- Verify on Chromium at desktop and mobile widths. Exercise composition confirmation, long code and filenames, keyboard focus, tooltips and menus, stream cancellation, and approval transitions.
