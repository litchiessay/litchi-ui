"use client"

import * as React from "react"
import { Check, Search } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { PickerPopover, type PickerProps } from "./picker-popover"

export interface ComboboxOption {
  value: string
  label: string
  group?: string
  description?: string
  icon?: React.ReactNode
  disabled?: boolean
}

interface CommonProps extends PickerProps {
  options: readonly ComboboxOption[]
  searchPlaceholder?: string
  emptyText?: React.ReactNode
  icon?: React.ReactNode
}

export type ComboboxProps = CommonProps & (
  | {
      multiple?: false
      value?: string
      defaultValue?: string
      onValueChange?: (value: string) => void
    }
  | {
      multiple: true
      value?: readonly string[]
      defaultValue?: readonly string[]
      onValueChange?: (value: string[]) => void
    }
)

export function Combobox({
  options,
  placeholder = "Select an option",
  searchPlaceholder = "Search…",
  emptyText = "No results",
  icon,
  multiple,
  clearable = multiple,
  defaultValue,
  value,
  onValueChange,
  ...props
}: ComboboxProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const current = value ?? internal
  const selected = new Set(typeof current === "string" ? (current ? [current] : []) : current)
  const first = options.find((option) => selected.has(option.value))

  function choose(next: Set<string>) {
    const values = [...next]
    if (value === undefined) setInternal(multiple ? values : values[0] ?? "")
    if (multiple) onValueChange?.(values)
    else onValueChange?.(values[0] ?? "")
  }

  return (
    <PickerPopover
      {...props}
      name="combobox"
      placeholder={placeholder}
      icon={icon ?? first?.icon ?? <Search aria-hidden="true" />}
      label={multiple && selected.size ? (
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate">{placeholder}</span>
          <Badge variant="secondary">{selected.size}</Badge>
        </span>
      ) : first?.label}
      clearable={clearable}
      onClear={() => choose(new Set())}
    >
      {(close) => (
        <OptionList
          options={options}
          selected={selected}
          multiple={multiple}
          searchPlaceholder={searchPlaceholder}
          emptyText={emptyText}
          onSelect={(item) => {
            if (!multiple) {
              choose(new Set([item.value]))
              close()
              return
            }
            const next = new Set(selected)
            if (next.has(item.value)) next.delete(item.value)
            else next.add(item.value)
            choose(next)
          }}
        />
      )}
    </PickerPopover>
  )
}

interface OptionListProps extends Pick<CommonProps, "options" | "searchPlaceholder" | "emptyText"> {
  multiple?: boolean
  selected: Set<string>
  onSelect: (item: ComboboxOption) => void
}

function OptionList({ options, multiple, selected, onSelect, searchPlaceholder, emptyText }: OptionListProps) {
  const listId = React.useId()
  const [query, setQuery] = React.useState("")
  const [highlight, setHighlight] = React.useState(() => options.find((item) => selected.has(item.value))?.value)
  const groups = React.useMemo(() => {
    const result = new Map<string, ComboboxOption[]>()
    const term = query.trim().toLocaleLowerCase()
    for (const option of options) {
      const key = option.group ?? ""
      if (term && ![key, option.label, option.description, option.value].some((text) => text?.toLocaleLowerCase().includes(term))) continue
      if (!result.has(key)) result.set(key, [])
      result.get(key)!.push(option)
    }
    return [...result]
  }, [options, query])
  const enabled = groups.flatMap(([, items]) => items.filter((item) => !item.disabled))
  const active = enabled.find((item) => item.value === highlight) ?? enabled[0]
  const activeId = active && `${listId}-${enabled.indexOf(active)}`
  const activeRef = React.useRef<HTMLDivElement>(null)

  React.useLayoutEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", behavior: "instant" })
  }, [active, query])

  return (
    <>
      <Input
        data-picker-focus=""
        role="combobox"
        aria-label={searchPlaceholder}
        aria-autocomplete="list"
        aria-expanded="true"
        aria-controls={listId}
        aria-activedescendant={activeId}
        autoComplete="off"
        placeholder={searchPlaceholder}
        className="shrink-0"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setHighlight(undefined)
        }}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || event.keyCode === 229) return
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
          event.preventDefault()
          if (!active) return
          const step = event.key === "ArrowDown" ? 1 : -1
          setHighlight(enabled[(enabled.indexOf(active) + step + enabled.length) % enabled.length].value)
        }}
        onEnterPress={(event) => {
          event.preventDefault()
          if (active) onSelect(active)
        }}
      />
      <div role="listbox" id={listId} aria-multiselectable={multiple} className="max-h-72 overflow-y-auto overscroll-contain">
        {groups.map(([group, items]) => (
          <div key={group} role={group ? "group" : undefined} aria-label={group || undefined}>
            {group && <div className="lui-text-caption px-3 pt-2 pb-1 text-[var(--lui-fg-muted)]">{group}</div>}
            {items.map((item) => (
              <div
                key={item.value}
                role="option"
                id={item === active ? activeId : undefined}
                ref={item === active ? activeRef : undefined}
                aria-selected={selected.has(item.value)}
                aria-disabled={item.disabled}
                onPointerMove={() => { if (!item.disabled) setHighlight(item.value) }}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => { if (!item.disabled) onSelect(item) }}
                className={cn(
                  "lui-text-body flex min-h-10 cursor-pointer items-center gap-3 rounded-[var(--lui-radius-item)] px-3 py-2 select-none motion-safe:transition-colors [&_svg]:size-4 [&_svg]:shrink-0",
                  item === active && "bg-[var(--lui-surface-hover)]",
                  item.disabled && "cursor-not-allowed opacity-45"
                )}
              >
                {item.icon && <span aria-hidden="true" className="text-[var(--lui-fg-muted)]">{item.icon}</span>}
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  {item.label}
                  {item.description && <span className="lui-text-meta block text-[var(--lui-fg-muted)]">{item.description}</span>}
                </span>
                {selected.has(item.value) && <Check aria-hidden="true" className="text-[var(--lui-accent-signal)]" />}
              </div>
            ))}
          </div>
        ))}
        {!groups.length && <div role="status" className="lui-text-meta px-3 py-6 text-center text-[var(--lui-fg-muted)]">{emptyText}</div>}
      </div>
    </>
  )
}
