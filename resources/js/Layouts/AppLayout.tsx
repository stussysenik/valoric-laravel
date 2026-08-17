import { Link, router } from '@inertiajs/react'
import { LayoutDashboard, FolderOpen, Store, BookOpen, LogOut, User } from 'lucide-react'
import { PageProps } from '@/Types'

interface AppLayoutProps {
  children: React.ReactNode
  flash?: { status?: string }
}

const navItems = [
  { href: route('dashboard'), label: 'Dashboard', icon: LayoutDashboard },
  { href: route('projects.index'), label: 'Projects', icon: FolderOpen },
]

export default function AppLayout({ children, flash }: AppLayoutProps) {
  const handleLogout = () => {
    router.post(route('logout'))
  }

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="w-60 border-r border-border bg-surface flex flex-col">
        <div className="p-6">
          <Link href={route('dashboard')} className="text-lg font-semibold text-text">
            Valoric
          </Link>
        </div>
        <nav className="flex-1 px-3">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-text-muted hover:bg-surface-hover hover:text-text transition-colors"
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-border">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-text-muted hover:bg-surface-hover hover:text-text w-full transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        {flash?.status && (
          <div className="mx-6 mt-4 p-3 rounded-md bg-accent-subtle text-accent text-sm">
            {flash.status}
          </div>
        )}
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  )
}
