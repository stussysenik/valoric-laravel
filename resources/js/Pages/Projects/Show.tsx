import { Head, Link, useForm } from '@inertiajs/react'
import { ArrowLeft, Plus, FileCode, Database, Zap, ChevronRight, Settings } from 'lucide-react'
import AppLayout from '@/Layouts/AppLayout'
import EmptyState from '@/Components/UI/EmptyState'
import { PageProps, Project } from '@/Types'

interface ProjectShowProps extends PageProps {
  project: Project
}

export default function Show({ project }: ProjectShowProps) {
  const { data, setData, post, processing, errors } = useForm({
    type: 'sql-ddl',
    name: '',
    content: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    post(route('sources.store', project), {
      onSuccess: () => {
        setData('name', '')
        setData('content', '')
      },
    })
  }

  return (
    <AppLayout>
      <Head title={project.name} />
      <div className="max-w-4xl">
        <Link
          href={route('projects.index')}
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>

        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-xl font-semibold text-text">{project.name}</h1>
            {project.description && (
              <p className="text-sm text-text-muted mt-1">{project.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={route('projects.edit', project)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface border border-border text-xs font-medium text-text-muted hover:text-text hover:bg-surface-hover transition-colors shadow-sm"
            >
              <Settings className="w-3.5 h-3.5" />
              Edit
            </Link>
            <span className="inline-flex items-center px-2.5 py-1.5 rounded-lg bg-surface border border-border text-xs font-medium text-text-muted capitalize shadow-sm">
              {project.status}
            </span>
          </div>
        </div>

        {/* Add Source */}
        <div className="p-4 rounded-lg border border-border bg-surface mb-6 shadow-sm">
          <h2 className="text-sm font-medium text-text mb-3">Add Source</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={data.name}
                onChange={(e) => setData('name', e.target.value)}
                placeholder="Source name"
                className="px-3 py-2 rounded-lg border border-border bg-bg text-text placeholder:text-text-subtle focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent text-sm"
              />
              <select
                value={data.type}
                onChange={(e) => setData('type', e.target.value)}
                className="px-3 py-2 rounded-lg border border-border bg-bg text-text focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent text-sm"
              >
                <option value="sql-ddl">SQL DDL</option>
                <option value="prisma">Prisma</option>
                <option value="json-schema">JSON Schema</option>
                <option value="openapi">OpenAPI</option>
              </select>
            </div>
            <textarea
              value={data.content}
              onChange={(e) => setData('content', e.target.value)}
              placeholder="Paste your SQL DDL here..."
              rows={6}
              className="w-full px-3 py-2 rounded-lg border border-border bg-bg text-text placeholder:text-text-subtle focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent font-mono text-sm resize-none"
            />
            {errors.content && <p className="text-xs text-error">{errors.content}</p>}
            <button
              type="submit"
              disabled={processing}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-50 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Add Source
            </button>
          </form>
        </div>

        {/* Sources */}
        {project.sources && project.sources.length > 0 && (
          <div className="mb-6">
            <h2 className="text-sm font-medium text-text-muted mb-3">Sources</h2>
            <div className="space-y-2">
              {project.sources.map((source) => (
                <Link
                  key={source.id}
                  href={route('sources.show', [project, source])}
                  className="flex items-center gap-3 p-3 rounded-lg border border-border bg-surface hover:bg-surface-hover transition-colors group shadow-sm"
                >
                  <Database className="w-4 h-4 text-text-muted group-hover:text-accent transition-colors" />
                  <div className="flex-1 min-w-0">
                    <span className="text-sm text-text">{source.name}</span>
                    <span className="text-xs text-text-subtle ml-2">({source.content.split('\n').length} lines)</span>
                  </div>
                  <span className="text-xs text-text-subtle font-mono">{source.type}</span>
                  <ChevronRight className="w-4 h-4 text-text-subtle group-hover:text-text transition-colors" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Builds */}
        {project.builds && project.builds.length > 0 ? (
          <div>
            <h2 className="text-sm font-medium text-text-muted mb-3">Builds</h2>
            <div className="space-y-2">
              {project.builds.map((build) => (
                <Link
                  key={build.id}
                  href={route('builds.show', [project, build])}
                  className="flex items-center gap-3 p-3 rounded-lg border border-border bg-surface hover:bg-surface-hover transition-colors group shadow-sm"
                >
                  <div className="w-8 h-8 rounded-lg bg-accent-subtle flex items-center justify-center">
                    <FileCode className="w-4 h-4 text-accent" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-sm text-text truncate block">{build.filename}</span>
                    <span className="text-xs text-text-subtle">
                      {build.stats?.tables ?? 0} tables · {build.stats?.lines ?? 0} lines
                    </span>
                  </div>
                  <span className="text-xs text-text-subtle font-mono">{build.kind}</span>
                  <ChevronRight className="w-4 h-4 text-text-subtle group-hover:text-text transition-colors" />
                </Link>
              ))}
            </div>
          </div>
        ) : (
          project.sources && project.sources.length > 0 && (
            <EmptyState
              icon={Zap}
              title="No builds yet"
              description="Open a source and click Compile to generate Laravel migrations."
            />
          )
        )}

        {(!project.sources || project.sources.length === 0) && (
          <EmptyState
            icon={Database}
            title="No sources yet"
            description="Add a SQL DDL source to generate Laravel migrations."
          />
        )}
      </div>
    </AppLayout>
  )
}
