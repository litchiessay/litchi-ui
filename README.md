# Litchi UI

An **affectUI-inspired** tactile React 19 + Tailwind CSS v4 shadcn component registry shared across **codemdr** and **oh-my-essay**.

- **Preview & Registry**: `https://litchiessay.github.io/litchi-ui`
- **Registry Index**: `https://litchiessay.github.io/litchi-ui/r/registry.json`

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
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/card.json
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/tabs.json
npx shadcn@latest add https://litchiessay.github.io/litchi-ui/r/code-block.json
```

## Included Registry Items (M1 + M2)

| Category | Registry Items |
| --- | --- |
| Theme & Libs | `litchi-theme`, `utils`, `motion`, `use-ime-composition` |
| Core UI (10 groups) | `button`, `card`, `badge`, `input`, `textarea`, `input-group`, `tabs`, `dialog`, `sheet`, `dropdown-menu`, `tooltip`, `code-block` |

## Local Development

```bash
npm install
npm run dev            # Start interactive preview site
npm run typecheck      # Strict TypeScript check
npm run registry:build # Generate public/r/*.json
npm run build          # Build static preview site + /r/*.json into dist/
```
