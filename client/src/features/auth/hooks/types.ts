import type { sessionData } from '@/features/auth/types/types'

export type sessionStore = {
  token: string | null
  usuario: string | null
  nome: string | null
  ssoSessionid: string | null
  autenticado: boolean
  signIn: (payload: sessionData) => void
  signOut: () => void
  rehydrate: () => void
}
