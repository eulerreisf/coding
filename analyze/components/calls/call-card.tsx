'use client'

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Eye, Trash2, Loader2 } from 'lucide-react'
import Link from 'next/link'
import type { Call } from '@/types'
import { STATUS_COLORS, STATUS_LABELS } from '@/lib/constants'
import { formatDateTime, formatDuration } from '@/lib/utils'
import { deleteCall } from '@/actions/calls'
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

interface CallCardProps {
  call: Call
}

export function CallCard({ call }: CallCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleDelete() {
    setIsDeleting(true)
    const result = await deleteCall(call.id)
    setIsDeleting(false)

    if (result?.error) {
      toast.error(result.error)
    } else {
      toast.success('Chamada deletada')
      setShowDeleteDialog(false)
    }
  }

  const statusColor = STATUS_COLORS[call.status]
  const statusLabel = STATUS_LABELS[call.status]

  return (
    <>
      <Card className="hover:border-primary/50 transition-colors">
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="line-clamp-1 text-lg">{call.title}</CardTitle>
            <Badge className={statusColor}>{statusLabel}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Script:</span>
            <span className="font-medium truncate ml-2">
              {call.scripts?.title || 'N/A'}
            </span>
          </div>

          {call.score !== null && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Pontuação:</span>
              <span className="font-bold text-primary text-lg">
                {call.score}/100
              </span>
            </div>
          )}

          {call.audio_duration && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Duração:</span>
              <span>{formatDuration(call.audio_duration)}</span>
            </div>
          )}

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Data:</span>
            <span>{formatDateTime(call.created_at)}</span>
          </div>
        </CardContent>
        <CardFooter className="gap-2">
          <Button asChild variant="outline" size="sm" className="flex-1">
            <Link href={`/calls/${call.id}`}>
              <Eye className="h-4 w-4 mr-2" />
              Ver Detalhes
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
              Tem certeza que deseja deletar "{call.title}"? O áudio e a análise
              serão permanentemente removidos.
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
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deletando...
                </>
              ) : (
                'Deletar'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
