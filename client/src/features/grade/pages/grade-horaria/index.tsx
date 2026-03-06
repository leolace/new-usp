import { useEffect, useMemo, useState } from 'react'
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'
import { ArrowLeft, CalendarClock, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSessionStore } from '@/features/auth/hooks'
import { useGradeBootstrapQuery, useGradeProgramaQuery } from '@/features/grade/hooks'
import { buildProgramaLabel } from '@/features/grade/services'
import type { gradeCell, gradeTableRow } from '@/features/grade/types/types'
import { cn } from '@/shared/services/cn'

const columnHelper = createColumnHelper<gradeTableRow>()

const columns = [
  columnHelper.accessor('horarioLabel', {
    id: 'horario',
    header: 'Horario',
    cell: (info) => (
      <div className="text-xs font-semibold uppercase tracking-wide text-[hsl(var(--text-secondary))]">
        {info.getValue()}
      </div>
    ),
  }),
  columnHelper.accessor('seg', {
    header: 'Seg',
    cell: (info) => <GradeCellList cells={info.getValue()} />,
  }),
  columnHelper.accessor('ter', {
    header: 'Ter',
    cell: (info) => <GradeCellList cells={info.getValue()} />,
  }),
  columnHelper.accessor('qua', {
    header: 'Qua',
    cell: (info) => <GradeCellList cells={info.getValue()} />,
  }),
  columnHelper.accessor('qui', {
    header: 'Qui',
    cell: (info) => <GradeCellList cells={info.getValue()} />,
  }),
  columnHelper.accessor('sex', {
    header: 'Sex',
    cell: (info) => <GradeCellList cells={info.getValue()} />,
  }),
  columnHelper.accessor('sab', {
    header: 'Sab',
    cell: (info) => <GradeCellList cells={info.getValue()} />,
  }),
]

const getErrorMessage = (error: unknown) => {
  if (error instanceof Error) {
    return error.message
  }

  return 'Nao foi possivel carregar os dados da grade horaria.'
}

const gradeTokenLabel = (cell: gradeCell) => {
  if (cell.codigoDisciplina) {
    if (cell.turma && cell.tipoTurma) {
      return `${cell.codigoDisciplina} · ${cell.turma} · ${cell.tipoTurma}`
    }

    return cell.codigoDisciplina
  }

  return cell.raw
}

const GradeCellList = ({ cells }: { cells: gradeCell[] }) => {
  if (!cells.length) {
    return <span className="text-xs text-[hsl(var(--text-secondary))]">-</span>
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {cells.map((cell, index) => (
        <span
          className="inline-flex rounded-[var(--radius-xs)] border border-[hsl(var(--brand-500))/0.4] bg-[hsl(var(--brand-500))/0.1] px-2 py-1 text-[11px] font-semibold text-[hsl(var(--brand-700))]"
          key={`${cell.raw}-${index}`}
          title={cell.raw}
        >
          {gradeTokenLabel(cell)}
        </span>
      ))}
    </div>
  )
}

const GradeHorariaPage = () => {
  const usuario = useSessionStore((state) => state.usuario)
  const nomeSessao = useSessionStore((state) => state.nome)

  const bootstrapQuery = useGradeBootstrapQuery(usuario)
  const [selectedProgramaId, setSelectedProgramaId] = useState<string>('')

  const programas = useMemo(() => bootstrapQuery.data?.programas ?? [], [bootstrapQuery.data?.programas])

  useEffect(() => {
    if (!programas.length) {
      setSelectedProgramaId('')
      return
    }

    const currentSelectionIsValid = programas.some((programa) => programa.id === selectedProgramaId)

    if (!currentSelectionIsValid) {
      setSelectedProgramaId(programas[0].id)
    }
  }, [programas, selectedProgramaId])

  const selectedPrograma = useMemo(() => {
    return programas.find((programa) => programa.id === selectedProgramaId) ?? null
  }, [programas, selectedProgramaId])

  const programaDataQuery = useGradeProgramaQuery(usuario, selectedPrograma?.codpgm ?? null)

  const tabelaData = programaDataQuery.data?.tabela ?? []

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: tabelaData,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  const nomePessoa = programaDataQuery.data?.infoAluno?.nomePessoa ?? bootstrapQuery.data?.nomePessoa ?? nomeSessao
  const nomeCurso =
    programaDataQuery.data?.infoAluno?.nomeCurso ?? selectedPrograma?.nomeCurso ?? 'Curso nao identificado'

  const atualizadoEm = programaDataQuery.data?.atualizadoEm

  return (
    <div className="mx-auto max-w-[1200px] space-y-4 md:space-y-5">
      <header className="rounded-[var(--radius-xl)] border border-[hsl(var(--border-soft))] surface-panel p-3 shadow-[var(--shadow-sm)] sm:p-4 md:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 sm:items-center">
          <div className="space-y-1">
              <Link
                className="inline-flex items-center gap-1 text-sm font-semibold text-[hsl(var(--brand-700))] transition-colors hover:text-[hsl(var(--brand-500))]"
                to="/app"
              >
                <ArrowLeft className="h-4 w-4" />
                Voltar para Home
              </Link>

              <h1 className="flex items-center gap-2 text-xl font-semibold text-[hsl(var(--text-primary))] sm:text-2xl">
                <CalendarClock className="h-6 w-6 text-[hsl(var(--brand-600))]" />
                Grade horaria
              </h1>

              <p className="text-sm text-[hsl(var(--text-secondary))]">
                {bootstrapQuery.data?.context.nomeArea ?? 'Graduacao'} ·{' '}
                {bootstrapQuery.data?.context.nomeSistema ?? 'Jupiterweb'}
              </p>
            </div>

          <button
            className="inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[hsl(var(--border-soft))] px-3 py-2 text-xs font-semibold uppercase tracking-wide text-[hsl(var(--text-primary))] transition-colors hover:bg-[hsl(var(--surface-muted))] sm:w-auto sm:justify-start"
            onClick={() => {
              void bootstrapQuery.refetch()
              void programaDataQuery.refetch()
            }}
            type="button"
          >
            <RefreshCw
              className={cn(
                'h-3.5 w-3.5',
                bootstrapQuery.isFetching || programaDataQuery.isFetching ? 'animate-spin' : '',
              )}
            />
            Atualizar
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          <InfoCard label="Aluno" value={nomePessoa ?? 'Nao identificado'} />
          <InfoCard label="Curso" value={nomeCurso} />
          <InfoCard label="Atualizado em" value={atualizadoEm ?? 'Sem informacao'} />
        </div>
      </header>

      <section className="rounded-[var(--radius-xl)] border border-[hsl(var(--border-soft))] surface-card p-3 shadow-[var(--shadow-sm)] sm:p-4 md:p-5">
          {bootstrapQuery.isPending ? (
            <p className="text-sm text-[hsl(var(--text-secondary))]">Carregando cursos do aluno...</p>
          ) : null}

          {bootstrapQuery.isError ? (
            <div className="rounded-[var(--radius-md)] border border-[hsl(var(--danger))/0.25] bg-[hsl(var(--danger))/0.08] p-3">
              <p className="text-sm font-medium text-[hsl(var(--danger))]">
                {getErrorMessage(bootstrapQuery.error)}
              </p>
            </div>
          ) : null}

          {!bootstrapQuery.isPending && !bootstrapQuery.isError && !programas.length ? (
            <div className="rounded-[var(--radius-md)] border border-dashed border-[hsl(var(--border-soft))] p-4">
              <p className="text-sm text-[hsl(var(--text-secondary))]">
                Nenhum programa academico foi encontrado para este usuario.
              </p>
            </div>
          ) : null}

          {programas.length > 0 ? (
            <div className="space-y-4">
              {programas.length > 1 ? (
                <div className="space-y-1.5">
                  <label
                    className="text-xs font-semibold uppercase tracking-wide text-[hsl(var(--text-secondary))]"
                    htmlFor="programa"
                  >
                    Curso selecionado
                  </label>
                  <select
                    className="h-11 w-full rounded-[var(--radius-md)] border border-[hsl(var(--border-soft))] bg-white px-3 text-sm text-[hsl(var(--text-primary))] outline-none transition-colors focus:border-[hsl(var(--brand-500))] focus:ring-2 focus:ring-[hsl(var(--brand-500))/0.2]"
                    id="programa"
                    onChange={(event) => setSelectedProgramaId(event.target.value)}
                    value={selectedProgramaId}
                  >
                    {programas.map((programa) => (
                      <option key={programa.id} value={programa.id}>
                        {buildProgramaLabel(programa)}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <InfoCard
                  label="Unidade"
                  value={
                    programaDataQuery.data?.infoAluno?.nomeUnidade ?? selectedPrograma?.nomeUnidade ?? 'Sem informacao'
                  }
                />
                <InfoCard
                  label="Habilitacao"
                  value={
                    programaDataQuery.data?.infoAluno?.nomeHabilitacao ??
                    selectedPrograma?.nomeHabilitacao ??
                    'Sem informacao'
                  }
                />
                <InfoCard
                  label="Periodo"
                  value={programaDataQuery.data?.infoAluno?.periodo ?? selectedPrograma?.periodo ?? 'Sem informacao'}
                />
                <InfoCard
                  label="Ingresso"
                  value={
                    programaDataQuery.data?.infoAluno?.dataIngresso ?? selectedPrograma?.dataIngresso ?? 'Sem informacao'
                  }
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                <InfoCard
                  label="Matutino (A/T)"
                  value={`${programaDataQuery.data?.totais.totalMatutinoAula ?? '0'} / ${programaDataQuery.data?.totais.totalMatutinoTrabalho ?? '0'}`}
                />
                <InfoCard
                  label="Vespertino (A/T)"
                  value={`${programaDataQuery.data?.totais.totalVespertinoAula ?? '0'} / ${programaDataQuery.data?.totais.totalVespertinoTrabalho ?? '0'}`}
                />
                <InfoCard
                  label="Noturno (A/T)"
                  value={`${programaDataQuery.data?.totais.totalNoturnoAula ?? '0'} / ${programaDataQuery.data?.totais.totalNoturnoTrabalho ?? '0'}`}
                />
              </div>

              <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[hsl(var(--border-soft))]">
                <table className="w-full min-w-[820px] border-collapse">
                  <thead className="bg-[hsl(var(--surface-muted))] text-left">
                    {table.getHeaderGroups().map((headerGroup) => (
                      <tr key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <th
                            className="border-b border-[hsl(var(--border-soft))] px-3 py-2 text-xs font-semibold uppercase tracking-wide text-[hsl(var(--text-secondary))]"
                            key={header.id}
                          >
                            {header.isPlaceholder
                              ? null
                              : flexRender(header.column.columnDef.header, header.getContext())}
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>

                  <tbody>
                    {programaDataQuery.isPending ? (
                      <tr>
                        <td
                          className="px-3 py-6 text-sm text-[hsl(var(--text-secondary))]"
                          colSpan={columns.length}
                        >
                          Carregando grade horaria...
                        </td>
                      </tr>
                    ) : null}

                    {programaDataQuery.isError ? (
                      <tr>
                        <td className="px-3 py-6" colSpan={columns.length}>
                          <div className="rounded-[var(--radius-md)] border border-[hsl(var(--danger))/0.25] bg-[hsl(var(--danger))/0.08] p-3">
                            <p className="text-sm font-medium text-[hsl(var(--danger))]">
                              {getErrorMessage(programaDataQuery.error)}
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : null}

                    {!programaDataQuery.isPending && !programaDataQuery.isError && !table.getRowModel().rows.length ? (
                      <tr>
                        <td
                          className="px-3 py-6 text-sm text-[hsl(var(--text-secondary))]"
                          colSpan={columns.length}
                        >
                          Nenhum horario encontrado para este curso.
                        </td>
                      </tr>
                    ) : null}

                    {!programaDataQuery.isPending &&
                    !programaDataQuery.isError &&
                    table.getRowModel().rows.length
                      ? table.getRowModel().rows.map((row) => (
                          <tr
                            className="odd:bg-white even:bg-[hsl(var(--surface-page))]"
                            key={row.id}
                          >
                            {row.getVisibleCells().map((cell) => (
                              <td
                                className="border-t border-[hsl(var(--border-soft))] px-3 py-2 align-top"
                                key={cell.id}
                              >
                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                              </td>
                            ))}
                          </tr>
                        ))
                      : null}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
      </section>
    </div>
  )
}

const InfoCard = ({ label, value }: { label: string; value: string }) => {
  return (
    <article className="rounded-[var(--radius-md)] border border-[hsl(var(--border-soft))] bg-white px-3 py-2.5">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-[hsl(var(--text-secondary))]">{label}</p>
      <p className="mt-1 text-sm font-medium text-[hsl(var(--text-primary))]">{value}</p>
    </article>
  )
}

export default GradeHorariaPage
