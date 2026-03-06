import type {
  gradeBootstrap,
  gradeCell,
  gradeHorarioApiRow,
  gradeInfoAluno,
  gradeInfoAlunoApi,
  gradeNavigationContext,
  gradePrograma,
  gradeProgramaApi,
  gradeProgramaData,
  gradeTableRow,
  gradeTotais,
  gradeWeekday,
} from '@/features/grade/types/types'
import { httpClient } from '@/shared/services/http'
import { httpClientError } from '@/shared/services/http/types'

const gradeNavigationPath = '/proxy/wsportal/navegacao/objeto/autenticado/area/graduacao/gradeHoraria'
const dwrBasePath = '/jupiterweb/dwr/call/plaincall'
const dwrPagePath =
  '/jupiterweb/gradeHoraria?codmdnu=4759&ref-portal=https://portalservicos.usp.br'

const weekdays: gradeWeekday[] = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab']

type dwrCallConfig = {
  endpoint: string
  scriptName: string
  methodName: string
  params: string[]
  batchId: number
  scriptSessionId: string
}

const normalizeString = (value: unknown) => {
  if (typeof value !== 'string') {
    return null
  }

  const normalized = value.trim()
  return normalized.length > 0 ? normalized : null
}

const toStringValue = (value: unknown) => {
  if (typeof value === 'number') {
    return String(value)
  }

  if (typeof value === 'string') {
    return value.trim()
  }

  return ''
}

const createScriptSessionId = () => {
  const randomPart = Math.random().toString(36).slice(2, 18)
  const timestampPart = Date.now().toString(36)
  return `${randomPart}/${timestampPart}`
}

const buildDwrBody = (payload: Omit<dwrCallConfig, 'endpoint'>) => {
  const lines = [
    'callCount=1',
    'nextReverseAjaxIndex=0',
    `c0-scriptName=${payload.scriptName}`,
    `c0-methodName=${payload.methodName}`,
    'c0-id=0',
    ...payload.params.map((param, index) => `c0-param${index}=string:${param}`),
    `batchId=${payload.batchId}`,
    'instanceId=0',
    `page=${encodeURIComponent(dwrPagePath)}`,
    `scriptSessionId=${payload.scriptSessionId}`,
    '',
  ]

  return lines.join('\n')
}

const parseDwrPayloadLiteral = <T>(payloadLiteral: string): T => {
  try {
    const parser = Function(`"use strict"; return (${payloadLiteral});`)
    return parser() as T
  } catch (error) {
    throw new httpClientError(
      'Falha ao converter payload DWR para objeto JavaScript.',
      'unknown',
      undefined,
      error,
    )
  }
}

export const parseDwrResponse = <T>(payload: string): T => {
  const callbackMatch = payload.match(/handleCallback\("[^"]+","[^"]+",([\s\S]*?)\);\s*\}\)\(\);/)

  if (!callbackMatch?.[1]) {
    throw new httpClientError('Resposta DWR fora do formato esperado.', 'unknown', undefined, {
      preview: payload.slice(0, 240),
    })
  }

  return parseDwrPayloadLiteral<T>(callbackMatch[1])
}

const callDwr = async <T>(payload: dwrCallConfig): Promise<T> => {
  const body = buildDwrBody(payload)

  const { data } = await httpClient.post<string>(`${dwrBasePath}/${payload.endpoint}`, body, {
    headers: {
      'Content-Type': 'text/plain;charset=UTF-8',
      Accept: '*/*',
    },
    responseType: 'text',
  })

  if (typeof data !== 'string') {
    throw new httpClientError('Resposta DWR invalida: esperado texto JavaScript.', 'unknown')
  }

  return parseDwrResponse<T>(data)
}

const parseGradeCellToken = (token: string): gradeCell => {
  const normalized = token.replace(/\s+/g, ' ').trim()
  const compact = token.replace(/\s+/g, '').replace(/^\$/, '')
  const match = compact.match(/^([A-Za-z]{3}\d{4})-([^-\s]+)-([A-Za-z])$/)

  if (!match) {
    return {
      raw: normalized,
      codigoDisciplina: null,
      turma: null,
      tipoTurma: null,
    }
  }

  return {
    raw: compact,
    codigoDisciplina: match[1].toUpperCase(),
    turma: match[2],
    tipoTurma: match[3].toUpperCase(),
  }
}

export const parseGradeCells = (value: unknown): gradeCell[] => {
  if (typeof value !== 'string') {
    return []
  }

  const trimmed = value.trim()
  if (!trimmed) {
    return []
  }

  const tokens = trimmed.includes('$')
    ? trimmed
        .split('$')
        .map((item) => item.trim())
        .filter(Boolean)
    : [trimmed]

  return tokens.map(parseGradeCellToken)
}

const mapPrograma = (item: gradeProgramaApi, index: number): gradePrograma => {
  const codpgm = toStringValue(item.codpgm)
  const codcur = normalizeString(toStringValue(item.codcur))
  const codhab = normalizeString(toStringValue(item.codhab))
  const nomeCurso = normalizeString(item.nomcur) ?? 'Curso nao identificado'
  const nomeHabilitacao = normalizeString(item.nomhab)

  return {
    id: `${codpgm || 'programa'}-${codcur ?? 'curso'}-${codhab ?? 'hab'}-${index}`,
    codpgm,
    codcur,
    codhab,
    nomeCurso,
    nomeHabilitacao,
    nomeUnidade: normalizeString(item.nomclg),
    periodo: normalizeString(item.perhab),
    dataIngresso: normalizeString(item.dataingresso),
    situacaoPrograma: normalizeString(item.stapgm),
  }
}

const mapInfoAluno = (payload: gradeInfoAlunoApi | null): gradeInfoAluno | null => {
  if (!payload) {
    return null
  }

  return {
    codclg: normalizeString(toStringValue(payload.codclg)),
    codcur: normalizeString(toStringValue(payload.codcur)),
    codhab: normalizeString(toStringValue(payload.codhab)),
    codpgm: normalizeString(toStringValue(payload.codpgm)),
    dataIngresso: normalizeString(payload.dtaing),
    dataInicio: normalizeString(payload.dtaini),
    dataFim: normalizeString(payload.dtafim),
    nomeUnidade: normalizeString(payload.nomclg),
    nomeCurso: normalizeString(payload.nomcur),
    nomeHabilitacao: normalizeString(payload.nomhab),
    nomePessoa: normalizeString(payload.nompes),
    periodo: normalizeString(payload.perhab),
    situacaoPrograma: normalizeString(payload.stapgm),
    tipoIngresso: normalizeString(payload.tiping),
    vinculoPrograma: normalizeString(payload.vinpgm),
  }
}

const mapGradeRow = (item: gradeHorarioApiRow, index: number): gradeTableRow => {
  const horarioInicio = normalizeString(item.horent)
  const horarioFim = normalizeString(item.horsai)
  const horarioLabel = [horarioInicio ?? '--:--', horarioFim ?? '--:--'].join(' - ')

  return {
    id: `linha-${index}-${horarioInicio ?? 'inicio'}-${horarioFim ?? 'fim'}`,
    horarioInicio,
    horarioFim,
    horarioLabel,
    seg: parseGradeCells(item.seg),
    ter: parseGradeCells(item.ter),
    qua: parseGradeCells(item.qua),
    qui: parseGradeCells(item.qui),
    sex: parseGradeCells(item.sex),
    sab: parseGradeCells(item.sab),
  }
}

const mapTotais = (item: gradeHorarioApiRow | null): gradeTotais => {
  if (!item) {
    return {
      totalMatutinoAula: null,
      totalMatutinoTrabalho: null,
      totalVespertinoAula: null,
      totalVespertinoTrabalho: null,
      totalNoturnoAula: null,
      totalNoturnoTrabalho: null,
    }
  }

  return {
    totalMatutinoAula: normalizeString(item.totalMaula),
    totalMatutinoTrabalho: normalizeString(item.totalMtrab),
    totalVespertinoAula: normalizeString(item.totalPaula),
    totalVespertinoTrabalho: normalizeString(item.totalPtrab),
    totalNoturnoAula: normalizeString(item.totalIaula),
    totalNoturnoTrabalho: normalizeString(item.totalItrab),
  }
}

const ensureUspNumber = (uspNumber: string) => {
  const normalized = uspNumber.trim()

  if (!normalized) {
    throw new httpClientError('Numero USP ausente para carregar a grade horaria.', 'config')
  }

  return normalized
}

const ensurePrograma = (codpgm: string) => {
  const normalized = codpgm.trim()

  if (!normalized) {
    throw new httpClientError('Programa do aluno nao selecionado.', 'config')
  }

  return normalized
}

export const obterGradeNavigationContext = async (): Promise<gradeNavigationContext> => {
  const { data } = await httpClient.get<gradeNavigationContext>(gradeNavigationPath)
  return data
}

export const obterGradeBootstrap = async (uspNumber: string): Promise<gradeBootstrap> => {
  const normalizedUspNumber = ensureUspNumber(uspNumber)
  const scriptSessionId = createScriptSessionId()

  const [context, nomePessoaRaw, programasRaw] = await Promise.all([
    obterGradeNavigationContext(),
    callDwr<string>({
      endpoint: 'PessoaControleDWR.obterNomePessoa.dwr',
      scriptName: 'PessoaControleDWR',
      methodName: 'obterNomePessoa',
      params: [normalizedUspNumber],
      batchId: 0,
      scriptSessionId,
    }),
    callDwr<gradeProgramaApi[]>({
      endpoint: 'ResumoEscolarPdfControleDWR.obterProgramaEmissaoHE.dwr',
      scriptName: 'ResumoEscolarPdfControleDWR',
      methodName: 'obterProgramaEmissaoHE',
      params: [normalizedUspNumber],
      batchId: 1,
      scriptSessionId,
    }),
  ])

  const programasMap = new Map<string, gradePrograma>()

  programasRaw.forEach((item, index) => {
    const programa = mapPrograma(item, index)

    if (programa.codpgm && !programasMap.has(programa.id)) {
      programasMap.set(programa.id, programa)
    }
  })

  return {
    context,
    nomePessoa: typeof nomePessoaRaw === 'string' ? nomePessoaRaw.trim() : '',
    programas: [...programasMap.values()],
  }
}

export const obterGradePorPrograma = async (
  uspNumber: string,
  codpgm: string,
): Promise<gradeProgramaData> => {
  const normalizedUspNumber = ensureUspNumber(uspNumber)
  const normalizedPrograma = ensurePrograma(codpgm)
  const scriptSessionId = createScriptSessionId()

  const [infoAlunoRaw, gradeRaw] = await Promise.all([
    callDwr<gradeInfoAlunoApi[]>({
      endpoint: 'GradeHorariaControleDWR.obterInfoAluno.dwr',
      scriptName: 'GradeHorariaControleDWR',
      methodName: 'obterInfoAluno',
      params: [normalizedUspNumber, normalizedPrograma],
      batchId: 2,
      scriptSessionId,
    }),
    callDwr<gradeHorarioApiRow[]>({
      endpoint: 'GradeHorariaControleDWR.obterGradeHoraria.dwr',
      scriptName: 'GradeHorariaControleDWR',
      methodName: 'obterGradeHoraria',
      params: [normalizedUspNumber, normalizedPrograma],
      batchId: 3,
      scriptSessionId,
    }),
  ])

  const firstRow = gradeRaw[0] ?? null

  return {
    infoAluno: mapInfoAluno(infoAlunoRaw[0] ?? null),
    atualizadoEm: normalizeString(firstRow?.dataHoje),
    tabela: gradeRaw.map(mapGradeRow),
    totais: mapTotais(firstRow),
  }
}

export const buildProgramaLabel = (programa: gradePrograma) => {
  const parts = [programa.nomeCurso]

  if (programa.nomeHabilitacao && programa.nomeHabilitacao !== programa.nomeCurso) {
    parts.push(programa.nomeHabilitacao)
  }

  if (programa.periodo) {
    parts.push(programa.periodo)
  }

  return parts.join(' - ')
}

export const hasGradeAulas = (row: gradeTableRow) => {
  return weekdays.some((day) => row[day].length > 0)
}
