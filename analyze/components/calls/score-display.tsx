import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { SCORE_THRESHOLDS } from '@/lib/constants'

interface ScoreDisplayProps {
  score: number
}

export function ScoreDisplay({ score }: ScoreDisplayProps) {
  const getScoreColor = (score: number) => {
    if (score >= SCORE_THRESHOLDS.EXCELLENT) return 'text-green-500'
    if (score >= SCORE_THRESHOLDS.GOOD) return 'text-blue-500'
    if (score >= SCORE_THRESHOLDS.FAIR) return 'text-yellow-500'
    return 'text-red-500'
  }

  const getScoreLabel = (score: number) => {
    if (score >= SCORE_THRESHOLDS.EXCELLENT) return 'Excelente'
    if (score >= SCORE_THRESHOLDS.GOOD) return 'Bom'
    if (score >= SCORE_THRESHOLDS.FAIR) return 'Regular'
    return 'Precisa Melhorar'
  }

  const getProgressColor = (score: number) => {
    if (score >= SCORE_THRESHOLDS.EXCELLENT)
      return '[&>div]:bg-green-500'
    if (score >= SCORE_THRESHOLDS.GOOD)
      return '[&>div]:bg-blue-500'
    if (score >= SCORE_THRESHOLDS.FAIR)
      return '[&>div]:bg-yellow-500'
    return '[&>div]:bg-red-500'
  }

  return (
    <Card className="bg-gradient-to-br from-card to-card/50">
      <CardContent className="pt-6">
        <div className="text-center space-y-4">
          <div>
            <p className="text-sm text-muted-foreground mb-2">
              Pontuação Geral
            </p>
            <p className={`text-7xl font-bold ${getScoreColor(score)}`}>
              {score}
            </p>
            <p className="text-lg font-medium mt-2 text-muted-foreground">
              {getScoreLabel(score)}
            </p>
          </div>
          <Progress
            value={score}
            className={`h-3 ${getProgressColor(score)}`}
          />
        </div>
      </CardContent>
    </Card>
  )
}
