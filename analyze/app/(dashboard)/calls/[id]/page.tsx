import { getCall } from '@/actions/calls'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ArrowLeft, Download } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ScoreDisplay } from '@/components/calls/score-display'
import { TranscriptionView } from '@/components/calls/transcription-view'
import { AnalysisView } from '@/components/calls/analysis-view'
import { STATUS_COLORS, STATUS_LABELS } from '@/lib/constants'
import { formatDateTime, formatDuration } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'

export default async function CallDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const call = await getCall(id)

  if (!call) {
    notFound()
  }

  const statusColor = STATUS_COLORS[call.status]
  const statusLabel = STATUS_LABELS[call.status]

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex items-start gap-4">
        <Button asChild variant="ghost" size="icon">
          <Link href="/calls">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-start gap-3 mb-2">
            <h1 className="text-3xl font-bold flex-1">{call.title}</h1>
            <Badge className={statusColor}>{statusLabel}</Badge>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span>Script: {call.scripts?.title || 'N/A'}</span>
            <span>•</span>
            <span>{formatDateTime(call.created_at)}</span>
            {call.audio_duration && (
              <>
                <span>•</span>
                <span>Duração: {formatDuration(call.audio_duration)}</span>
              </>
            )}
          </div>
        </div>
        {call.status === 'completed' && (
          <Button variant="outline" size="sm" asChild>
            <Link href={`/api/export-pdf?callId=${call.id}`}>
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Link>
          </Button>
        )}
      </div>

      {call.score !== null && <ScoreDisplay score={call.score} />}

      {/* Audio Player */}
      <Card>
        <CardContent className="pt-6">
          <audio
            controls
            className="w-full"
            src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/call-recordings/${call.audio_path}`}
          >
            Seu navegador não suporta o elemento de áudio.
          </audio>
        </CardContent>
      </Card>

      {call.status === 'completed' &&
      call.transcription &&
      call.analysis_json ? (
        <Tabs defaultValue="analysis" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="analysis">Análise</TabsTrigger>
            <TabsTrigger value="transcription">Transcrição</TabsTrigger>
          </TabsList>

          <TabsContent value="analysis" className="mt-6">
            <AnalysisView analysis={call.analysis_json} />
          </TabsContent>

          <TabsContent value="transcription" className="mt-6">
            <TranscriptionView transcription={call.transcription} />
          </TabsContent>
        </Tabs>
      ) : (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            {call.status === 'error' ? (
              <div>
                <p className="font-medium text-destructive mb-2">
                  Erro no Processamento
                </p>
                <p className="text-sm">{call.error_message}</p>
              </div>
            ) : (
              <div>
                <p className="font-medium mb-2">
                  {statusLabel}...
                </p>
                <p className="text-sm">
                  A análise está em andamento. Atualize a página em instantes.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
