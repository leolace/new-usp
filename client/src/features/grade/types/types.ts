export type gradeNavigationContext = {
  codigoArea: string
  nomeArea: string
  contexto: string
  sistema: string
  nomeSistema: string
  objetoweb: string
}

export type gradeProgramaApi = {
  codpgm: string | number | null
  codcur: string | number | null
  codhab: string | number | null
  nomcur: string | null
  nomhab: string | null
  nomclg: string | null
  perhab: string | null
  dataingresso: string | null
  stapgm: string | null
}

export type gradePrograma = {
  id: string
  codpgm: string
  codcur: string | null
  codhab: string | null
  nomeCurso: string
  nomeHabilitacao: string | null
  nomeUnidade: string | null
  periodo: string | null
  dataIngresso: string | null
  situacaoPrograma: string | null
}

export type gradeInfoAlunoApi = {
  codclg: number | string | null
  codcur: number | string | null
  codhab: number | string | null
  codpgm: number | string | null
  dtaing: string | null
  dtaini: string | null
  dtafim: string | null
  nomclg: string | null
  nomcur: string | null
  nomhab: string | null
  nompes: string | null
  perhab: string | null
  stapgm: string | null
  tiping: string | null
  vinpgm: string | null
}

export type gradeInfoAluno = {
  codclg: string | null
  codcur: string | null
  codhab: string | null
  codpgm: string | null
  dataIngresso: string | null
  dataInicio: string | null
  dataFim: string | null
  nomeUnidade: string | null
  nomeCurso: string | null
  nomeHabilitacao: string | null
  nomePessoa: string | null
  periodo: string | null
  situacaoPrograma: string | null
  tipoIngresso: string | null
  vinculoPrograma: string | null
}

export type gradeHorarioApiRow = {
  horent: string | null
  horsai: string | null
  dataHoje: string | null
  dom: string | null
  seg: string | null
  ter: string | null
  qua: string | null
  qui: string | null
  sex: string | null
  sab: string | null
  nao: string | null
  totalIaula: string | null
  totalItrab: string | null
  totalMaula: string | null
  totalMtrab: string | null
  totalPaula: string | null
  totalPtrab: string | null
}

export type gradeCell = {
  raw: string
  codigoDisciplina: string | null
  turma: string | null
  tipoTurma: string | null
}

export type gradeWeekday = 'seg' | 'ter' | 'qua' | 'qui' | 'sex' | 'sab'

export type gradeTableRow = {
  id: string
  horarioInicio: string | null
  horarioFim: string | null
  horarioLabel: string
  seg: gradeCell[]
  ter: gradeCell[]
  qua: gradeCell[]
  qui: gradeCell[]
  sex: gradeCell[]
  sab: gradeCell[]
}

export type gradeTotais = {
  totalMatutinoAula: string | null
  totalMatutinoTrabalho: string | null
  totalVespertinoAula: string | null
  totalVespertinoTrabalho: string | null
  totalNoturnoAula: string | null
  totalNoturnoTrabalho: string | null
}

export type gradeBootstrap = {
  context: gradeNavigationContext
  nomePessoa: string
  programas: gradePrograma[]
}

export type gradeProgramaData = {
  infoAluno: gradeInfoAluno | null
  tabela: gradeTableRow[]
  atualizadoEm: string | null
  totais: gradeTotais
}
