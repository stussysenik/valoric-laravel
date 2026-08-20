import { Head, usePage } from '@inertiajs/react'
import { User, CreditCard, Shield, Bell } from 'lucide-react'
import AppLayout from '@/Layouts/AppLayout'

export default function Settings() {
  const { props } = usePage()
  const user = (props as any)?.auth?.user

  return (
    <AppLayout>
      <Head title="Settings" />
      <div className="max-w-3xl">
        <h1 className="text-xl font-semibold text-text mb-1">Settings</h1>
        <p className="text-sm text-text-muted mb-8">Manage your account and preferences.</p>

        {/* Profile Section */}
        <section className="mb-8 p-5 rounded-xl border border-border bg-surface shadow-sm">
          <div className="flex items-center gap-3 mb-5">
            <User className="w-5 h-5 text-accent" />
            <h2 className="text-base font-medium text-text">Profile</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt="" className="w-14 h-14 rounded-full border border-border" />
              ) : (
                <div className="w-14 h-14 rounded-full bg-accent-subtle flex items-center justify-center">
                  <span className="text-lg font-semibold text-accent">
                    {user?.name?.charAt(0) ?? 'U'}
                  </span>
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-text">{user?.name}</p>
                <p className="text-xs text-text-muted">{user?.email}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Plan Section */}
        <section className="mb-8 p-5 rounded-xl border border-border bg-surface shadow-sm">
          <div className="flex items-center gap-3 mb-5">
            <CreditCard className="w-5 h-5 text-accent" />
            <h2 className="text-base font-medium text-text">Plan & Credits</h2>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="p-3 rounded-lg bg-bg-subtle border border-border">
              <p className="text-xs text-text-muted mb-0.5">Current Plan</p>
              <p className="text-sm font-semibold text-text capitalize">{user?.plan ?? 'free'}</p>
            </div>
            <div className="p-3 rounded-lg bg-bg-subtle border border-border">
              <p className="text-xs text-text-muted mb-0.5">Credits Remaining</p>
              <p className="text-sm font-semibold text-text">{user?.credits_remaining ?? 100}</p>
            </div>
            <div className="p-3 rounded-lg bg-bg-subtle border border-border">
              <p className="text-xs text-text-muted mb-0.5">Status</p>
              <p className="text-sm font-semibold text-success">Active</p>
            </div>
          </div>
          <div className="mt-4">
            <a
              href={route('marketplace.index')}
              className="inline-flex items-center gap-2 text-sm text-accent hover:text-accent-hover transition-colors"
            >
              Upgrade plan →
            </a>
          </div>
        </section>

        {/* Security Section */}
        <section className="mb-8 p-5 rounded-xl border border-border bg-surface shadow-sm">
          <div className="flex items-center gap-3 mb-5">
            <Shield className="w-5 h-5 text-accent" />
            <h2 className="text-base font-medium text-text">Security</h2>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text">Authentication</p>
                <p className="text-xs text-text-muted">Connected via GitHub OAuth</p>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-success-subtle text-success font-medium">Connected</span>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text">Session</p>
                <p className="text-xs text-text-muted">Expires after 2 weeks of inactivity</p>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-bg-subtle text-text-muted font-medium">Active</span>
            </div>
          </div>
        </section>

        {/* Notifications */}
        <section className="p-5 rounded-xl border border-border bg-surface shadow-sm">
          <div className="flex items-center gap-3 mb-5">
            <Bell className="w-5 h-5 text-accent" />
            <h2 className="text-base font-medium text-text">Notifications</h2>
          </div>
          <div className="space-y-3">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-text">Build complete notifications</span>
              <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-border text-accent focus:ring-accent" />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-text">Generation complete notifications</span>
              <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-border text-accent focus:ring-accent" />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-text">Product updates & new pipelines</span>
              <input type="checkbox" className="w-4 h-4 rounded border-border text-accent focus:ring-accent" />
            </label>
          </div>
        </section>
      </div>
    </AppLayout>
  )
}
