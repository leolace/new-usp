import axios, { AxiosError } from 'axios'
import { readSession } from '@/features/auth/services'
import { httpClientError } from '@/shared/services/http/types'

const baseURL = import.meta.env.DEV
  ? '/'
  : import.meta.env.VITE_API_BASE_URL ?? 'https://portalservicos.usp.br'

const extractErrorMessage = (status: number, payload: unknown) => {
  if (typeof payload === 'object' && payload !== null) {
    if ('mensagem' in payload && typeof payload.mensagem === 'string') {
      return payload.mensagem
    }

    if ('message' in payload && typeof payload.message === 'string') {
      return payload.message
    }

    if ('mensagemDesenvolvedor' in payload && typeof payload.mensagemDesenvolvedor === 'string') {
      return payload.mensagemDesenvolvedor
    }
  }

  return `HTTP error ${status}`
}

const normalizeError = (error: unknown) => {
  if (error instanceof AxiosError) {
    if (error.code === 'ECONNABORTED') {
      return new httpClientError('Request timeout', 'timeout', undefined, error)
    }

    if (!error.response) {
      return new httpClientError('Network error', 'network', undefined, error)
    }

    const status = error.response.status
    const message = extractErrorMessage(status, error.response.data)

    return new httpClientError(message, 'http', status, error.response.data)
  }

  return new httpClientError('Unknown error', 'unknown', undefined, error)
}

export const httpClient = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

httpClient.interceptors.request.use((config) => {
  const session = readSession()

  if (session?.jwt) {
    config.headers.Authorization = `Bearer ${session.jwt}`
  }

  if (session?.ssoSessionid && !config.headers['usp-key']) {
    config.headers['usp-key'] = session.ssoSessionid
  }

  return config
})

httpClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(normalizeError(error)),
)
