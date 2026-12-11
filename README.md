# Litchi UI

An **affectUI-inspired** tactile React 19 + Tailwind CSS v4 shadcn component registry shared across **codemdr** and **oh-my-essay**.

- [Interactive preview](https://litchiessay.github.io/litchi-ui/)
- [Registry manifest](https://litchiessay.github.io/litchi-ui/r/registry.json)
- [AI-readable component index](https://litchiessay.github.io/litchi-ui/llms.txt)

## Highlights

- **React 19 Native**: Uses native `ref` props across all primitives without `forwardRef` boilerplate.
- **Zero Framer Motion**: Tactile micro-interactions powered by native **Web Animations API (`element.animate`)** and CSS keyframes (`cubic-bezier(0.25, 1, 0.5, 1)`), with full `prefers-reduced-motion` support.
- **WeChat WebView & H5 Safe**:
  - Standard `hex` / `rgba(...)` color tokens (no bare `oklch()` or `color-mix()`).
  - No critical CSS `@layer` priority lock-in.
  - `85vh` fallback before `85svh` and `env(safe-area-inset-bottom)` for mobile drawers.
  - `16px` mobile input sizing (`< 768px`) to prevent iOS / WeChat auto-zoom, plus built-in CJK IME composition Enter guards (`useImeComposition`).
- **Brand Overridable**: Neutral restrained charcoal by default (auto-inverts in dark mode); override `--lui-primary` / `--lui-primary-top` / `--lui-primary-bottom` / `--lui-accent` or apply `data-brand="litchi-blue"` (`#0075de`).

## Quick Install via shadcn CLI

```bash
# Install theme tokens
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/litchi-theme.json

# Install individual components
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/button.json
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/action-bar.json
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/card.json
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/tabs.json
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/code-block.json
```

Import the installed `src/styles/litchi-theme.css` from your root stylesheet after Tailwind. The CLI places components in the UI directory configured by `aliases.ui` in `components.json`.

## Included Registry Items

| Category | Registry Items |
| --- | --- |
| Theme & Libs | `litchi-theme`, `utils`, `motion`, `use-ime-composition` |
| Core UI (11 groups) | `button`, `action-bar`, `card`, `badge`, `input`, `textarea`, `input-group`, `tabs`, `dialog`, `sheet`, `dropdown-menu`, `tooltip`, `code-block` |
| AI UI (7 groups) | `thinking-loader`, `tool-call-card`, `chat-composer`, `message` + `attachment`, `citation-pill`, `model-picker`, `approval-card` |

## Control sizing and action groups

Use `size="sm"` (32px), `size="md"` (38px, default), or `size="lg"` (44px) to align `Button`, `Input`, and single-line `InputGroup`. `Button size="icon"` is 38×38px and `Badge` is 22px tall with or without a dot. Use `Button fullWidth` for a full-row action.

`ActionBar` keeps actions aligned and wraps when space runs out. Choose `align="start"`, `"end"`, or `"between"`, enable `compact` for an 8px gap, and use `stackOnMobile` to stack full-width actions below `sm`. [Try the ActionBar preview.](https://litchiessay.github.io/litchi-ui/#action-bar)

## M3 AI Components

| Component | What you can try |
| --- | --- |
| ThinkingLoader | Run a phased thought, check its duration, and open the summary. |
| ToolCallCard & ToolCallGroup | Expand a group, watch live timing, copy tool JSON, and retry failed calls. |
| ChatComposer | Submit a CJK-safe draft, select a model, add an attachment, and stop a simulated stream. |
| Message & Attachment | Compose user, assistant, and system messages with previews, upload status, and copy actions. |
| CitationPill | Preview a source path or essay excerpt and click to highlight the cited text. |
| ModelPicker | Browse grouped models and compare capability tags. |
| ApprovalCard | Read the risk level, reveal the command and parameters, then approve or reject the action. |

Every AI showcase includes copyable installation and usage examples. [Try the AI playgrounds.](https://litchiessay.github.io/litchi-ui/#ai-components)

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
