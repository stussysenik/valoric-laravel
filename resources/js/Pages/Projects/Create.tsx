import { Head, Link, useForm } from '@inertiajs/react'
import { ArrowLeft } from 'lucide-react'
import AppLayout from '@/Layouts/AppLayout'

export default function Create() {
  const { data, setData, post, processing, errors } = useForm({
    name: '',
    description: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    post(route('projects.store'))
  }

  return (
    <AppLayout>
      <Head title="New Project" />
      <div className="max-w-2xl">
        <Link
          href={route('dashboard')}
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <h1 className="text-xl font-semibold text-text mb-6">Create Project</h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-text mb-1.5">
              Name
            </label>
            <input
              id="name"
              type="text"
              value={data.name}
              onChange={(e) => setData('name', e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-border bg-surface text-text placeholder:text-text-subtle focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
              placeholder="My Laravel App"
            />
            {errors.name && <p className="mt-1.5 text-xs text-error">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-text mb-1.5">
              Description
            </label>
            <textarea
              id="description"
              value={data.description}
              onChange={(e) => setData('description', e.target.value)}
              rows={3}
              className="w-full px-3 py-2.5 rounded-lg border border-border bg-surface text-text placeholder:text-text-subtle focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent resize-none"
              placeholder="Optional description..."
            />
            {errors.description && <p className="mt-1.5 text-xs text-error">{errors.description}</p>}
          </div>

          <button
            type="submit"
            disabled={processing}
            className="px-5 py-2.5 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-50 transition-colors shadow-sm"
          >
            Create Project
          </button>
        </form>
      </div>
    </AppLayout>
  )
}
