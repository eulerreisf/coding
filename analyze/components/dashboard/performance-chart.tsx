'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import type { Call } from '@/types'
import { format, subDays } from 'date-fns'

interface PerformanceChartProps {
  calls: Call[]
}

export function PerformanceChart({ calls }: PerformanceChartProps) {
  // Agrupar chamadas por dia nos últimos 30 dias
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const date = subDays(new Date(), 29 - i)
    const dateStr = format(date, 'yyyy-MM-dd')

    const dayCalls = calls.filter((c) => {
      const callDate = format(new Date(c.created_at), 'yyyy-MM-dd')
      return callDate === dateStr && c.score !== null
    })

    const avgScore =
      dayCalls.length > 0
        ? Math.round(
            dayCalls.reduce((sum, c) => sum + (c.score || 0), 0) /
              dayCalls.length
          )
        : null

    return {
      date: format(date, 'dd/MM'),
      score: avgScore,
    }
  }).filter((d) => d.score !== null)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tendência de Performance</CardTitle>
      </CardHeader>
      <CardContent>
        {last30Days.length === 0 ? (
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            Sem dados suficientes para gerar gráfico
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={last30Days}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="date" stroke="#888" fontSize={12} />
              <YAxis domain={[0, 100]} stroke="#888" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1a1a1a',
                  border: '1px solid #333',
                  borderRadius: '8px',
                }}
              />
              <Line
                type="monotone"
                dataKey="score"
                stroke="#00FF88"
                strokeWidth={2}
                dot={{ fill: '#00FF88', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  )
}
