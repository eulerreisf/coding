import { getScripts } from '@/actions/scripts'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Plus, FileText } from 'lucide-react'
import Link from 'next/link'
import { ScriptCard } from '@/components/scripts/script-card'

export default async function ScriptsPage() {
  const scripts = await getScripts()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Scripts de Vendas</h1>
          <p className="text-muted-foreground">
            Gerencie seus scripts de validação de chamadas
          </p>
        </div>
        <Button asChild>
          <Link href="/scripts/new">
            <Plus className="h-4 w-4 mr-2" />
            Novo Script
          </Link>
        </Button>
      </div>

      {scripts.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Nenhum script criado
            </CardTitle>
            <CardDescription>
              Crie seu primeiro script de vendas para começar a analisar
              chamadas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/scripts/new">
                <Plus className="h-4 w-4 mr-2" />
                Criar Primeiro Script
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {scripts.map((script) => (
            <ScriptCard key={script.id} script={script} />
          ))}
        </div>
      )}
    </div>
  )
}
