import * as React from "react"
import { Check, FileCode2, Files, Users } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Combobox } from "@/components/ui/combobox"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { DatePicker } from "@/components/ui/date-picker"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Text } from "@/components/ui/typography"

const classes = [
  { value: "7-1", label: "七年级一班", group: "七年级", description: "32 位学生" },
  { value: "7-2", label: "七年级二班", group: "七年级", description: "36 位学生" },
  { value: "8-1", label: "八年级一班", group: "八年级", description: "34 位学生" },
  { value: "8-2", label: "八年级二班", group: "八年级", description: "30 位学生" },
].map((item) => ({ ...item, icon: <Users aria-hidden="true" /> }))

const files = ["ui/button", "ui/input", "ui/combobox", "ai/message", "ai/chat-composer", "ai/cited-answer"].map((path) => {
  const [folder, name] = path.split("/")
  return { value: path, label: `${name}.tsx`, group: `registry/${folder}`, icon: <FileCode2 /> }
})

function ComboboxDemo() {
  return (
    <div className="grid max-w-xl gap-5 sm:grid-cols-2">
      <div className="grid min-w-0 gap-2">
        <Text as="span" variant="meta" tone="secondary">Class</Text>
        <Combobox options={classes} defaultValue="7-1" aria-label="Class" placeholder="选择班级" searchPlaceholder="搜索班级…" emptyText="没有匹配的班级" />
      </div>
      <div className="grid min-w-0 gap-2">
        <Text as="span" variant="meta" tone="secondary">Source files</Text>
        <Combobox multiple options={files} defaultValue={["ui/button", "ui/input"]} placeholder="Files" icon={<Files />} searchPlaceholder="Search files…" />
      </div>
    </div>
  )
}

interface Assignment {
  id: number
  title: string
  group: string
  submitted: number
  status: string
}

const assignments: Assignment[] = [
  { id: 1, title: "那一刻，我长大了", group: "7-1", submitted: 32, status: "待复核" },
  { id: 2, title: "窗外的风景", group: "8-2", submitted: 28, status: "已完成" },
  { id: 3, title: "藏在细节里的爱", group: "7-2", submitted: 35, status: "批改中" },
  { id: 4, title: "一次难忘的远行", group: "8-1", submitted: 31, status: "待复核" },
  { id: 5, title: "写给未来的自己", group: "7-1", submitted: 29, status: "已完成" },
  { id: 6, title: "雨中的背影", group: "8-1", submitted: 34, status: "已完成" },
  { id: 7, title: "家乡的味道", group: "8-2", submitted: 30, status: "待复核" },
  { id: 8, title: "我学会了倾听", group: "7-2", submitted: 36, status: "批改中" },
  { id: 9, title: "课间十分钟", group: "8-1", submitted: 26, status: "待复核" },
  { id: 10, title: "第一次登台", group: "7-1", submitted: 30, status: "已完成" },
  { id: 11, title: "秋天的校园", group: "7-2", submitted: 34, status: "已完成" },
  { id: 12, title: "我眼中的春天", group: "8-2", submitted: 29, status: "待复核" },
]

const classNameFor = (row: Assignment) => classes.find((item) => item.value === row.group)?.label

const columns: DataTableColumn<Assignment>[] = [
  { id: "title", header: "作文题目", accessorKey: "title", width: "40%", sortable: true },
  { id: "class", header: "班级", accessorFn: classNameFor, sortable: true },
  {
    id: "status", header: "批改状态", accessorKey: "status",
    cell: (row) => (
      <Badge variant={row.status === "待复核" ? "secondary" : "outline"}>
        {row.status === "已完成" && <Check className="text-[var(--lui-accent-signal)]" />}
        {row.status}
      </Badge>
    ),
  },
  { id: "submitted", header: "已提交", accessorKey: "submitted", sortable: true, align: "right" },
]

function DataTableDemo() {
  const [data, setData] = React.useState(assignments)
  const [group, setGroup] = React.useState("")
  const [detail, setDetail] = React.useState<Assignment | null>(null)

  return (
    <>
      <DataTable
        aria-label="作文批改任务"
        data={group ? data.filter((row) => row.group === group) : data}
        columns={columns}
        onRowClick={setDetail}
        searchable
        searchPlaceholder="搜索批改任务…"
        emptyText="没有匹配的批改任务"
        toolbarExtra={
          <Combobox
            size="sm"
            options={classes}
            value={group}
            onValueChange={setGroup}
            clearable
            placeholder="全部班级"
            searchPlaceholder="搜索班级…"
            icon={<Users aria-hidden="true" />}
          />
        }
        selectable
        selectionActions={(rows, clear) => (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setData((items) => items.map((row) => rows.includes(row) ? { ...row, status: "已完成" } : row))
              clear()
            }}
          >
            标记完成
          </Button>
        )}
        pageSize={5}
      />
      <Dialog open={!!detail} onOpenChange={(open) => { if (!open) setDetail(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{detail?.title}</DialogTitle>
            <DialogDescription>{detail && `${classNameFor(detail)} · 已提交 ${detail.submitted} 篇 · ${detail.status}`}</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  )
}

function dateOffset(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date
}

function DatePickerDemo() {
  return (
    <div className="grid max-w-60 gap-2">
      <Text as="span" variant="meta" tone="secondary">Due date</Text>
      <DatePicker locale="zh-CN" weekStartsOn={1} min={new Date()} defaultValue={dateOffset(3)} placeholder="选择截止日期" clearable />
    </div>
  )
}

function DateRangePickerDemo() {
  return (
    <div className="grid max-w-80 gap-2">
      <Text as="span" variant="meta" tone="secondary">Reporting period</Text>
      <DateRangePicker locale="zh-CN" weekStartsOn={1} defaultValue={{ from: dateOffset(-6), to: new Date() }} clearable />
    </div>
  )
}

export const DATA_SHOWCASES = [
  {
    id: "combobox",
    label: "Combobox",
    description: "Search for a class in Chinese or select several files with the arrow keys and Enter.",
    Demo: ComboboxDemo,
    code: `import { Combobox } from "@/components/ui/combobox"

export function Example() {
  const options = [
    { value: "7-1", label: "七年级一班", group: "七年级", description: "32 位学生" },
    { value: "7-2", label: "七年级二班", group: "七年级", description: "36 位学生" },
  ]
  return (
    <Combobox
      multiple
      options={options}
      defaultValue={["7-1"]}
      placeholder="选择班级"
      searchPlaceholder="搜索班级…"
    />
  )
}`,
  },
  {
    id: "data-table",
    label: "DataTable",
    description: "Sort by submissions, open an assignment or mark selected essays as reviewed.",
    Demo: DataTableDemo,
    code: `import { DataTable, type DataTableColumn } from "@/components/ui/data-table"

type Task = { id: number; title: string; submitted: number }

const columns: DataTableColumn<Task>[] = [
  { id: "title", header: "作文题目", accessorKey: "title" },
  { id: "count", header: "已提交", accessorKey: "submitted", sortable: true, align: "right" },
]

export function Example() {
  return (
    <DataTable
      data={[{ id: 1, title: "窗外的风景", submitted: 28 }]}
      columns={columns}
      searchable
      selectable
      pageSize={5}
    />
  )
}`,
  },
  {
    id: "date-picker",
    label: "DatePicker",
    description: "Choose a deadline from today onward. Use Page Up or Page Down to change months.",
    Demo: DatePickerDemo,
    code: `import { DatePicker } from "@/components/ui/date-picker"

export function Example() {
  return <DatePicker locale="zh-CN" weekStartsOn={1} min={new Date()} clearable />
}`,
  },
  {
    id: "date-range-picker",
    label: "DateRangePicker",
    description: "Pick a reporting period with a shortcut or select two dates across months.",
    Demo: DateRangePickerDemo,
    code: `import { DateRangePicker } from "@/components/ui/date-range-picker"

export function Example() {
  const to = new Date()
  const from = new Date(to)
  from.setDate(to.getDate() - 6)
  return (
    <DateRangePicker
      locale="zh-CN"
      weekStartsOn={1}
      defaultValue={{ from, to }}
      clearable
    />
  )
}`,
  },
]
