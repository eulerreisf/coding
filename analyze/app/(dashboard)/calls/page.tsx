import { getCalls } from '@/actions/calls'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Plus, Phone } from 'lucide-react'
import Link from 'next/link'
import { CallCard } from '@/components/calls/call-card'

export default async function CallsPage() {
  const calls = await getCalls()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Chamadas</h1>
          <p className="text-muted-foreground">
            Visualize e gerencie suas análises de chamadas
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/calls/compare">Comparar</Link>
          </Button>
          <Button asChild>
            <Link href="/calls/new">
              <Plus className="h-4 w-4 mr-2" />
              Nova Análise
            </Link>
          </Button>
        </div>
      </div>

      {calls.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="h-5 w-5" />
              Nenhuma chamada analisada
            </CardTitle>
            <CardDescription>
              Faça upload de sua primeira chamada para começar a análise com IA
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/calls/new">
                <Plus className="h-4 w-4 mr-2" />
                Analisar Primeira Chamada
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {calls.map((call) => (
            <CallCard key={call.id} call={call} />
          ))}
        </div>
      )}
    </div>
  )
}
