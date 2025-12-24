'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import type { Criterion, Script } from '@/types'

const criterionSchema = z.object({
  id: z.string(),
  text: z.string().min(1, 'O critério não pode estar vazio'),
  weight: z.number().min(1).max(10),
})

const scriptSchema = z.object({
  title: z.string().min(1, 'O título é obrigatório'),
  description: z.string().optional(),
  criteria: z.array(criterionSchema).min(1, 'Adicione pelo menos um critério'),
})

export async function createScript(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Não autorizado' }
  }

  const data = {
    title: formData.get('title') as string,
    description: formData.get('description') as string,
    criteria: JSON.parse(formData.get('criteria') as string),
  }

  const validation = scriptSchema.safeParse(data)
  if (!validation.success) {
    return { error: validation.error.errors[0].message }
  }

  const { error } = await supabase.from('scripts').insert({
    user_id: user.id,
    title: data.title,
    description: data.description || null,
    criteria: data.criteria,
  })

  if (error) {
    console.error('Error creating script:', error)
    return { error: 'Erro ao criar script' }
  }

  revalidatePath('/scripts')
  redirect('/scripts')
}

export async function getScripts(): Promise<Script[]> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return []

  const { data, error } = await supabase
    .from('scripts')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching scripts:', error)
    return []
  }

  return (data || []) as Script[]
}

export async function getScript(id: string): Promise<Script | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data, error } = await supabase
    .from('scripts')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error) {
    console.error('Error fetching script:', error)
    return null
  }

  return data as Script
}

export async function updateScript(id: string, formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Não autorizado' }
  }

  const data = {
    title: formData.get('title') as string,
    description: formData.get('description') as string,
    criteria: JSON.parse(formData.get('criteria') as string),
  }

  const validation = scriptSchema.safeParse(data)
  if (!validation.success) {
    return { error: validation.error.errors[0].message }
  }

  const { error } = await supabase
    .from('scripts')
    .update({
      title: data.title,
      description: data.description || null,
      criteria: data.criteria,
    })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    console.error('Error updating script:', error)
    return { error: 'Erro ao atualizar script' }
  }

  revalidatePath('/scripts')
  revalidatePath(`/scripts/${id}`)
  redirect('/scripts')
}

export async function deleteScript(id: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Não autorizado' }
  }

  const { error } = await supabase
    .from('scripts')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    console.error('Error deleting script:', error)
    return { error: 'Erro ao deletar script' }
  }

  revalidatePath('/scripts')
  return { success: true }
}
