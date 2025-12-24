import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScriptForm } from '@/components/scripts/script-form'

export default function NewScriptPage() {
  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Criar Novo Script</h1>
        <p className="text-muted-foreground">
          Defina os critérios de validação para suas chamadas de vendas
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informações do Script</CardTitle>
        </CardHeader>
        <CardContent>
          <ScriptForm />
        </CardContent>
      </Card>
    </div>
  )
}
