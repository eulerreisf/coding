import { getUser } from '@/actions/auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Phone, Zap, BarChart3, CheckCircle2 } from 'lucide-react'

export default async function HomePage() {
  const user = await getUser()

  // Se já estiver logado, redirecionar para dashboard
  if (user) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/10">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
            <Zap className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">
              Análise de Vendas com IA
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
            SalesCall Analyzer
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Transforme suas chamadas de vendas em insights acionáveis com
            análise de IA em tempo real
          </p>

          <div className="flex gap-4 justify-center">
            <Button asChild size="lg" className="text-lg px-8">
              <Link href="/register">Começar Agora</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="text-lg px-8">
              <Link href="/login">Fazer Login</Link>
            </Button>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mt-20 max-w-5xl mx-auto">
          <Card className="bg-card/50 backdrop-blur border-primary/10">
            <CardContent className="pt-6 space-y-4">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Phone className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold">Transcrição Automática</h3>
              <p className="text-muted-foreground">
                Converta automaticamente áudios em texto com alta precisão usando
                Deepgram
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur border-primary/10">
            <CardContent className="pt-6 space-y-4">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold">Validação Inteligente</h3>
              <p className="text-muted-foreground">
                Analise chamadas com base em critérios personalizados usando
                Google Gemini AI
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur border-primary/10">
            <CardContent className="pt-6 space-y-4">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold">Métricas em Tempo Real</h3>
              <p className="text-muted-foreground">
                Acompanhe a performance da equipe com dashboards interativos e
                comparações
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tech Stack */}
        <div className="mt-20 text-center">
          <p className="text-sm text-muted-foreground mb-4">Powered by</p>
          <div className="flex flex-wrap gap-6 justify-center items-center">
            <span className="text-lg font-semibold text-muted-foreground">
              Next.js 16
            </span>
            <span className="text-muted-foreground">•</span>
            <span className="text-lg font-semibold text-muted-foreground">
              Supabase
            </span>
            <span className="text-muted-foreground">•</span>
            <span className="text-lg font-semibold text-muted-foreground">
              Deepgram
            </span>
            <span className="text-muted-foreground">•</span>
            <span className="text-lg font-semibold text-muted-foreground">
              Google Gemini
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
