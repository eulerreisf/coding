import { getScript } from '@/actions/scripts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScriptForm } from '@/components/scripts/script-form'
import { notFound } from 'next/navigation'

export default async function EditScriptPage({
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
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Editar Script</h1>
        <p className="text-muted-foreground">
          Atualize os critérios de validação do script "{script.title}"
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informações do Script</CardTitle>
        </CardHeader>
        <CardContent>
          <ScriptForm script={script} />
        </CardContent>
      </Card>
    </div>
  )
}
