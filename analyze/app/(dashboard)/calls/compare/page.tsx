'use client'

import { useEffect, useState } from 'react'
import { getCalls } from '@/actions/calls'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { CallComparison } from '@/components/calls/call-comparison'
import type { Call } from '@/types'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function CompareCallsPage() {
  const [calls, setCalls] = useState<Call[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [comparing, setComparing] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getCalls().then((data) => {
      setCalls(data.filter((c) => c.status === 'completed'))
      setLoading(false)
    })
  }, [])

  function toggleCall(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  const selectedCalls = calls.filter((c) => selectedIds.includes(c.id))

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex items-center gap-4">
        {comparing && (
          <Button variant="ghost" size="icon" onClick={() => setComparing(false)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
        )}
        <div className="flex-1">
          <h1 className="text-3xl font-bold">Comparar Chamadas</h1>
          <p className="text-muted-foreground">
            Selecione 2 ou mais chamadas para comparar lado a lado
          </p>
        </div>
      </div>

      {!comparing ? (
        <Card>
          <CardHeader>
            <CardTitle>
              Selecionar Chamadas ({selectedIds.length} selecionadas)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <p className="text-center py-8 text-muted-foreground">
                Carregando...
              </p>
            ) : calls.length === 0 ? (
              <div className="text-center py-8 space-y-4">
                <p className="text-muted-foreground">
                  Nenhuma chamada concluída disponível para comparação
                </p>
                <Button asChild>
                  <Link href="/calls/new">Analisar Primeira Chamada</Link>
                </Button>
              </div>
            ) : (
              <>
                {calls.map((call) => (
                  <div
                    key={call.id}
                    className="flex items-center gap-3 p-4 border rounded-lg hover:border-primary/50 transition-colors cursor-pointer"
                    onClick={() => toggleCall(call.id)}
                  >
                    <Checkbox
                      checked={selectedIds.includes(call.id)}
                      onCheckedChange={() => toggleCall(call.id)}
                    />
                    <div className="flex-1">
                      <p className="font-medium">{call.title}</p>
                      <p className="text-sm text-muted-foreground">
                        Score: {call.score}/100 • Script:{' '}
                        {call.scripts?.title}
                      </p>
                    </div>
                  </div>
                ))}

                <Button
                  onClick={() => setComparing(true)}
                  disabled={selectedIds.length < 2}
                  className="w-full mt-4"
                  size="lg"
                >
                  Comparar {selectedIds.length}{' '}
                  {selectedIds.length === 1 ? 'Chamada' : 'Chamadas'}
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      ) : (
        <CallComparison calls={selectedCalls} />
      )}
    </div>
  )
}
