'use client'

import { useMemo, useState } from 'react'
import { CalendarDays, TrendingUp } from 'lucide-react'
import { es } from 'date-fns/locale'
import {
  endOfDay,
  endOfMonth,
  endOfWeek,
  endOfYear,
  format,
  startOfDay,
  startOfMonth,
  startOfWeek,
  startOfYear,
} from 'date-fns'
import type { DateRange } from 'react-day-picker'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

export interface RevenueOrderPoint {
  createdAt: string | null
  totalAmount: number | null
  status: string
}

type RevenuePreset = 'week' | 'month' | 'year' | 'all' | 'range'

const PRESETS: { id: Exclude<RevenuePreset, 'range'>; label: string }[] = [
  { id: 'week', label: 'W' },
  { id: 'month', label: 'M' },
  { id: 'year', label: 'Y' },
  { id: 'all', label: 'Todo' },
]

function countsForRevenue(status: string) {
  return status !== 'cancelado' && status !== 'reembolsado'
}

function formatEur(amount: number) {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

function formatShort(date: Date) {
  return format(date, 'd MMM', { locale: es })
}

function presetBounds(preset: Exclude<RevenuePreset, 'range' | 'all'>, now: Date) {
  if (preset === 'week') {
    return {
      from: startOfWeek(now, { weekStartsOn: 1 }),
      to: endOfWeek(now, { weekStartsOn: 1 }),
    }
  }
  if (preset === 'year') {
    return { from: startOfYear(now), to: endOfYear(now) }
  }
  return { from: startOfMonth(now), to: endOfMonth(now) }
}

function rangeBounds(range: DateRange | undefined) {
  if (!range?.from) return null
  const from = startOfDay(range.from)
  const to = endOfDay(range.to ?? range.from)
  return { from, to }
}

export function AdminRevenueCard({ orders }: { orders: RevenueOrderPoint[] }) {
  const [preset, setPreset] = useState<RevenuePreset>('month')
  const [range, setRange] = useState<DateRange | undefined>()
  const [open, setOpen] = useState(false)

  const summary = useMemo(() => {
    const now = new Date()
    const bounds =
      preset === 'all'
        ? null
        : preset === 'range'
          ? rangeBounds(range)
          : presetBounds(preset, now)

    let total = 0
    let count = 0
    for (const order of orders) {
      if (!countsForRevenue(order.status)) continue
      if (bounds) {
        if (!order.createdAt) continue
        const created = new Date(order.createdAt)
        if (Number.isNaN(created.getTime())) continue
        if (created < bounds.from || created > bounds.to) continue
      }
      const amount = typeof order.totalAmount === 'number' && Number.isFinite(order.totalAmount) ? order.totalAmount : 0
      total += amount
      count += 1
    }

    const noun = `${count} pedido${count === 1 ? '' : 's'}`
    let caption = `${noun} en total`
    if (preset === 'week') caption = `${noun} esta semana`
    if (preset === 'month') caption = `${noun} este mes`
    if (preset === 'year') caption = `${noun} este año`
    if (preset === 'range' && bounds) caption = `${noun} · ${formatShort(bounds.from)} – ${formatShort(bounds.to)}`
    if (preset === 'range' && !bounds) caption = 'Elige inicio y fin'

    return { total, caption }
  }, [orders, preset, range])

  function selectPreset(next: Exclude<RevenuePreset, 'range'>) {
    setPreset(next)
    setRange(undefined)
    setOpen(false)
  }

  function selectRange(next: DateRange | undefined) {
    setRange(next)
    setPreset('range')
    if (!next?.from || !next.to) return
    if (startOfDay(next.from).getTime() === startOfDay(next.to).getTime()) return
    setOpen(false)
  }

  return (
    <div className="flex h-full flex-col bg-white border border-border p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground uppercase tracking-wider">Ingresos</p>
        <TrendingUp className="w-4 h-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
      </div>

      <p className="mt-3 font-serif text-2xl text-foreground">{formatEur(summary.total)}</p>
      <p className="mt-1 truncate text-xs text-muted-foreground">{summary.caption}</p>

      <div className="mt-4 flex">
        <div className="inline-flex max-w-full border border-border" role="group" aria-label="Periodo de ingresos">
          {PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectPreset(item.id)}
              className={cn(
                'h-7 border-r border-border px-2.5 text-[10px] uppercase tracking-wider transition-colors',
                preset === item.id
                  ? 'bg-foreground text-background'
                  : 'bg-white text-muted-foreground hover:text-foreground',
              )}
            >
              {item.label}
            </button>
          ))}
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <button
                type="button"
                aria-label="Elegir fechas"
                className={cn(
                  'inline-flex h-7 w-8 items-center justify-center transition-colors',
                  preset === 'range'
                    ? 'bg-foreground text-background'
                    : 'bg-white text-muted-foreground hover:text-foreground',
                )}
              >
                <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              className="w-auto rounded-none border-border bg-white p-0 shadow-md"
            >
              <Calendar
                mode="range"
                locale={es}
                numberOfMonths={2}
                selected={range}
                onSelect={selectRange}
                defaultMonth={range?.from}
                disabled={{ after: new Date() }}
                className="[--cell-size:2.25rem]"
              />
              <div className="flex items-center justify-between gap-4 border-t border-border px-3 py-2">
                <p className="truncate text-[11px] text-muted-foreground">
                  {range?.from
                    ? `${formatShort(range.from)}${range.to ? ` – ${formatShort(range.to)}` : ''}`
                    : 'Inicio y fin'}
                </p>
                <button
                  type="button"
                  onClick={() => selectPreset('month')}
                  className="shrink-0 text-[10px] uppercase tracking-wider text-muted-foreground hover:text-foreground"
                >
                  Mes actual
                </button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </div>
  )
}
