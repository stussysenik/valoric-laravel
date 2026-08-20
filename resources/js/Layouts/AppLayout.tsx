import { Link, router, usePage } from '@inertiajs/react'
import { LayoutDashboard, FolderOpen, Code2, Store, LogOut, Settings } from 'lucide-react'

interface AppLayoutProps {
  children: React.ReactNode
  flash?: { status?: string }
}

const navItems = [
  { href: route('dashboard'), label: 'Dashboard', icon: LayoutDashboard },
  { href: route('editor'), label: 'Open Editor', icon: Code2 },
  { href: route('projects.index'), label: 'Projects', icon: FolderOpen },
  { href: route('marketplace.index'), label: 'Marketplace', icon: Store },
]

export default function AppLayout({ children, flash }: AppLayoutProps) {
  const { props } = usePage()
  const user = (props as any)?.auth?.user

  const handleLogout = () => {
    router.post(route('logout'))
  }

  return (
    <div className="flex h-screen bg-bg">
      {/* Sidebar */}
      <aside className="w-60 border-r border-border bg-bg-subtle flex flex-col">
        <div className="p-5">
          <Link href={route('dashboard')} className="text-lg font-bold text-text tracking-tight">
            Valoric
          </Link>
        </div>
        <nav className="flex-1 px-3 space-y-0.5">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-text-muted hover:bg-surface-hover hover:text-text transition-colors"
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-border space-y-0.5">
          <Link
            href="/settings"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-text-muted hover:bg-surface-hover hover:text-text transition-colors"
          >
            <Settings className="w-4 h-4" />
            Settings
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-text-muted hover:bg-surface-hover hover:text-text w-full transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto bg-bg">
        {/* Top bar */}
        <header className="sticky top-0 z-10 flex items-center justify-between px-6 py-3 border-b border-border bg-bg/80 backdrop-blur-sm">
          <div />
          <div className="flex items-center gap-3">
            <span className="text-xs text-text-muted">{user?.plan ?? 'free'} plan</span>
            <div className="w-8 h-8 rounded-full bg-accent-subtle flex items-center justify-center">
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt="" className="w-8 h-8 rounded-full" />
              ) : (
                <span className="text-xs font-medium text-accent">
                  {user?.name?.charAt(0) ?? 'U'}
                </span>
              )}
            </div>
          </div>
        </header>

        {/* Flash messages */}
        {flash?.status && (
          <div className="mx-6 mt-4 p-3 rounded-lg bg-success-subtle text-success text-sm border border-success/20">
            {flash.status}
          </div>
        )}

        {/* Page content */}
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  )
}
