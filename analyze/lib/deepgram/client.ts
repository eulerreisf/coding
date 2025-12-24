import { createClient } from '@deepgram/sdk'

export function getDeepgramClient() {
  const apiKey = process.env.DEEPGRAM_API_KEY
  if (!apiKey) {
    throw new Error('DEEPGRAM_API_KEY não configurada')
  }
  return createClient(apiKey)
}

export async function transcribeAudio(audioUrl: string): Promise<string> {
  const deepgram = getDeepgramClient()

  try {
    const { result, error } = await deepgram.listen.prerecorded.transcribeUrl(
      {
        url: audioUrl,
      },
      {
        model: 'nova-2',
        language: 'pt-BR',
        smart_format: true,
        punctuate: true,
        paragraphs: true,
        utterances: false,
        diarize: false,
      }
    )

    if (error) {
      console.error('Deepgram error:', error)
      throw new Error(`Erro na transcrição: ${error.message || 'Erro desconhecido'}`)
    }

    if (!result?.results?.channels?.[0]?.alternatives?.[0]?.transcript) {
      throw new Error('Nenhuma transcrição retornada pelo Deepgram')
    }

    const transcript = result.results.channels[0].alternatives[0].transcript
    return transcript
  } catch (error: any) {
    console.error('Erro ao transcrever áudio:', error)
    throw new Error(error.message || 'Erro ao transcrever áudio')
  }
}
