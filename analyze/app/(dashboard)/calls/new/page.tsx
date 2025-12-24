'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { UploadZone } from '@/components/calls/upload-zone'
import { getScripts } from '@/actions/scripts'
import type { Script } from '@/types'
import { Skeleton } from '@/components/ui/skeleton'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'

export default function NewCallPage() {
  const [scripts, setScripts] = useState<Script[]>([])
  const [selectedScript, setSelectedScript] = useState<string>('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getScripts().then((data) => {
      setScripts(data)
      if (data.length > 0) {
        setSelectedScript(data[0].id)
      }
      setLoading(false)
    })
  }, [])

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Nova Análise de Chamada</h1>
        <p className="text-muted-foreground">
          Faça upload de um áudio para análise com IA
        </p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Selecionar Script</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-10 w-full" />
            ) : scripts.length === 0 ? (
              <div className="text-center py-8 space-y-4">
                <p className="text-muted-foreground">
                  Você ainda não criou nenhum script de validação.
                </p>
                <Button asChild>
                  <Link href="/scripts/new">
                    <Plus className="mr-2 h-4 w-4" />
                    Criar Primeiro Script
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="script">Script de Validação</Label>
                <Select
                  value={selectedScript}
                  onValueChange={setSelectedScript}
                >
                  <SelectTrigger id="script">
                    <SelectValue placeholder="Selecione um script" />
                  </SelectTrigger>
                  <SelectContent>
                    {scripts.map((script) => (
                      <SelectItem key={script.id} value={script.id}>
                        {script.title} ({script.criteria.length} critérios)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                  O áudio será analisado com base nos critérios deste script
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {selectedScript && (
          <Card>
            <CardHeader>
              <CardTitle>Upload de Áudio</CardTitle>
            </CardHeader>
            <CardContent>
              <UploadZone scriptId={selectedScript} />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
