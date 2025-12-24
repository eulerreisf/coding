'use client'

import { useState, useCallback } from 'react'
import { Upload, File, X, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { createClient } from '@/lib/supabase/client'
import { createCall, processCall } from '@/actions/calls'
import { ALLOWED_AUDIO_TYPES, MAX_FILE_SIZE } from '@/lib/constants'
import { formatBytes } from '@/lib/utils'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

interface UploadZoneProps {
  scriptId: string
}

export function UploadZone({ scriptId }: UploadZoneProps) {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) {
      validateAndSetFile(droppedFile)
    }
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      validateAndSetFile(selectedFile)
    }
  }

  function validateAndSetFile(file: File) {
    setError(null)

    // Validar tipo
    if (!ALLOWED_AUDIO_TYPES.includes(file.type)) {
      setError('Tipo de arquivo inválido. Use MP3, WAV ou M4A.')
      return
    }

    // Validar tamanho
    if (file.size > MAX_FILE_SIZE) {
      setError(
        `Arquivo muito grande. Tamanho máximo: ${formatBytes(MAX_FILE_SIZE)}`
      )
      return
    }

    setFile(file)
  }

  async function handleUpload() {
    if (!file || !scriptId) return

    setUploading(true)
    setError(null)
    setProgress(0)

    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error('Usuário não autenticado')
      }

      // Gerar nome único para o arquivo
      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}/${Date.now()}.${fileExt}`

      // Upload para Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('call-recordings')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false,
        })

      if (uploadError) {
        throw new Error(`Erro no upload: ${uploadError.message}`)
      }

      setProgress(50)

      // Obter duração do áudio (opcional)
      let duration: number | null = null
      try {
        const audio = new Audio(URL.createObjectURL(file))
        await new Promise((resolve) => {
          audio.addEventListener('loadedmetadata', resolve, { once: true })
        })
        duration = Math.floor(audio.duration)
      } catch (e) {
        console.warn('Não foi possível obter duração do áudio')
      }

      setProgress(70)

      // Criar registro da chamada
      const title = file.name.replace(/\.[^/.]+$/, '') // Remove extensão
      const result = await createCall(scriptId, fileName, title, duration)

      if (result.error) {
        throw new Error(result.error)
      }

      if (!result.call) {
        throw new Error('Erro ao criar registro')
      }

      setProgress(100)
      toast.success('Upload concluído! Iniciando processamento...')

      // Iniciar processamento em background
      processCall(result.call.id).then((processResult) => {
        if (processResult.error) {
          toast.error(`Erro no processamento: ${processResult.error}`)
        } else {
          toast.success('Análise concluída!')
        }
      })

      // Redirecionar para a página de detalhes
      router.push(`/calls/${result.call.id}`)
    } catch (err: any) {
      console.error('Upload error:', err)
      setError(err.message || 'Erro no upload')
      setUploading(false)
      setProgress(0)
      toast.error(err.message || 'Erro no upload')
    }
  }

  return (
    <div className="space-y-4">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className="border-2 border-dashed border-border rounded-lg p-12 text-center hover:border-primary/50 transition-colors cursor-pointer bg-card/50"
      >
        <input
          type="file"
          id="audio-upload"
          className="hidden"
          accept={ALLOWED_AUDIO_TYPES.join(',')}
          onChange={handleFileSelect}
          disabled={uploading}
        />

        {!file ? (
          <label htmlFor="audio-upload" className="cursor-pointer block">
            <Upload className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg font-medium mb-2">
              Arraste o arquivo de áudio aqui
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              ou clique para selecionar
            </p>
            <p className="text-xs text-muted-foreground">
              Formatos: MP3, WAV, M4A • Tamanho máximo:{' '}
              {formatBytes(MAX_FILE_SIZE)}
            </p>
          </label>
        ) : (
          <div className="flex items-center justify-center gap-4">
            <File className="h-10 w-10 text-primary" />
            <div className="text-left flex-1">
              <p className="font-medium">{file.name}</p>
              <p className="text-sm text-muted-foreground">
                {formatBytes(file.size)}
              </p>
            </div>
            {!uploading && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setFile(null)}
              >
                <X className="h-5 w-5" />
              </Button>
            )}
          </div>
        )}
      </div>

      {uploading && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <p className="text-sm text-muted-foreground">
              Processando... {Math.round(progress)}%
            </p>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      )}

      {error && (
        <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
          {error}
        </p>
      )}

      {file && !uploading && (
        <Button onClick={handleUpload} className="w-full" size="lg">
          <Upload className="mr-2 h-5 w-5" />
          Enviar e Analisar
        </Button>
      )}
    </div>
  )
}
