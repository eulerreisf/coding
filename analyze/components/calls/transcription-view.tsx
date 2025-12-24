import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FileText } from 'lucide-react'

interface TranscriptionViewProps {
  transcription: string
}

export function TranscriptionView({ transcription }: TranscriptionViewProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Transcrição
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="prose prose-invert max-w-none">
          <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
            {transcription}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
