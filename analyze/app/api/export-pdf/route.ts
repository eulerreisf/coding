import { getCall } from '@/actions/calls'
import { NextResponse } from 'next/server'
import { jsPDF } from 'jspdf'
import { formatDateTime } from '@/lib/utils'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const callId = searchParams.get('callId')

  if (!callId) {
    return new NextResponse('Call ID obrigatório', { status: 400 })
  }

  try {
    const call = await getCall(callId)

    if (!call || call.status !== 'completed') {
      return new NextResponse('Chamada não encontrada ou não concluída', {
        status: 404,
      })
    }

    if (!call.analysis_json) {
      return new NextResponse('Análise não disponível', { status: 400 })
    }

    // Criar PDF
    const pdf = new jsPDF()
    let yPos = 20

    // Título
    pdf.setFontSize(24)
    pdf.text('Relatório de Análise de Chamada', 20, yPos)
    yPos += 15

    // Informações da chamada
    pdf.setFontSize(12)
    pdf.text(`Chamada: ${call.title}`, 20, yPos)
    yPos += 7
    pdf.text(`Data: ${formatDateTime(call.created_at)}`, 20, yPos)
    yPos += 7
    pdf.text(`Script: ${call.scripts?.title || 'N/A'}`, 20, yPos)
    yPos += 15

    // Pontuação
    pdf.setFontSize(16)
    pdf.text(`Pontuação: ${call.score}/100`, 20, yPos)
    yPos += 15

    // Feedback Geral
    pdf.setFontSize(14)
    pdf.text('Feedback Geral:', 20, yPos)
    yPos += 7
    pdf.setFontSize(10)
    const feedbackLines = pdf.splitTextToSize(
      call.analysis_json.overallFeedback,
      170
    )
    pdf.text(feedbackLines, 20, yPos)
    yPos += feedbackLines.length * 5 + 10

    // Pontos Fortes
    pdf.setFontSize(14)
    pdf.text('Pontos Fortes:', 20, yPos)
    yPos += 7
    pdf.setFontSize(10)
    call.analysis_json.summary.strengths.forEach((strength: string) => {
      const lines = pdf.splitTextToSize(`• ${strength}`, 170)
      pdf.text(lines, 20, yPos)
      yPos += lines.length * 5
    })
    yPos += 5

    // Pontos de Melhoria
    if (yPos > 250) {
      pdf.addPage()
      yPos = 20
    }
    pdf.setFontSize(14)
    pdf.text('Pontos de Melhoria:', 20, yPos)
    yPos += 7
    pdf.setFontSize(10)
    call.analysis_json.summary.improvements.forEach((improvement: string) => {
      const lines = pdf.splitTextToSize(`• ${improvement}`, 170)
      pdf.text(lines, 20, yPos)
      yPos += lines.length * 5
    })
    yPos += 10

    // Critérios
    if (yPos > 230) {
      pdf.addPage()
      yPos = 20
    }
    pdf.setFontSize(14)
    pdf.text('Avaliação de Critérios:', 20, yPos)
    yPos += 7

    pdf.setFontSize(10)
    call.analysis_json.criteriaResults.forEach((result: any, index: number) => {
      if (yPos > 260) {
        pdf.addPage()
        yPos = 20
      }

      pdf.text(`${index + 1}. ${result.criterion}`, 20, yPos)
      yPos += 5
      pdf.text(`   Status: ${result.met ? 'Atendido' : 'Não Atendido'}`, 20, yPos)
      yPos += 5
      const expLines = pdf.splitTextToSize(`   ${result.explanation}`, 170)
      pdf.text(expLines, 20, yPos)
      yPos += expLines.length * 5 + 3
    })

    // Rodapé
    const pageCount = pdf.getNumberOfPages()
    for (let i = 1; i <= pageCount; i++) {
      pdf.setPage(i)
      pdf.setFontSize(8)
      pdf.text(
        'Gerado por SalesCall Analyzer',
        105,
        290,
        { align: 'center' }
      )
    }

    const pdfBuffer = Buffer.from(pdf.output('arraybuffer'))

    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="analise-${callId}.pdf"`,
      },
    })
  } catch (error: any) {
    console.error('PDF export error:', error)
    return new NextResponse(`Erro ao gerar PDF: ${error.message}`, {
      status: 500,
    })
  }
}
