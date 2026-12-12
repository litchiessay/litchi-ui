"use client"

import * as React from "react"
import { CalendarDays } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar, disabledDay, localDay, type CalendarOptions } from "./calendar"
import { PickerPopover, type PickerProps } from "./picker-popover"

export interface DatePickerProps extends PickerProps, CalendarOptions {
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (date: Date | null) => void
  showToday?: boolean
}

export function DatePicker({
  value,
  defaultValue = null,
  onValueChange,
  showToday = true,
  locale = "en-US",
  weekStartsOn,
  min,
  max,
  isDateDisabled,
  ...props
}: DatePickerProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const date = value === undefined ? internal : value
  const zh = locale.startsWith("zh")
  const options = { locale, weekStartsOn, min, max, isDateDisabled }
  const format = new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric" })

  function commit(next: Date | null) {
    if (value === undefined) setInternal(next)
    onValueChange?.(next)
  }

  return (
    <PickerPopover
      name="date-picker"
      placeholder={zh ? "选择日期" : "Choose a date"}
      clearLabel={zh ? "清空日期" : "Clear date"}
      {...props}
      icon={<CalendarDays aria-hidden="true" />}
      label={date ? format.format(date) : null}
      onClear={() => commit(null)}
    >
      {(close) => {
        const today = localDay(new Date())
        const select = (day: Date) => {
          commit(day)
          close()
        }
        return (
          <>
            <Calendar {...options} value={date} onSelect={select} />
            {showToday && (
              <div className="mt-3 flex justify-center border-t border-[var(--lui-border-subtle)] pt-2">
                <Button variant="ghost" size="sm" disabled={disabledDay(today, options)} onClick={() => select(today)}>
                  {zh ? "今天" : "Today"}
                </Button>
              </div>
            )}
          </>
        )
      }}
    </PickerPopover>
  )
}
