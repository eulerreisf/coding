import { getScript } from '@/actions/scripts'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Edit, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { formatDate } from '@/lib/utils'

export default async function ScriptDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const script = await getScript(id)

  if (!script) {
    notFound()
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Button asChild variant="ghost" size="icon">
          <Link href="/scripts">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{script.title}</h1>
          <p className="text-sm text-muted-foreground">
            Criado em {formatDate(script.created_at)}
          </p>
        </div>
        <Button asChild>
          <Link href={`/scripts/${script.id}/edit`}>
            <Edit className="h-4 w-4 mr-2" />
            Editar
          </Link>
        </Button>
      </div>

      {script.description && (
        <Card>
          <CardHeader>
            <CardTitle>Descrição</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{script.description}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Critérios de Validação</CardTitle>
          <CardDescription>
            {script.criteria.length}{' '}
            {script.criteria.length === 1 ? 'critério' : 'critérios'}{' '}
            configurados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {script.criteria.map((criterion, index) => (
              <div
                key={criterion.id}
                className="flex items-start gap-3 p-4 rounded-lg border"
              >
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold shrink-0">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{criterion.text}</p>
                </div>
                <Badge variant="outline">Peso: {criterion.weight}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
