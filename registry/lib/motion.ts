import { useLayoutEffect, useRef, type RefObject } from "react"

export const LUI_EASE_OUT = "cubic-bezier(0.25, 1, 0.5, 1)"
export const LUI_DURATION_MORPH = 220

/**
 * Returns true when the user prefers reduced motion.
 * Safe in SSR and older WebViews without matchMedia.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

export interface UseWidthMorphOptions {
  /** Disable morphing (for example on full-width or icon-only buttons). */
  enabled?: boolean
  /** Animation duration in milliseconds. */
  duration?: number
  /** CSS easing curve. */
  easing?: string
}

function measureWidth(element: HTMLElement): number {
  // The CSS width excludes the button's active scale.
  const width = Number.parseFloat(window.getComputedStyle(element).width)
  return Number.isFinite(width) ? width : element.offsetWidth
}

/**
 * Smoothly animates an element's width between renders using the native
 * Web Animations API (`element.animate`) with zero external motion libraries.
 * Gracefully degrades on browsers without WAAPI or when reduced motion is enabled.
 */
export function useWidthMorph<T extends HTMLElement>(
  ref: RefObject<T | null>,
  triggerKey: string | number | boolean | undefined,
  options: UseWidthMorphOptions = {}
): void {
  const {
    enabled = true,
    duration = LUI_DURATION_MORPH,
    easing = LUI_EASE_OUT,
  } = options

  const prevWidthRef = useRef<number | null>(null)
  const prevKeyRef = useRef<string | number | boolean | undefined>(triggerKey)
  const activeAnimationRef = useRef<Animation | null>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !enabled) {
      activeAnimationRef.current?.cancel()
      activeAnimationRef.current = null
      prevWidthRef.current = el ? measureWidth(el) : null
      prevKeyRef.current = triggerKey
      return
    }

    const canAnimate =
      typeof el.animate === "function" && !prefersReducedMotion()

    // Cancel any in-flight width animation before measuring the natural target width.
    let startWidth = prevWidthRef.current
    if (activeAnimationRef.current) {
      startWidth = measureWidth(el)
      activeAnimationRef.current.cancel()
      activeAnimationRef.current = null
    }

    const nextWidth = measureWidth(el)
    const keyChanged = prevKeyRef.current !== triggerKey

    prevWidthRef.current = nextWidth
    prevKeyRef.current = triggerKey

    if (
      !canAnimate ||
      !keyChanged ||
      startWidth === null ||
      Math.abs(nextWidth - startWidth) < 1
    ) {
      return
    }

    const animation = el.animate(
      [{ width: `${startWidth}px` }, { width: `${nextWidth}px` }],
      {
        duration,
        easing,
      }
    )

    activeAnimationRef.current = animation
    animation.onfinish = () => {
      if (activeAnimationRef.current === animation) {
        activeAnimationRef.current = null
      }
    }
    animation.oncancel = () => {
      if (activeAnimationRef.current === animation) {
        activeAnimationRef.current = null
      }
    }
  }, [ref, triggerKey, enabled, duration, easing])
}
