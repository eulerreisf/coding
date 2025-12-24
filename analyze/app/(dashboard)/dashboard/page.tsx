import { getCalls } from '@/actions/calls'
import { StatsCard } from '@/components/dashboard/stats-card'
import { PerformanceChart } from '@/components/dashboard/performance-chart'
import { CallCard } from '@/components/calls/call-card'
import {
  TrendingUp,
  Phone,
  Target,
  Award,
  ArrowRight,
} from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { subMonths } from 'date-fns'

export default async function DashboardPage() {
  const calls = await getCalls()

  const completedCalls = calls.filter((c) => c.status === 'completed')
  const totalCalls = completedCalls.length
  const averageScore =
    totalCalls > 0
      ? Math.round(
          completedCalls.reduce((sum, c) => sum + (c.score || 0), 0) /
            totalCalls
        )
      : 0

  // Calls do último mês
  const lastMonthDate = subMonths(new Date(), 1)
  const lastMonthCalls = completedCalls.filter((c) => {
    const callDate = new Date(c.created_at)
    return callDate > lastMonthDate
  })

  const lastMonthAverage =
    lastMonthCalls.length > 0
      ? Math.round(
          lastMonthCalls.reduce((sum, c) => sum + (c.score || 0), 0) /
            lastMonthCalls.length
        )
      : 0

  const improvement = lastMonthAverage - averageScore

  const bestScore = Math.max(...completedCalls.map((c) => c.score || 0), 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Visão geral da performance das suas chamadas
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total de Chamadas"
          value={totalCalls.toString()}
          icon={Phone}
          description="Chamadas analisadas"
        />
        <StatsCard
          title="Pontuação Média"
          value={averageScore.toString()}
          icon={Target}
          description="Performance geral"
        />
        <StatsCard
          title="Melhoria Mensal"
          value={`${improvement > 0 ? '+' : ''}${improvement}`}
          icon={TrendingUp}
          description="vs. mês anterior"
        />
        <StatsCard
          title="Melhor Pontuação"
          value={bestScore.toString()}
          icon={Award}
          description="Sua melhor performance"
        />
      </div>

      {/* Performance Chart */}
      <PerformanceChart calls={completedCalls} />

      {/* Recent Calls */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Chamadas Recentes</h2>
          <Button asChild variant="ghost">
            <Link href="/calls">
              Ver Todas
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        {calls.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Phone className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium mb-2">
              Nenhuma chamada ainda
            </p>
            <p className="mb-4">
              Comece fazendo upload de sua primeira chamada
            </p>
            <Button asChild>
              <Link href="/calls/new">Analisar Primeira Chamada</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {calls.slice(0, 6).map((call) => (
              <CallCard key={call.id} call={call} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
