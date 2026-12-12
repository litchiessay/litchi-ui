"use client"

import * as React from "react"
import { ArrowDown, ArrowUp, ArrowUpDown, Check, ChevronLeft, ChevronRight, Minus, X } from "lucide-react"

import { ActionBar } from "@/components/ui/action-bar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export interface DataTableColumn<T> {
  id: string
  header: React.ReactNode
  accessorKey?: keyof T
  accessorFn?: (row: T) => unknown
  cell?: (row: T, value: unknown) => React.ReactNode
  sortable?: boolean
  align?: "left" | "right"
  width?: string
}

export interface DataTableProps<T> {
  ref?: React.Ref<HTMLTableElement>
  "aria-label"?: string
  className?: string
  data: readonly T[]
  columns: readonly DataTableColumn<T>[]
  getRowId?: (row: T) => string | number
  onRowClick?: (row: T) => void
  searchable?: boolean
  searchPlaceholder?: string
  toolbarExtra?: React.ReactNode
  selectable?: boolean
  selectionActions?: (rows: T[], clear: () => void) => React.ReactNode
  pageSize?: number
  emptyText?: React.ReactNode
}

type Sorting = { id: string; direction: "ascending" | "descending" }

function readValue<T>(column: DataTableColumn<T>, row: T) {
  if (column.accessorFn) return column.accessorFn(row)
  if (column.accessorKey !== undefined) return row[column.accessorKey]
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" })

function compare(a: unknown, b: unknown) {
  if (typeof a === "number" && typeof b === "number") return a - b
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime()
  return collator.compare(String(a ?? ""), String(b ?? ""))
}

function RowCheckbox({ checked, mixed, label, onChange, disabled }: {
  checked: boolean
  mixed?: boolean
  label: string
  onChange: () => void
  disabled?: boolean
}) {
  return (
    <label className="relative grid size-8 cursor-pointer place-items-center" onClick={(event) => event.stopPropagation()}>
      <input
        type="checkbox"
        aria-label={label}
        checked={checked}
        ref={(node) => { if (node) node.indeterminate = Boolean(mixed) }}
        disabled={disabled}
        onChange={onChange}
        className="peer absolute inset-0 cursor-pointer opacity-0 disabled:cursor-default"
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none grid size-4 place-items-center rounded-[5px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--lui-ring-border)] peer-disabled:opacity-45",
          checked || mixed
            ? "bg-[var(--lui-accent-signal)] text-[#ffffff]"
            : "border border-[var(--lui-fg-subtle)] bg-[var(--lui-surface)] opacity-70"
        )}
      >
        {mixed ? <Minus className="size-3" strokeWidth={3} /> : checked ? <Check className="size-3" strokeWidth={3} /> : null}
      </span>
    </label>
  )
}

export function DataTable<T>({
  ref,
  "aria-label": label,
  className,
  data,
  columns,
  getRowId,
  onRowClick,
  searchable = false,
  searchPlaceholder = "Search…",
  toolbarExtra,
  selectable = false,
  selectionActions,
  pageSize,
  emptyText = "No results",
}: DataTableProps<T>) {
  const [query, setQuery] = React.useState("")
  const [sorting, setSorting] = React.useState<Sorting | null>(null)
  const [page, setPage] = React.useState(0)
  const [selection, setSelection] = React.useState(new Set<string>())

  // Resolve identity before sorting, filtering or slicing the rows.
  const rows = React.useMemo(() => data.map((row, index) => ({
    id: String(getRowId ? getRowId(row) : (row as { id?: string | number })?.id ?? index),
    row,
  })), [data, getRowId])

  const filtered = React.useMemo(() => {
    const term = searchable ? query.trim().toLocaleLowerCase() : ""
    const result = term ? rows.filter(({ row }) =>
      columns.some((column) => String(readValue(column, row) ?? "").toLocaleLowerCase().includes(term))
    ) : rows
    const column = sorting && columns.find((item) => item.id === sorting.id && item.sortable)
    if (!column) return result
    const order = sorting.direction === "ascending" ? 1 : -1
    return [...result].sort((a, b) => order * compare(readValue(column, a.row), readValue(column, b.row)))
  }, [columns, query, rows, searchable, sorting])

  const total = filtered.length
  const size = pageSize && pageSize > 0 ? Math.max(1, Math.floor(pageSize)) : 0
  const last = size ? Math.max(0, Math.ceil(total / size) - 1) : 0
  const current = Math.min(page, last)
  const start = current * size
  const visible = size ? filtered.slice(start, start + size) : filtered
  const checked = visible.filter(({ id }) => selection.has(id)).length
  const all = checked > 0 && checked === visible.length
  const selected = selectable && selection.size ? rows.filter(({ id }) => selection.has(id)).map(({ row }) => row) : []
  const clear = () => setSelection(new Set())

  function toggle(ids: string[], remove: boolean) {
    const next = new Set(selection)
    for (const id of ids) {
      if (remove) next.delete(id)
      else next.add(id)
    }
    setSelection(next)
  }

  function search(value: string) {
    setQuery(value)
    setPage(0)
  }

  return (
    <div data-slot="data-table" className={cn("flex min-w-0 max-w-full flex-col gap-3", className)}>
      {(searchable || toolbarExtra || selected.length > 0) && (
        <ActionBar align="between">
          <ActionBar compact className="min-w-0 flex-1 max-md:basis-full">
            {searchable && (
              <Input
                size="sm"
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="max-w-60 flex-[1_1_9rem]"
                onChange={(event) => {
                  if (!(event.nativeEvent as InputEvent).isComposing) search(event.currentTarget.value)
                }}
                onCompositionEnd={(event) => search(event.currentTarget.value)}
                onEnterPress={(event) => event.preventDefault()}
              />
            )}
            {toolbarExtra}
          </ActionBar>
          {selected.length > 0 && (
            <ActionBar compact className="min-w-0">
              <span role="status" className="lui-text-meta text-[var(--lui-fg-secondary)]">{selected.length} selected</span>
              {selectionActions?.(selected, clear)}
              <Button variant="ghost" size="sm" icon={<X />} aria-label="Clear selection" onClick={clear} />
            </ActionBar>
          )}
        </ActionBar>
      )}
      <div className="min-w-0 overflow-hidden rounded-[var(--lui-radius-card)] bg-[var(--lui-surface)] p-px [box-shadow:var(--lui-shadow-paper)]">
        <div className="overflow-x-auto overscroll-x-contain">
          <table ref={ref} aria-label={label} className="lui-text-body w-full border-collapse text-left whitespace-nowrap tabular-nums">
            <thead>
              <tr className="text-[var(--lui-fg-muted)]">
                {selectable && (
                  <th scope="col" className="w-12 pl-3">
                    <RowCheckbox
                      label="Select page"
                      checked={all}
                      mixed={!all && checked > 0}
                      disabled={!visible.length}
                      onChange={() => toggle(visible.map(({ id }) => id), all)}
                    />
                  </th>
                )}
                {columns.map((column) => {
                  const direction = sorting?.id === column.id ? sorting.direction : undefined
                  const Icon = direction === "ascending" ? ArrowUp : direction === "descending" ? ArrowDown : ArrowUpDown
                  return (
                    <th
                      key={column.id}
                      scope="col"
                      style={{ width: column.width }}
                      aria-sort={direction}
                      className={cn("lui-text-caption px-4 py-2 first:pl-5 last:pr-5", column.align === "right" && "text-right")}
                    >
                      {column.sortable ? (
                        <button
                          type="button"
                          className={cn("lui-focus-ring inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md hover:text-[var(--lui-fg)]", direction && "text-[var(--lui-fg)]")}
                          onClick={() => {
                            setSorting(direction === "descending" ? null : { id: column.id, direction: direction ? "descending" : "ascending" })
                            setPage(0)
                          }}
                        >
                          {column.header}
                          <Icon aria-hidden="true" className="size-3.5" />
                        </button>
                      ) : column.header}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {visible.map(({ id, row }) => (
                <tr
                  key={id}
                  tabIndex={onRowClick ? 0 : undefined}
                  onClick={onRowClick && ((event) => {
                    if (!(event.target as Element).closest("a,button,input,select,textarea,label,[role=button]")) onRowClick(row)
                  })}
                  onKeyDown={onRowClick && ((event) => {
                    if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
                      event.preventDefault()
                      onRowClick(row)
                    }
                  })}
                  className={cn(
                    "border-t border-[var(--lui-border-subtle)] hover:bg-[var(--lui-surface-hover)] motion-safe:transition-colors",
                    selectable && selection.has(id) && "bg-[var(--lui-subtle)]",
                    onRowClick && "cursor-pointer focus-visible:bg-[var(--lui-surface-hover)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--lui-ring-border)]"
                  )}
                >
                  {selectable && (
                    <td className="pl-3">
                      <RowCheckbox label={`Select row ${id}`} checked={selection.has(id)} onChange={() => toggle([id], selection.has(id))} />
                    </td>
                  )}
                  {columns.map((column) => {
                    const value = readValue(column, row)
                    return (
                      <td key={column.id} className={cn("px-4 py-3.5 first:pl-5 last:pr-5", column.align === "right" && "text-right")}>
                        {column.cell ? column.cell(row, value) : String(value ?? "")}
                      </td>
                    )
                  })}
                </tr>
              ))}
              {!visible.length && (
                <tr className="border-t border-[var(--lui-border-subtle)]">
                  <td colSpan={columns.length + Number(selectable)} className="lui-text-meta px-5 py-12 text-center text-[var(--lui-fg-muted)]">{emptyText}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {size > 0 && (
          <ActionBar align="between" className="border-t border-[var(--lui-border-subtle)] px-5 py-3">
            <span role="status" className="lui-text-meta text-[var(--lui-fg-muted)] tabular-nums">
              Showing {total ? start + 1 : 0}–{start + visible.length} of {total}
            </span>
            <ActionBar compact>
              <Button variant="secondary" size="sm" aria-label="Previous page" icon={<ChevronLeft />} disabled={!current} onClick={() => setPage(current - 1)} />
              <Button variant="secondary" size="sm" aria-label="Next page" icon={<ChevronRight />} disabled={current === last} onClick={() => setPage(current + 1)} />
            </ActionBar>
          </ActionBar>
        )}
      </div>
    </div>
  )
}
