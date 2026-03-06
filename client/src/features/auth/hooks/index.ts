import { useMutation, useQuery } from '@tanstack/react-query'
import { create } from 'zustand'
import type { sessionStore } from '@/features/auth/hooks/types'
import {
  autenticar,
  buildSessionData,
  clearSession,
  obterFeedNoticias,
  obterFotoUsuario,
  readSession,
  writeSession,
} from '@/features/auth/services'
import type { loginRequest } from '@/features/auth/types/types'

const getStateFromStorage = () => {
  const stored = readSession()
  return {
    token: stored?.jwt ?? null,
    usuario: stored?.usuario ?? null,
    nome: stored?.nome ?? null,
    ssoSessionid: stored?.ssoSessionid ?? null,
    autenticado: Boolean(stored?.jwt),
  }
}

export const useSessionStore = create<sessionStore>((set) => ({
  ...getStateFromStorage(),
  signIn: (payload) => {
    writeSession(payload)
    set({
      token: payload.jwt,
      usuario: payload.usuario,
      nome: payload.nome,
      ssoSessionid: payload.ssoSessionid,
      autenticado: true,
    })
  },
  signOut: () => {
    clearSession()
    set({
      token: null,
      usuario: null,
      nome: null,
      ssoSessionid: null,
      autenticado: false,
    })
  },
  rehydrate: () => {
    set(getStateFromStorage())
  },
}))

export const useAutenticarMutation = () => {
  const signIn = useSessionStore((state) => state.signIn)

  return useMutation({
    mutationFn: (payload: loginRequest) => autenticar(payload),
    onSuccess: (payload) => {
      signIn(buildSessionData(payload))
    },
  })
}

export const useFotoUsuarioQuery = (uspKey: string | null) => {
  return useQuery({
    queryKey: ['auth', 'foto-usuario', uspKey],
    queryFn: () => obterFotoUsuario(uspKey ?? ''),
    enabled: Boolean(uspKey),
    staleTime: 1000 * 60 * 5,
  })
}

export const useFeedNoticiasQuery = (uspKey: string | null) => {
  return useQuery({
    queryKey: ['auth', 'feed-noticias', uspKey],
    queryFn: () => obterFeedNoticias(uspKey ?? ''),
    enabled: Boolean(uspKey),
    staleTime: 1000 * 60 * 2,
  })
}
