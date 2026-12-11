import { useCallback, useRef } from "react"
import type { CompositionEvent, KeyboardEvent } from "react"

export interface UseImeCompositionOptions<T extends HTMLElement> {
  onCompositionStart?: (event: CompositionEvent<T>) => void
  onCompositionEnd?: (event: CompositionEvent<T>) => void
  onKeyDown?: (event: KeyboardEvent<T>) => void
  /**
   * Fires when Enter is pressed outside of an active IME composition session.
   * For multi-line Textarea, `allowShiftNewline` prevents firing on Shift+Enter.
   */
  onEnterPress?: (event: KeyboardEvent<T>) => void
  /** When true, Shift+Enter does not trigger onEnterPress. Defaults to true. */
  allowShiftNewline?: boolean
}

export interface UseImeCompositionReturn<T extends HTMLElement> {
  isComposingRef: React.RefObject<boolean>
  handleCompositionStart: (event: CompositionEvent<T>) => void
  handleCompositionEnd: (event: CompositionEvent<T>) => void
  handleKeyDown: (event: KeyboardEvent<T>) => void
}

/**
 * Protects Chinese/Japanese/Korean IME candidate confirmation from prematurely
 * triggering Enter submissions — including Safari & WeChat WebView edge cases
 * where `compositionend` fires immediately before `keydown(Enter)` or `keyCode === 229`.
 */
export function useImeComposition<T extends HTMLElement = HTMLInputElement>(
  options: UseImeCompositionOptions<T> = {}
): UseImeCompositionReturn<T> {
  const {
    onCompositionStart,
    onCompositionEnd,
    onKeyDown,
    onEnterPress,
    allowShiftNewline = true,
  } = options

  const isComposingRef = useRef(false)
  const lastCompositionEndAtRef = useRef(0)

  const handleCompositionStart = useCallback(
    (event: CompositionEvent<T>) => {
      isComposingRef.current = true
      onCompositionStart?.(event)
    },
    [onCompositionStart]
  )

  const handleCompositionEnd = useCallback(
    (event: CompositionEvent<T>) => {
      isComposingRef.current = false
      lastCompositionEndAtRef.current = Date.now()
      onCompositionEnd?.(event)
    },
    [onCompositionEnd]
  )

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<T>) => {
      onKeyDown?.(event)

      if (!onEnterPress || event.defaultPrevented) {
        return
      }

      if (event.key !== "Enter") {
        return
      }

      if (allowShiftNewline && event.shiftKey) {
        return
      }

      const nativeEvent = event.nativeEvent as globalThis.KeyboardEvent & {
        keyCode?: number
      }
      const justEndedComposition =
        Date.now() - lastCompositionEndAtRef.current < 32

      if (
        isComposingRef.current ||
        nativeEvent.isComposing ||
        nativeEvent.keyCode === 229 ||
        justEndedComposition
      ) {
        return
      }

      onEnterPress(event)
    },
    [onKeyDown, onEnterPress, allowShiftNewline]
  )

  return {
    isComposingRef,
    handleCompositionStart,
    handleCompositionEnd,
    handleKeyDown,
  }
}
