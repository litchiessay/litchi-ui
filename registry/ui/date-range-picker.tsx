"use client"

import * as React from "react"
import { CalendarRange } from "lucide-react"

import { ActionBar } from "@/components/ui/action-bar"
import { Button } from "@/components/ui/button"
import { Calendar, disabledDay, localDay, monthStart, orderedRange, type CalendarOptions, type DateRange } from "./calendar"
import { PickerPopover, type PickerProps } from "./picker-popover"

export type { DateRange } from "./calendar"

export interface DateRangePreset {
  label: string
  range: DateRange
}

export interface DateRangePickerProps extends PickerProps, CalendarOptions {
  value?: DateRange | null
  defaultValue?: DateRange | null
  onValueChange?: (range: DateRange | null) => void
  presets?: readonly DateRangePreset[]
}

function defaultPresets(zh: boolean): DateRangePreset[] {
  const today = localDay(new Date())
  return [
    { label: zh ? "近 7 天" : "Last 7 days", range: { from: localDay(today, -6), to: today } },
    { label: zh ? "近 30 天" : "Last 30 days", range: { from: localDay(today, -29), to: today } },
    { label: zh ? "本月" : "This month", range: { from: monthStart(today), to: localDay(monthStart(today, 1), -1) } },
  ]
}

export function DateRangePicker({
  value,
  defaultValue = null,
  onValueChange,
  presets,
  locale = "en-US",
  weekStartsOn,
  min,
  max,
  isDateDisabled,
  ...props
}: DateRangePickerProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const range = value === undefined ? internal : value
  const zh = locale.startsWith("zh")
  const options = { locale, weekStartsOn, min, max, isDateDisabled }
  const format = new Intl.DateTimeFormat(locale, { year: "numeric", month: "2-digit", day: "2-digit" })

  function commit(next: DateRange | null) {
    if (value === undefined) setInternal(next)
    onValueChange?.(next)
  }

  return (
    <PickerPopover
      name="date-range-picker"
      placeholder={zh ? "开始日期 — 结束日期" : "Start date — End date"}
      clearLabel={zh ? "清空日期范围" : "Clear date range"}
      {...props}
      icon={<CalendarRange aria-hidden="true" />}
      label={range ? `${format.format(range.from)} — ${format.format(range.to)}` : null}
      onClear={() => commit(null)}
    >
      {(close) => {
        const choices = presets ?? defaultPresets(zh)
        const select = (next: DateRange) => {
          commit(next)
          close()
        }
        return (
          <>
            {choices.length > 0 && (
              <ActionBar compact className="mb-4 border-b border-[var(--lui-border-subtle)] pb-3 max-md:max-w-[min(280px,calc(100vw-48px))]">
                {choices.map(({ label, range: preset }) => {
                  const next = orderedRange(preset.from, preset.to)
                  return (
                    <Button
                      key={label}
                      size="sm"
                      variant="secondary"
                      disabled={disabledDay(next.from, options) || disabledDay(next.to, options)}
                      onClick={() => select(next)}
                    >
                      {label}
                    </Button>
                  )
                })}
              </ActionBar>
            )}
            <Calendar {...options} mode="range" value={range} onSelect={select} />
          </>
        )
      }}
    </PickerPopover>
  )
}
