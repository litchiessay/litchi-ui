import * as React from "react"

async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && typeof navigator.clipboard?.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Fall through to the legacy clipboard API in restricted WebViews.
    }
  }

  if (typeof document === "undefined") return false

  const previouslyFocused = document.activeElement
  const textarea = document.createElement("textarea")
  textarea.value = text
  textarea.setAttribute("readonly", "")
  textarea.style.position = "fixed"
  textarea.style.opacity = "0"
  textarea.style.pointerEvents = "none"
  document.body.appendChild(textarea)
  textarea.select()

  try {
    return document.execCommand("copy")
  } catch {
    return false
  } finally {
    textarea.remove()
    if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus({ preventScroll: true })
  }
}

export function useClipboard(text: string) {
  const [feedback, setFeedback] = React.useState<{ text: string } | null>(null)

  React.useEffect(() => {
    if (!feedback) return
    const timer = window.setTimeout(() => setFeedback(null), 1800)
    return () => window.clearTimeout(timer)
  }, [feedback])

  async function copy() {
    const succeeded = await copyTextWithFallback(text)
    if (succeeded) setFeedback({ text })
    return succeeded
  }

  return { copy, copied: feedback?.text === text }
}
