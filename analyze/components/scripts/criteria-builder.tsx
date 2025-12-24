'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Trash2 } from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'
import type { Criterion } from '@/types'

interface CriteriaBuilderProps {
  criteria: Criterion[]
  onChange: (criteria: Criterion[]) => void
}

export function CriteriaBuilder({ criteria, onChange }: CriteriaBuilderProps) {
  function addCriterion() {
    onChange([...criteria, { id: uuidv4(), text: '', weight: 5 }])
  }

  function updateCriterion(id: string, field: keyof Criterion, value: any) {
    onChange(criteria.map((c) => (c.id === id ? { ...c, [field]: value } : c)))
  }

  function removeCriterion(id: string) {
    onChange(criteria.filter((c) => c.id !== id))
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label>Critérios de Validação</Label>
        <Button type="button" variant="outline" size="sm" onClick={addCriterion}>
          <Plus className="h-4 w-4 mr-1" />
          Adicionar Critério
        </Button>
      </div>

      <div className="space-y-3">
        {criteria.map((criterion, index) => (
          <div key={criterion.id} className="flex gap-2 items-end">
            <div className="flex-1">
              <Label htmlFor={`criterion-${criterion.id}`}>
                Critério {index + 1}
              </Label>
              <Input
                id={`criterion-${criterion.id}`}
                value={criterion.text}
                onChange={(e) =>
                  updateCriterion(criterion.id, 'text', e.target.value)
                }
                placeholder="Ex: Saudou o cliente pelo nome"
              />
            </div>
            <div className="w-24">
              <Label htmlFor={`weight-${criterion.id}`}>Peso</Label>
              <Input
                id={`weight-${criterion.id}`}
                type="number"
                min="1"
                max="10"
                value={criterion.weight}
                onChange={(e) =>
                  updateCriterion(
                    criterion.id,
                    'weight',
                    parseInt(e.target.value) || 1
                  )
                }
              />
            </div>
            <Button
              type="button"
              variant="destructive"
              size="icon"
              onClick={() => removeCriterion(criterion.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>

      {criteria.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-8 border-2 border-dashed rounded-lg">
          Nenhum critério adicionado. Clique em "Adicionar Critério" para
          começar.
        </p>
      )}
    </div>
  )
}
