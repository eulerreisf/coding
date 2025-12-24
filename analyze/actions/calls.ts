'use server'

import { createClient } from '@/lib/supabase/server'
import { transcribeAudio } from '@/lib/deepgram/client'
import { analyzeTranscription } from '@/lib/gemini/client'
import { revalidatePath } from 'next/cache'
import type { Call } from '@/types'

export async function createCall(
  scriptId: string,
  audioPath: string,
  title: string,
  audioDuration: number | null
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Não autorizado' }
  }

  const { data, error } = await supabase
    .from('calls')
    .insert({
      user_id: user.id,
      script_id: scriptId,
      title,
      audio_path: audioPath,
      audio_duration: audioDuration,
      status: 'uploading',
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating call:', error)
    return { error: 'Erro ao criar registro de chamada' }
  }

  revalidatePath('/calls')
  return { call: data as Call }
}

export async function processCall(callId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Não autorizado' }
  }

  try {
    // Buscar dados da chamada e do script
    const { data: call, error: callError } = await supabase
      .from('calls')
      .select('*, scripts(*)')
      .eq('id', callId)
      .eq('user_id', user.id)
      .single()

    if (callError || !call) {
      throw new Error('Chamada não encontrada')
    }

    if (!call.scripts) {
      throw new Error('Script não encontrado')
    }

    // Atualizar status para transcribing
    await supabase
      .from('calls')
      .update({ status: 'transcribing' })
      .eq('id', callId)

    revalidatePath(`/calls/${callId}`)
    revalidatePath('/calls')

    // Gerar URL assinada do áudio (válida por 1 hora)
    const { data: signedUrlData, error: urlError } = await supabase.storage
      .from('call-recordings')
      .createSignedUrl(call.audio_path, 3600)

    if (urlError || !signedUrlData) {
      throw new Error('Erro ao gerar URL do áudio')
    }

    // Transcrever com Deepgram
    console.log('Transcrevendo áudio...')
    const transcription = await transcribeAudio(signedUrlData.signedUrl)

    // Atualizar com transcrição
    await supabase
      .from('calls')
      .update({
        transcription,
        status: 'analyzing',
      })
      .eq('id', callId)

    revalidatePath(`/calls/${callId}`)

    // Analisar com Gemini
    console.log('Analisando transcrição...')
    const analysis = await analyzeTranscription(
      transcription,
      call.scripts.criteria
    )

    // Atualizar com análise completa
    await supabase
      .from('calls')
      .update({
        analysis_json: analysis,
        score: analysis.score,
        status: 'completed',
      })
      .eq('id', callId)

    revalidatePath(`/calls/${callId}`)
    revalidatePath('/calls')
    revalidatePath('/dashboard')

    return { success: true }
  } catch (error: any) {
    console.error('Erro ao processar chamada:', error)

    // Atualizar status para erro
    await supabase
      .from('calls')
      .update({
        status: 'error',
        error_message: error.message || 'Erro desconhecido',
      })
      .eq('id', callId)

    revalidatePath(`/calls/${callId}`)

    return { error: error.message || 'Erro ao processar chamada' }
  }
}

export async function getCalls(): Promise<Call[]> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return []

  const { data, error } = await supabase
    .from('calls')
    .select('*, scripts(title)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching calls:', error)
    return []
  }

  return (data || []) as Call[]
}

export async function getCall(id: string): Promise<Call | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data, error } = await supabase
    .from('calls')
    .select('*, scripts(*)')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error) {
    console.error('Error fetching call:', error)
    return null
  }

  return data as Call
}

export async function deleteCall(id: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Não autorizado' }
  }

  // Buscar path do áudio antes de deletar
  const { data: call } = await supabase
    .from('calls')
    .select('audio_path')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (call?.audio_path) {
    // Deletar áudio do storage
    await supabase.storage.from('call-recordings').remove([call.audio_path])
  }

  // Deletar registro
  const { error } = await supabase
    .from('calls')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    console.error('Error deleting call:', error)
    return { error: 'Erro ao deletar chamada' }
  }

  revalidatePath('/calls')
  revalidatePath('/dashboard')
  return { success: true }
}
