export type loginRequest = {
  usuario: string
  senha: string
}

export type loginResponse = {
  tipo?: string
  retorno: string
  jwt: string
  usuario: string
  nome: string
  sso_sessionid: string
}

export type sessionData = {
  jwt: string
  usuario: string
  nome: string
  ssoSessionid: string
}

export type feedNoticiaApi = {
  guid: string
  titulo: string
  postURL: string
  autor: string
  dataPublicacao: string
  descricao: string
}

export type feedNoticia = {
  id: string
  titulo: string
  postUrl: string
  autor: string
  dataPublicacao: string
  resumo: string
  imagemUrl: string | null
}
