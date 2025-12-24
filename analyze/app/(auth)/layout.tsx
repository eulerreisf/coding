export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-primary mb-2">
            SalesCall Analyzer
          </h1>
          <p className="text-muted-foreground">
            Análise inteligente de chamadas de vendas
          </p>
        </div>
        {children}
      </div>
    </div>
  )
}
