'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { CriteriaBuilder } from './criteria-builder'
import { useState, useTransition } from 'react'
import { createScript, updateScript } from '@/actions/scripts'
import { useRouter } from 'next/navigation'
import type { Script, Criterion } from '@/types'
import { Loader2 } from 'lucide-react'

interface ScriptFormProps {
  script?: Script
}

export function ScriptForm({ script }: ScriptFormProps) {
  const router = useRouter()
  const [title, setTitle] = useState(script?.title || '')
  const [description, setDescription] = useState(script?.description || '')
  const [criteria, setCriteria] = useState<Criterion[]>(
    script?.criteria || []
  )
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (criteria.length === 0) {
      setError('Adicione pelo menos um critério')
      return
    }

    const formData = new FormData()
    formData.append('title', title)
    formData.append('description', description)
    formData.append('criteria', JSON.stringify(criteria))

    startTransition(async () => {
      const result = script
        ? await updateScript(script.id, formData)
        : await createScript(formData)

      if (result?.error) {
        setError(result.error)
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title">Título</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Nome do script de vendas"
          required
          disabled={isPending}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descrição (opcional)</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descreva quando usar este script"
          rows={3}
          disabled={isPending}
        />
      </div>

      <CriteriaBuilder criteria={criteria} onChange={setCriteria} />

      {error && (
        <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {script ? 'Atualizando...' : 'Criando...'}
            </>
          ) : script ? (
            'Atualizar Script'
          ) : (
            'Criar Script'
          )}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isPending}
        >
          Cancelar
        </Button>
      </div>
    </form>
  )
}
