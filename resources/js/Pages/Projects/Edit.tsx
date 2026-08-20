import { Head, Link, useForm } from '@inertiajs/react'
import { ArrowLeft, Trash2 } from 'lucide-react'
import AppLayout from '@/Layouts/AppLayout'
import { PageProps, Project } from '@/Types'

interface ProjectEditProps extends PageProps {
  project: Project
}

export default function Edit({ project }: ProjectEditProps) {
  const { data, setData, patch, processing, errors } = useForm({
    name: project.name,
    description: project.description ?? '',
  })

  const { delete: destroyProject, processing: deleting } = useForm()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    patch(route('projects.update', project))
  }

  const handleDelete = () => {
    if (confirm('Delete this project and all its sources and builds? This cannot be undone.')) {
      destroyProject(route('projects.destroy', project))
    }
  }

  return (
    <AppLayout>
      <Head title={`Edit: ${project.name}`} />
      <div className="max-w-2xl">
        <Link
          href={route('projects.show', project)}
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {project.name}
        </Link>

        <h1 className="text-xl font-semibold text-text mb-6">Edit Project</h1>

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

          <div className="flex items-center justify-between pt-4 border-t border-border">
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-error/20 text-error text-sm hover:bg-error-subtle disabled:opacity-50 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete Project
            </button>
            <button
              type="submit"
              disabled={processing}
              className="px-5 py-2.5 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-50 transition-colors shadow-sm"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  )
}
