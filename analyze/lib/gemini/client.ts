import { GoogleGenerativeAI } from '@google/generative-ai'
import type { Criterion, AnalysisResult } from '@/types'

export function getGeminiClient() {
  const apiKey = process.env.GOOGLE_AI_API_KEY
  if (!apiKey) {
    throw new Error('GOOGLE_AI_API_KEY não configurada')
  }
  return new GoogleGenerativeAI(apiKey)
}

export async function analyzeTranscription(
  transcription: string,
  criteria: Criterion[]
): Promise<AnalysisResult> {
  const genAI = getGeminiClient()
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

  const prompt = `
Você é um analista especializado em vendas. Analise a seguinte transcrição de uma chamada de vendas e avalie com base nos critérios fornecidos.

TRANSCRIÇÃO DA CHAMADA:
"""
${transcription}
"""

CRITÉRIOS DE AVALIAÇÃO:
${criteria.map((c, i) => `${i + 1}. ${c.text} (Peso: ${c.weight})`).join('\n')}

INSTRUÇÕES:
1. Para cada critério, determine se foi ATENDIDO (true) ou NÃO ATENDIDO (false)
2. Forneça uma explicação breve (1-2 frases) justificando sua avaliação
3. Identifique pontos fortes da chamada (mínimo 2, máximo 5)
4. Identifique pontos de melhoria (mínimo 2, máximo 5)
5. Calcule uma pontuação de 0 a 100 baseada nos critérios atendidos e seus pesos
6. Forneça um feedback geral sobre a chamada

IMPORTANTE: Retorne APENAS um objeto JSON válido, sem markdown ou texto adicional.

Formato de resposta:
{
  "criteriaResults": [
    {
      "criterion": "texto do critério",
      "met": true ou false,
      "explanation": "explicação",
      "weight": peso numérico
    }
  ],
  "score": número de 0 a 100,
  "summary": {
    "strengths": ["ponto forte 1", "ponto forte 2"],
    "improvements": ["melhoria 1", "melhoria 2"]
  },
  "overallFeedback": "feedback geral sobre a chamada"
}
`

  try {
    const result = await model.generateContent(prompt)
    const response = result.response.text()

    // Tentar extrair JSON de blocos de código markdown
    const jsonMatch =
      response.match(/```json\n([\s\S]*?)\n```/) ||
      response.match(/```\n([\s\S]*?)\n```/)

    const jsonStr = jsonMatch ? jsonMatch[1] : response

    // Parse do JSON
    const analysis = JSON.parse(jsonStr.trim()) as AnalysisResult

    // Validar estrutura básica
    if (!analysis.criteriaResults || !Array.isArray(analysis.criteriaResults)) {
      throw new Error('Estrutura de análise inválida')
    }

    if (typeof analysis.score !== 'number') {
      throw new Error('Score inválido')
    }

    return analysis
  } catch (error: any) {
    console.error('Erro ao analisar com Gemini:', error)
    throw new Error(
      error.message || 'Erro ao processar análise com Gemini'
    )
  }
}
