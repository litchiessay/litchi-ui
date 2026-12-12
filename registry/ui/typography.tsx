import { createElement, type ComponentProps } from "react"

import { cn } from "@/lib/utils"

const tones = {
  default: "text-[var(--lui-fg)]",
  secondary: "text-[var(--lui-fg-secondary)]",
  muted: "text-[var(--lui-fg-muted)]",
  danger: "text-[var(--lui-danger-signal)]",
}

const headingTags = { display: "h1", page: "h1", section: "h2" } as const

// Keep native attributes and refs tied to the selected element.
type As<Tag extends keyof React.JSX.IntrinsicElements> = {
  [K in Tag]: { as: K } & ComponentProps<K>
}[Tag]

export type HeadingProps = {
  level?: keyof typeof headingTags
  tone?: "default" | "muted"
} & (({ as?: undefined } & ComponentProps<"h2">) | As<"h1" | "h2" | "h3" | "h4" | "p" | "div">)

export function Heading({ level = "section", tone = "default", as, className, ref, ...props }: HeadingProps) {
  return createElement(as ?? headingTags[level], {
    ...props,
    ref,
    "data-slot": "heading",
    className: cn(`lui-text-${level}`, tones[tone], className),
  })
}

export type TextProps = {
  variant?: "body" | "meta" | "caption"
  tone?: keyof typeof tones
} & (({ as?: "p" } & ComponentProps<"p">) | As<"span" | "div" | "label">)

export function Text({ variant = "body", tone = "default", as = "p", className, ref, ...props }: TextProps) {
  return createElement(as, {
    ...props,
    ref,
    "data-slot": "text",
    className: cn(`lui-text-${variant}`, tones[tone], className),
  })
}
