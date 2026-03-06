import { ChevronRight, ExternalLink, Home, Search } from 'lucide-react'
import { useFeedNoticiasQuery, useSessionStore } from '@/features/auth/hooks'

const formatDataPublicacao = (value: string) => {
  const parsedDate = new Date(value)

  if (Number.isNaN(parsedDate.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(parsedDate)
}

const HomePage = () => {
  const ssoSessionid = useSessionStore((state) => state.ssoSessionid)
  const feedNoticiasQuery = useFeedNoticiasQuery(ssoSessionid)
  const noticiaDestaque = feedNoticiasQuery.data?.[0] ?? null

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="rounded-[var(--radius-xl)] border border-[hsl(var(--border-soft))] surface-panel p-4 shadow-[var(--shadow-sm)] md:p-5">
        <label className="relative block" htmlFor="filtro-servicos">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--text-secondary))]" />
          <input
            className="h-11 w-full rounded-[var(--radius-md)] border border-[hsl(var(--border-soft))] bg-transparent pl-11 pr-4 text-sm text-[hsl(var(--text-primary))] outline-none transition-colors placeholder:text-[hsl(var(--text-secondary))] focus:border-[hsl(var(--brand-500))] focus:ring-2 focus:ring-[hsl(var(--brand-500))/0.2]"
            id="filtro-servicos"
            placeholder="Qual servico voce deseja utilizar?"
            type="text"
          />
        </label>

        <div className="mt-4 inline-flex items-center gap-2 rounded-[var(--radius-sm)] bg-[hsl(var(--surface-muted))] px-3 py-1.5 text-sm font-semibold text-[hsl(var(--text-secondary))]">
          <Home className="h-4 w-4 text-[hsl(var(--brand-600))]" />
          Home
        </div>
      </div>

      <section className="rounded-[var(--radius-xl)] border border-[hsl(var(--border-soft))] surface-card p-4 shadow-[var(--shadow-sm)] md:p-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[hsl(var(--border-soft))] pb-3 sm:items-center">
          <div className="flex min-w-0 items-center gap-3">
            <span className="h-6 w-1.5 rounded-full bg-[hsl(var(--accent-500))]" />
            <h2 className="text-base font-semibold text-[hsl(var(--text-primary))] sm:text-lg">
              Noticias para a Comunidade USP
            </h2>
          </div>
          <button
            className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-2 py-1 text-xs font-semibold uppercase tracking-wide text-[hsl(var(--brand-700))] transition-colors hover:bg-[hsl(var(--surface-muted))]"
            onClick={() => feedNoticiasQuery.refetch()}
            type="button"
          >
            Atualizar
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {feedNoticiasQuery.isPending ? (
          <div className="grid gap-4 md:grid-cols-[minmax(260px,340px)_1fr]">
            <div className="h-56 animate-pulse rounded-[var(--radius-lg)] bg-[hsl(var(--surface-muted))]" />
            <div className="space-y-3">
              <div className="h-7 w-5/6 animate-pulse rounded bg-[hsl(var(--surface-muted))]" />
              <div className="h-4 w-28 animate-pulse rounded bg-[hsl(var(--surface-muted))]" />
              <div className="h-4 w-full animate-pulse rounded bg-[hsl(var(--surface-muted))]" />
              <div className="h-4 w-full animate-pulse rounded bg-[hsl(var(--surface-muted))]" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-[hsl(var(--surface-muted))]" />
            </div>
          </div>
        ) : null}

        {feedNoticiasQuery.isError ? (
          <div className="rounded-[var(--radius-lg)] border border-[hsl(var(--danger))/0.25] bg-[hsl(var(--danger))/0.08] p-4">
            <p className="text-sm font-medium text-[hsl(var(--danger))]">Nao foi possivel carregar as noticias agora.</p>
          </div>
        ) : null}

        {!feedNoticiasQuery.isPending && !feedNoticiasQuery.isError && !noticiaDestaque ? (
          <div className="rounded-[var(--radius-lg)] border border-dashed border-[hsl(var(--border-soft))] p-8 text-center">
            <p className="text-sm text-[hsl(var(--text-secondary))]">Nenhuma noticia disponivel no momento.</p>
          </div>
        ) : null}

        {noticiaDestaque ? (
          <article className="grid gap-4 md:grid-cols-[minmax(260px,380px)_1fr] md:gap-5">
            <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[hsl(var(--border-soft))] bg-[hsl(var(--surface-muted))]">
              {noticiaDestaque.imagemUrl ? (
                <img
                  alt={noticiaDestaque.titulo}
                  className="h-full min-h-[220px] w-full object-cover"
                  src={noticiaDestaque.imagemUrl}
                />
              ) : (
                <div className="flex h-full min-h-[220px] items-center justify-center px-8 text-center text-sm text-[hsl(var(--text-secondary))]">
                  Imagem indisponivel
                </div>
              )}
            </div>

            <div className="flex flex-col">
              <h3 className="text-xl font-semibold leading-tight text-[hsl(var(--brand-700))] sm:text-2xl">
                {noticiaDestaque.titulo}
              </h3>
              <p className="mt-1 text-sm font-medium text-[hsl(var(--text-secondary))]">
                {formatDataPublicacao(noticiaDestaque.dataPublicacao)}
              </p>
              <p className="mt-3 text-sm leading-7 text-[hsl(var(--text-primary))] sm:text-base">
                {noticiaDestaque.resumo}
              </p>

              <div className="mt-5">
                <a
                  className="inline-flex items-center gap-2 rounded-[var(--radius-md)] border border-[hsl(var(--brand-600))] px-3 py-2 text-sm font-semibold text-[hsl(var(--brand-700))] transition-colors hover:bg-[hsl(var(--brand-700))] hover:text-white"
                  href={noticiaDestaque.postUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  Ler noticia
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>
          </article>
        ) : null}

        <div className="mt-6 flex items-center justify-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[hsl(var(--border-soft))] text-sm text-[hsl(var(--text-secondary))]">
            «
          </span>
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[hsl(var(--brand-600))] text-sm font-semibold text-white">
            1
          </span>
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[hsl(var(--border-soft))] text-sm text-[hsl(var(--text-secondary))]">
            »
          </span>
        </div>
      </section>
    </div>
  )
}

export default HomePage
