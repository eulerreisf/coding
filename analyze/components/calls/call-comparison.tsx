import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import type { Call } from '@/types'
import { CheckCircle2, XCircle } from 'lucide-react'

interface CallComparisonProps {
  calls: Call[]
}

export function CallComparison({ calls }: CallComparisonProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Comparação de Pontuações</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            {calls.map((call) => (
              <div key={call.id} className="text-center space-y-3">
                <p className="font-medium truncate">{call.title}</p>
                <p className="text-5xl font-bold text-primary">
                  {call.score || 0}
                </p>
                <Progress value={call.score || 0} className="h-2" />
                <p className="text-xs text-muted-foreground">
                  Script: {call.scripts?.title}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Comparação de Critérios</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3 font-medium">Critério</th>
                  {calls.map((call) => (
                    <th key={call.id} className="text-center p-3 font-medium">
                      <span className="block truncate max-w-[150px]">
                        {call.title}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {calls[0]?.analysis_json?.criteriaResults?.map((_, idx) => {
                  const criterionText =
                    calls[0].analysis_json?.criteriaResults?.[idx]?.criterion

                  return (
                    <tr key={idx} className="border-b last:border-0">
                      <td className="p-3 font-medium max-w-[200px]">
                        {criterionText}
                      </td>
                      {calls.map((call) => {
                        const result =
                          call.analysis_json?.criteriaResults?.[idx]
                        return (
                          <td key={call.id} className="text-center p-3">
                            <div className="flex items-center justify-center gap-2">
                              {result?.met ? (
                                <CheckCircle2 className="h-5 w-5 text-green-500" />
                              ) : (
                                <XCircle className="h-5 w-5 text-red-500" />
                              )}
                              <Badge
                                variant={
                                  result?.met ? 'default' : 'destructive'
                                }
                                className="text-xs"
                              >
                                {result?.met ? 'Atendido' : 'Não Atendido'}
                              </Badge>
                            </div>
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {calls.map((call) => (
          <Card key={call.id}>
            <CardHeader>
              <CardTitle className="truncate">{call.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium mb-2 text-green-500">
                  Pontos Fortes
                </p>
                <ul className="space-y-1">
                  {call.analysis_json?.summary.strengths.map((strength, i) => (
                    <li key={i} className="text-sm flex items-start gap-2">
                      <span className="text-green-500 mt-1">•</span>
                      <span>{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-sm font-medium mb-2 text-yellow-500">
                  Pontos de Melhoria
                </p>
                <ul className="space-y-1">
                  {call.analysis_json?.summary.improvements.map(
                    (improvement, i) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <span className="text-yellow-500 mt-1">•</span>
                        <span>{improvement}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
