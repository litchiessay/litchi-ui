"use client"

import * as React from "react"
import { Check, ChevronDown, Cpu } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button, type ButtonProps } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

export interface ModelPickerOption {
  id: string
  label: string
  description?: string
  capabilities?: readonly string[]
  icon?: React.ReactNode
  disabled?: boolean
}

export interface ModelPickerGroup {
  label: string
  models: readonly ModelPickerOption[]
}

export interface ModelPickerProps extends Pick<ButtonProps, "id" | "className" | "disabled" | "ref"> {
  groups: readonly ModelPickerGroup[]
  variant?: "secondary" | "glass" | "ghost"
  /** Keep the selected model's accessible name on an icon-only trigger. */
  compact?: boolean
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
}

export function ModelPicker({
  groups,
  variant = "secondary",
  compact = false,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select a model",
  className,
  disabled,
  ...props
}: ModelPickerProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const models = groups.flatMap((group) => group.models)
  const selected = models.find((model) => model.id === (value ?? internalValue))
  const label = selected?.label ?? placeholder

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          aria-label={selected ? `Model: ${label}` : label}
          variant={variant}
          size="sm"
          disabled={disabled || models.length === 0}
          className={cn("max-w-full [&>span]:min-w-0 [&>span>span]:min-w-0", className)}
          icon={selected?.icon ?? <Cpu aria-hidden="true" />}
          iconRight={compact ? undefined : <ChevronDown aria-hidden="true" className="opacity-70" />}
          {...props}
        >
          {compact ? null : <span className="truncate">{label}</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" sideOffset={8} collisionPadding={12} className="w-72 max-w-[calc(100vw-1.5rem)]">
        <DropdownMenuRadioGroup
          value={selected?.id ?? ""}
          onValueChange={(next) => {
            if (value === undefined) setInternalValue(next)
            onValueChange?.(next)
          }}
        >
          {groups.map((group, index) => (
            <React.Fragment key={group.label}>
              {index > 0 ? <DropdownMenuSeparator /> : null}
              <DropdownMenuGroup aria-label={group.label}>
                <DropdownMenuLabel>{group.label}</DropdownMenuLabel>
                {group.models.map((model) => (
                  <DropdownMenuRadioItem
                    key={model.id}
                    value={model.id}
                    textValue={model.label}
                    disabled={model.disabled}
                    aria-label={model.label}
                    indicator={<Check aria-hidden="true" className="size-3.5 text-[var(--lui-accent-signal)]" />}
                    className="items-start py-2.5"
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="font-medium [overflow-wrap:anywhere]">{model.label}</span>
                      {model.description ? <span className="lui-text-meta text-[var(--lui-fg-muted)] [overflow-wrap:anywhere]">{model.description}</span> : null}
                      {model.capabilities?.length ? (
                        <span className="flex flex-wrap gap-1">
                          {model.capabilities.map((capability) => (
                            <Badge key={capability} variant="secondary">{capability}</Badge>
                          ))}
                        </span>
                      ) : null}
                    </div>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuGroup>
            </React.Fragment>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
