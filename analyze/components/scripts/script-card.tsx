'use client'

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Edit, Trash2, FileText } from 'lucide-react'
import Link from 'next/link'
import type { Script } from '@/types'
import { deleteScript } from '@/actions/scripts'
import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toast } from 'sonner'

interface ScriptCardProps {
  script: Script
}

export function ScriptCard({ script }: ScriptCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleDelete() {
    setIsDeleting(true)
    const result = await deleteScript(script.id)
    setIsDeleting(false)

    if (result?.error) {
      toast.error(result.error)
    } else {
      toast.success('Script deletado com sucesso')
      setShowDeleteDialog(false)
    }
  }

  return (
    <>
      <Card className="hover:border-primary/50 transition-colors">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-1 flex-1">
              <CardTitle className="line-clamp-1">{script.title}</CardTitle>
              {script.description && (
                <CardDescription className="line-clamp-2">
                  {script.description}
                </CardDescription>
              )}
            </div>
            <Badge variant="outline" className="ml-2">
              <FileText className="h-3 w-3 mr-1" />
              {script.criteria.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Critérios:</p>
            <ul className="space-y-1">
              {script.criteria.slice(0, 3).map((criterion) => (
                <li key={criterion.id} className="text-sm flex items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary mr-2" />
                  {criterion.text}
                </li>
              ))}
              {script.criteria.length > 3 && (
                <li className="text-sm text-muted-foreground">
                  +{script.criteria.length - 3} mais...
                </li>
              )}
            </ul>
          </div>
        </CardContent>
        <CardFooter className="gap-2">
          <Button asChild variant="outline" size="sm" className="flex-1">
            <Link href={`/scripts/${script.id}`}>Ver Detalhes</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href={`/scripts/${script.id}/edit`}>
              <Edit className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowDeleteDialog(true)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Exclusão</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja deletar o script "{script.title}"? Esta
              ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={isDeleting}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deletando...' : 'Deletar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
