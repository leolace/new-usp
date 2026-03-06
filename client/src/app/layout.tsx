import { useMemo, useState } from 'react'
import {
  BarChart3,
  Bell,
  BookOpen,
  BriefcaseBusiness,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Drama,
  FlaskConical,
  Home,
  type LucideIcon,
  Menu,
  Newspaper,
  Utensils,
  X,
} from 'lucide-react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useFotoUsuarioQuery, useSessionStore } from '@/features/auth/hooks'
import { cn } from '@/shared/services/cn'

type sideMenuItem = {
  id: string
  icon: LucideIcon
  label: string
  to: string | null
  enabled: boolean
}

const sideMenuItems: sideMenuItem[] = [
  { id: 'home', icon: Home, label: 'Home', to: '/app', enabled: true },
  {
    id: 'grade-horaria',
    icon: CalendarClock,
    label: 'Grade horaria',
    to: '/app/grade-horaria',
    enabled: true,
  },
  { id: 'aluno', icon: BookOpen, label: 'Aluno', to: null, enabled: false },
  { id: 'lab', icon: FlaskConical, label: 'Laboratorios', to: null, enabled: false },
  { id: 'cultura', icon: Drama, label: 'Cultura', to: null, enabled: false },
  { id: 'restaurante', icon: Utensils, label: 'Restaurante', to: null, enabled: false },
  { id: 'noticias', icon: Newspaper, label: 'Noticias', to: null, enabled: false },
  { id: 'indicadores', icon: BarChart3, label: 'Indicadores', to: null, enabled: false },
  { id: 'servicos', icon: BriefcaseBusiness, label: 'Servicos', to: null, enabled: false },
]

const isItemActive = (pathname: string, item: sideMenuItem) => {
  if (!item.to) {
    return false
  }

  if (item.to === '/app') {
    return pathname === '/app'
  }

  return pathname === item.to || pathname.startsWith(`${item.to}/`)
}

const getInitials = (nome: string | null, usuario: string | null) => {
  if (nome) {
    const initials = nome
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((item) => item[0]?.toUpperCase() ?? '')
      .join('')

    if (initials) {
      return initials
    }
  }

  return (usuario ?? 'U').slice(0, 2).toUpperCase()
}

const AppLayout = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileMenuState, setMobileMenuState] = useState({
    open: false,
    path: location.pathname,
  })
  const [isDesktopMenuExpanded, setIsDesktopMenuExpanded] = useState(true)

  const nome = useSessionStore((state) => state.nome)
  const usuario = useSessionStore((state) => state.usuario)
  const ssoSessionid = useSessionStore((state) => state.ssoSessionid)
  const signOut = useSessionStore((state) => state.signOut)

  const fotoUsuarioQuery = useFotoUsuarioQuery(ssoSessionid)
  const initials = useMemo(() => getInitials(nome, usuario), [nome, usuario])
  const isMobileMenuOpen = mobileMenuState.open && mobileMenuState.path === location.pathname
  const desktopAsideClass = isDesktopMenuExpanded ? 'md:w-64' : 'md:w-20'
  const mainOffsetClass = isDesktopMenuExpanded ? 'md:ml-64' : 'md:ml-20'
  const handleMobileMenuToggle = () => {
    setMobileMenuState((state) => {
      if (state.path !== location.pathname) {
        return {
          open: true,
          path: location.pathname,
        }
      }

      return {
        open: !state.open,
        path: state.path,
      }
    })
  }
  const handleMobileMenuClose = () =>
    setMobileMenuState({
      open: false,
      path: location.pathname,
    })
  const handleDesktopMenuToggle = () => setIsDesktopMenuExpanded((state) => !state)

  const handleSignOut = () => {
    signOut()
    navigate('/login', { replace: true })
  }

  const handleMenuItemClick = (item: sideMenuItem) => {
    if (!item.enabled || !item.to) {
      return
    }

    navigate(item.to)
    handleMobileMenuClose()
  }

  return (
    <div className="surface-page min-h-screen overflow-x-hidden">
      <header className="sticky top-0 z-30 border-b border-[hsl(var(--border-soft))] bg-[hsl(var(--brand-700))] text-white shadow-[var(--shadow-sm)]">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-2 px-3 sm:gap-3 sm:px-4 md:px-6">
          <button
            aria-label="Abrir menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] text-white transition-colors hover:bg-white/10 md:hidden"
            onClick={handleMobileMenuToggle}
            type="button"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            aria-label={isDesktopMenuExpanded ? 'Recolher menu' : 'Expandir menu'}
            className="hidden h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] text-white transition-colors hover:bg-white/10 md:inline-flex"
            onClick={handleDesktopMenuToggle}
            type="button"
          >
            {isDesktopMenuExpanded ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
          </button>

          <div className="flex items-center gap-3">
            <div className="rounded-[var(--radius-sm)] border border-white/30 px-2 py-1 text-lg font-semibold tracking-wide">
              USP
            </div>
            <div className="hidden sm:block">
              <p className="text-sm text-white/70">New USP</p>
              <p className="text-base font-semibold leading-4">Portal de Servicos</p>
            </div>
          </div>

          <div className="ml-auto flex min-w-0 items-center gap-1.5 sm:gap-2 md:gap-3">
            <button
              aria-label="Notificacoes"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] transition-colors hover:bg-white/10"
              type="button"
            >
              <Bell className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 rounded-[var(--radius-lg)] bg-white/10 px-2 py-1">
              <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-white/20 text-xs font-bold uppercase">
                {fotoUsuarioQuery.data ? (
                  <img
                    alt={nome ? `Foto de ${nome}` : 'Foto de perfil'}
                    className="h-full w-full object-cover"
                    src={fotoUsuarioQuery.data}
                  />
                ) : (
                  initials
                )}
              </div>

              <div className="hidden sm:block">
                <p className="max-w-[260px] truncate text-sm font-medium">
                  {usuario ?? 'Sem usuario'}-{nome ?? 'Usuario'}
                </p>
              </div>
            </div>

            <button
              className="rounded-[var(--radius-sm)] border border-white/20 px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wide transition-colors hover:bg-white/10 sm:px-3 sm:text-xs"
              onClick={handleSignOut}
              type="button"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1440px]">
        <div
          className={cn(
            'fixed inset-0 z-20 bg-slate-950/30 backdrop-blur-[1px] transition-opacity md:hidden',
            isMobileMenuOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
          )}
          onClick={handleMobileMenuClose}
        />

        <aside
          className={cn(
            'fixed left-0 top-16 z-30 h-[calc(100vh-4rem)] w-[min(85vw,20rem)] border-r border-[hsl(var(--border-soft))] surface-panel p-3 shadow-[var(--shadow-md)] transition-[transform,width] duration-300 md:translate-x-0',
            desktopAsideClass,
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <div className="mb-3 flex items-center justify-between md:hidden">
            <p className="text-xs font-semibold uppercase tracking-wide text-[hsl(var(--text-secondary))]">Menu</p>
            <button
              aria-label="Fechar menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[hsl(var(--text-secondary))] transition-colors hover:bg-[hsl(var(--surface-muted))]"
              onClick={handleMobileMenuClose}
              type="button"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="flex flex-col gap-1.5">
            {sideMenuItems.map((item) => {
              const active = isItemActive(location.pathname, item)
              const isDisabled = !item.enabled || !item.to

              return (
              <button
                className={cn(
                    'group flex h-11 w-full items-center rounded-[var(--radius-md)] border py-2.5 transition-colors',
                    isDesktopMenuExpanded
                      ? 'justify-start gap-3 px-3 md:justify-start md:gap-3 md:px-3'
                      : 'justify-start gap-3 px-3 md:justify-center md:gap-0 md:px-0',
                  active
                    ? 'border-transparent bg-[hsl(var(--brand-600))] text-white'
                    : 'border-transparent text-[hsl(var(--text-secondary))]',
                  isDisabled
                    ? 'cursor-not-allowed opacity-55'
                    : 'hover:bg-[hsl(var(--surface-muted))] hover:text-[hsl(var(--text-primary))]',
                )}
                aria-disabled={isDisabled}
                disabled={isDisabled}
                key={item.id}
                onClick={() => handleMenuItemClick(item)}
                title={isDisabled ? `${item.label} (indisponivel)` : item.label}
                type="button"
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span
                  className={cn(
                    'w-auto truncate text-sm font-medium opacity-100 transition-[opacity,width] duration-200',
                    isDesktopMenuExpanded ? 'md:opacity-100 md:w-auto' : 'md:w-0 md:opacity-0',
                  )}
                >
                  {item.label}
                </span>
              </button>
              )
            })}
          </nav>
        </aside>

        <main
          className={cn(
            'min-h-[calc(100vh-4rem)] flex-1 px-3 py-4 sm:px-4 sm:py-5 md:px-8 md:py-8',
            mainOffsetClass,
          )}
        >
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppLayout
