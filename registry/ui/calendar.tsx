"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface DateRange {
  from: Date
  to: Date
}

export interface CalendarOptions {
  locale?: string
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  min?: Date
  max?: Date
  isDateDisabled?: (date: Date) => boolean
}

export type CalendarProps = CalendarOptions & { ref?: React.Ref<HTMLDivElement> } & (
  | { mode?: "single"; value?: Date | null; onSelect: (day: Date) => void }
  | { mode: "range"; value?: DateRange | null; onSelect: (range: DateRange) => void }
)

// Work in civil days. A local day can span 23 or 25 hours.
export function localDay(date: Date, offset = 0) {
  const result = new Date(date)
  result.setHours(0, 0, 0, 0)
  result.setDate(result.getDate() + offset)
  return result
}

export function monthStart(date: Date, offset = 0) {
  const result = localDay(date)
  result.setMonth(date.getMonth() + offset, 1)
  return result
}

function shiftMonth(date: Date, offset: number) {
  const lastDay = localDay(monthStart(date, offset + 1), -1).getDate()
  return localDay(monthStart(date, offset), Math.min(date.getDate(), lastDay) - 1)
}

export function disabledDay(date: Date, { min, max, isDateDisabled }: CalendarOptions) {
  return Boolean((min && date < localDay(min)) || (max && date > localDay(max)) || isDateDisabled?.(date))
}

function clampDay(date: Date, { min, max }: CalendarOptions) {
  if (min && date < localDay(min)) return localDay(min)
  if (max && date > localDay(max)) return localDay(max)
  return date
}

export function orderedRange(a: Date, b: Date) {
  const first = localDay(a)
  const last = localDay(b)
  return first <= last ? { from: first, to: last } : { from: last, to: first }
}

function desktop() {
  return window.matchMedia("(min-width: 768px)")
}

function subscribe(resize: () => void) {
  const query = desktop()
  query.addListener(resize)
  return () => query.removeListener(resize)
}

export function Calendar(props: CalendarProps) {
  const { ref, locale = "en-US", weekStartsOn = 0, min, max } = props
  const zh = locale.startsWith("zh")
  const wide = React.useSyncExternalStore(subscribe, () => desktop().matches, () => false)
  const count = props.mode === "range" && wide ? 2 : 1
  const today = localDay(new Date())
  const [anchor, setAnchor] = React.useState<Date | null>(null)
  const [preview, setPreview] = React.useState<Date | null>(null)
  const [focus, setFocus] = React.useState(() => {
    const initial = props.mode === "range" ? props.value?.from : props.value
    return clampDay(localDay(initial ?? today), props)
  })
  const [month, setMonth] = React.useState(() => monthStart(focus))
  const first = count === 1 ? monthStart(focus) : month
  const after = monthStart(first, count)
  const secondMonth = count === 2 ? monthStart(first, 1) : null
  const lastInFirst = secondMonth && localDay(secondMonth, -1).getTime()
  const focusRef = React.useRef<HTMLButtonElement>(null)
  const restoreFocus = React.useRef(false)
  const selection = anchor ? orderedRange(anchor, preview ?? anchor)
    : !props.value ? null
    : props.mode === "range" ? orderedRange(props.value.from, props.value.to)
    : orderedRange(props.value, props.value)
  const from = selection?.from.getTime()
  const to = selection?.to.getTime()

  const format = React.useMemo(() => ({
    month: new Intl.DateTimeFormat(locale, { year: "numeric", month: "long" }),
    weekday: new Intl.DateTimeFormat(locale, { weekday: zh ? "narrow" : "short" }),
    day: new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", day: "numeric", weekday: "long" }),
  }), [locale, zh])

  React.useLayoutEffect(() => {
    if (restoreFocus.current) {
      focusRef.current?.focus()
      restoreFocus.current = false
    }
  }, [focus])

  function moveTo(target: Date) {
    const next = clampDay(target, props)
    if (next < first) setMonth(monthStart(next))
    else if (next >= after) setMonth(monthStart(next, 1 - count))
    restoreFocus.current = true
    setFocus(next)
    if (anchor && !disabledDay(next, props)) setPreview(next)
  }

  function changeMonth(step: number) {
    setMonth(monthStart(first, step))
    setFocus(clampDay(shiftMonth(focus, step), props))
    setPreview(null)
  }

  function navigate(event: React.KeyboardEvent, day: Date) {
    const start = (day.getDay() - weekStartsOn + 7) % 7
    let target: Date
    switch (event.key) {
      case "ArrowLeft": target = localDay(day, -1); break
      case "ArrowRight": target = localDay(day, 1); break
      case "ArrowUp": target = localDay(day, -7); break
      case "ArrowDown": target = localDay(day, 7); break
      case "PageUp": target = shiftMonth(day, event.shiftKey ? -12 : -1); break
      case "PageDown": target = shiftMonth(day, event.shiftKey ? 12 : 1); break
      case "Home": target = localDay(day, -start); break
      case "End": target = localDay(day, 6 - start); break
      default: return
    }
    event.preventDefault()
    moveTo(target)
  }

  function select(day: Date) {
    moveTo(day)
    if (props.mode !== "range") {
      props.onSelect(day)
    } else if (anchor) {
      props.onSelect(orderedRange(anchor, day))
      setAnchor(null)
      setPreview(null)
    } else {
      setAnchor(day)
    }
  }

  function renderDay(day: Date, current: Date, weekday: number) {
    const time = day.getTime()
    const outside = day.getMonth() !== current.getMonth()
    // Keep the six rows, but never repeat a date shown in the other grid.
    if (outside && day >= first && day < after) return <td key={time} aria-hidden="true" className="h-9" />
    const disabled = disabledDay(day, props)
    const active = !outside && time === focus.getTime()
    const isToday = time === today.getTime()
    const endpoint = time === from || time === to
    const inRange = from !== undefined && to !== undefined && from < to && time >= from && time <= to
    const rowStart = weekday === 0 || time === secondMonth?.getTime()
    const rowEnd = weekday === 6 || time === lastInFirst
    const showBand = inRange && !(time === from && rowEnd) && !(time === to && rowStart)

    return (
      <td key={time} aria-selected={endpoint || inRange} className="relative h-9">
        {showBand && (
          <span
            aria-hidden="true"
            data-slot="calendar-band"
            className={cn(
              "pointer-events-none absolute inset-y-0 bg-[var(--lui-accent-range)]",
              time === from ? "left-1/2" : "left-0",
              time === to ? "right-1/2" : "right-0",
              rowStart && "rounded-l-full",
              rowEnd && "rounded-r-full"
            )}
          />
        )}
        <button
          type="button"
          ref={active ? focusRef : undefined}
          data-picker-focus={active ? "" : undefined}
          tabIndex={active ? 0 : -1}
          aria-label={format.day.format(day)}
          aria-current={isToday ? "date" : undefined}
          aria-disabled={disabled}
          onKeyDown={(event) => navigate(event, day)}
          onPointerEnter={() => { if (anchor && !disabled) setPreview(day) }}
          onClick={() => { if (!disabled) select(day) }}
          className={cn(
            "lui-text-meta relative mx-auto flex size-9 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[var(--lui-ring-border)] motion-safe:transition-colors motion-safe:duration-100",
            disabled ? "cursor-not-allowed opacity-35" : "cursor-pointer",
            endpoint ? "bg-[var(--lui-accent-signal)] text-[#ffffff]" : [
              outside && "text-[var(--lui-fg-muted)]",
              !disabled && !inRange && "hover:bg-[var(--lui-surface-hover)]",
            ]
          )}
        >
          {day.getDate()}
          {isToday && <span aria-hidden="true" className="absolute bottom-1 size-1 rounded-full bg-current" />}
        </button>
      </td>
    )
  }

  return (
    <div
      ref={ref}
      data-slot="calendar"
      className="relative flex gap-6"
      onPointerLeave={() => setPreview(null)}
    >
      <Button
        variant="ghost"
        size="sm"
        icon={<ChevronLeft />}
        className="absolute left-0"
        aria-label={zh ? "上个月" : "Previous month"}
        disabled={!!min && first <= monthStart(min)}
        onClick={() => changeMonth(-1)}
      />
      <Button
        variant="ghost"
        size="sm"
        icon={<ChevronRight />}
        className="absolute right-0"
        aria-label={zh ? "下个月" : "Next month"}
        disabled={!!max && after > localDay(max)}
        onClick={() => changeMonth(1)}
      />
      {Array.from({ length: count }, (_, index) => {
        const current = monthStart(first, index)
        const title = format.month.format(current)
        const start = localDay(current, -((current.getDay() - weekStartsOn + 7) % 7))
        return (
          <div key={current.getTime()} className="w-[min(280px,calc(100vw-48px))]">
            <div aria-live="polite" className="lui-text-control mb-2 flex h-8 items-center justify-center">{title}</div>
            <table role="grid" aria-label={title} aria-multiselectable={props.mode === "range"} className="w-full table-fixed border-collapse text-center tabular-nums">
              <thead>
                <tr>
                  {Array.from({ length: 7 }, (_, i) => (
                    <th key={i} scope="col" className="lui-text-caption h-8 text-[var(--lui-fg-muted)]">{format.weekday.format(localDay(start, i))}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 6 }, (_, week) => (
                  <tr key={week}>
                    {Array.from({ length: 7 }, (_, weekday) =>
                      renderDay(localDay(start, week * 7 + weekday), current, weekday)
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      })}
    </div>
  )
}
