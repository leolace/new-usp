import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useSessionStore, useAutenticarMutation } from '@/features/auth/hooks'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { Input } from '@/shared/components/ui/input'

const getErrorMessage = (error: unknown) => {
  if (error instanceof Error) {
    return error.message
  }

  return 'Nao foi possivel autenticar. Verifique usuario/senha e tente novamente.'
}

const LoginPage = () => {
  const navigate = useNavigate()
  const autenticado = useSessionStore((state) => state.autenticado)
  const mutation = useAutenticarMutation()

  const [usuario, setUsuario] = useState('')
  const [senha, setSenha] = useState('')

  if (autenticado) {
    return <Navigate to="/app" replace />
  }

  const errorMessage = mutation.isError ? getErrorMessage(mutation.error) : null

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    await mutation.mutateAsync({
      usuario,
      senha,
    })

    navigate('/app', { replace: true })
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-3 py-8 sm:px-4 sm:py-10">
      <Card className="w-full max-w-md shadow-sm">
        <CardHeader>
          <CardTitle>Entrar no New USP</CardTitle>
          <CardDescription>Use suas credenciais para acessar os servicos.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="usuario">
                Usuario
              </label>
              <Input
                id="usuario"
                name="usuario"
                placeholder="Digite seu numero USP"
                value={usuario}
                onChange={(event) => setUsuario(event.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="senha">
                Senha
              </label>
              <Input
                id="senha"
                name="senha"
                type="password"
                placeholder="Digite sua senha"
                value={senha}
                onChange={(event) => setSenha(event.target.value)}
                required
              />
            </div>

            {errorMessage ? <p className="text-sm text-red-600">{errorMessage}</p> : null}

            <Button className="w-full" disabled={mutation.isPending} type="submit">
              {mutation.isPending ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}

export default LoginPage
