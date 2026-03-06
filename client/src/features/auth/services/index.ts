import type {
  feedNoticia,
  feedNoticiaApi,
  loginRequest,
  loginResponse,
  sessionData,
} from '@/features/auth/types/types'
import { httpClient } from '@/shared/services/http'
import { httpClientError } from '@/shared/services/http/types'

export const sessionStorageKey = 'new-usp-session'

const stripHtml = (value: string) => {
  return value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

const extractImageUrl = (value: string) => {
  const doubleQuoteMatch = value.match(/<img[^>]+src="([^"]+)"/i)
  if (doubleQuoteMatch?.[1]) {
    return doubleQuoteMatch[1].replaceAll('&amp;', '&')
  }

  const singleQuoteMatch = value.match(/<img[^>]+src='([^']+)'/i)
  if (singleQuoteMatch?.[1]) {
    return singleQuoteMatch[1].replaceAll('&amp;', '&')
  }

  return null
}

const blobToDataUrl = async (payload: Blob) => {
  return await new Promise<string>((resolve, reject) => {
    const fileReader = new FileReader()

    fileReader.onload = () => {
      if (typeof fileReader.result === 'string') {
        resolve(fileReader.result)
        return
      }

      reject(new Error('Falha ao converter blob em data URL'))
    }

    fileReader.onerror = () => reject(new Error('Falha ao ler blob da foto'))
    fileReader.readAsDataURL(payload)
  })
}

const buildFeedNoticia = (payload: feedNoticiaApi): feedNoticia => {
  const cleanResumo = stripHtml(payload.descricao)
  const resumo = cleanResumo.length > 420 ? `${cleanResumo.slice(0, 417)}...` : cleanResumo

  return {
    id: payload.guid,
    titulo: payload.titulo,
    postUrl: payload.postURL,
    autor: payload.autor,
    dataPublicacao: payload.dataPublicacao,
    resumo,
    imagemUrl: extractImageUrl(payload.descricao),
  }
}

export const autenticar = async (payload: loginRequest): Promise<loginResponse> => {
  const recaptchaToken = import.meta.env.VITE_RECAPTCHA_TOKEN
  const recaptchaProvider = import.meta.env.VITE_RECAPTCHA_PROVIDER ?? 'turnstile'

  if (!recaptchaToken) {
    throw new httpClientError(
      'Token de verificacao ausente. Configure VITE_RECAPTCHA_TOKEN no ambiente.',
      'config',
    )
  }

  const { data } = await httpClient.post<loginResponse>(
    '/proxy/wsusuario/api/usuario/autenticar',
    payload,
    {
      headers: {
        'g-recaptcha-provider': recaptchaProvider,
        'g-recaptcha-token': recaptchaToken,
      },
    },
  )

  return data
}

export const buildSessionData = (payload: loginResponse): sessionData => {
  return {
    jwt: payload.jwt,
    usuario: payload.usuario,
    nome: payload.nome,
    ssoSessionid: payload.sso_sessionid,
  }
}

export const obterFotoUsuario = async (uspKey: string): Promise<string> => {
  if (!uspKey) {
    throw new httpClientError('Sessao sem usp-key para buscar foto do usuario.', 'config')
  }

  const { data } = await httpClient.get<Blob>('/proxy/wsusuario/api/usuario/obterfoto', {
    headers: {
      'usp-key': uspKey,
    },
    responseType: 'blob',
  })

  return await blobToDataUrl(data)
}

export const obterFeedNoticias = async (uspKey: string): Promise<feedNoticia[]> => {
  if (!uspKey) {
    throw new httpClientError('Sessao sem usp-key para buscar feed de noticias.', 'config')
  }

  const { data } = await httpClient.get<feedNoticiaApi[]>('/proxy/wsportal/notificacoes/feed-noticias', {
    headers: {
      'usp-key': uspKey,
    },
  })

  return data.map(buildFeedNoticia)
}

export const readSession = (): sessionData | null => {
  if (typeof window === 'undefined') {
    return null
  }

  const rawValue = window.localStorage.getItem(sessionStorageKey)
  if (!rawValue) {
    return null
  }

  try {
    return JSON.parse(rawValue) as sessionData
  } catch {
    return null
  }
}

export const writeSession = (payload: sessionData) => {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(sessionStorageKey, JSON.stringify(payload))
}

export const clearSession = () => {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.removeItem(sessionStorageKey)
}
