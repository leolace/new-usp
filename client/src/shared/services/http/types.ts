export type httpErrorCode = 'http' | 'network' | 'timeout' | 'config' | 'unknown'

export class httpClientError extends Error {
  public readonly code: httpErrorCode
  public readonly status?: number
  public readonly details?: unknown

  constructor(message: string, code: httpErrorCode, status?: number, details?: unknown) {
    super(message)
    this.name = 'httpClientError'
    this.code = code
    this.status = status
    this.details = details
  }
}
