import { Head, Link, router, useForm } from '@inertiajs/react'
import { ArrowLeft, Play, Database, Clock, FileCode, Copy, Check, Trash2 } from 'lucide-react'
import { useState } from 'react'
import AppLayout from '@/Layouts/AppLayout'
import { PageProps, Project, Source as SourceType, Build } from '@/Types'

interface SourceShowProps extends PageProps {
  project: Project
  source: SourceType
  builds: Build[]
}

export default function Show({ project, source, builds }: SourceShowProps) {
  const [copied, setCopied] = useState(false)
  const { post: compilePost, processing: compiling } = useForm({
    source_id: source.id,
  })
  const { delete: deleteSource, processing: deleting } = useForm()

  const handleCopy = () => {
    navigator.clipboard.writeText(source.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleCompile = () => {
    compilePost(route('builds.store', project))
  }

  const handleDelete = () => {
    if (confirm('Delete this source? This cannot be undone.')) {
      deleteSource(route('sources.destroy', [project, source]))
    }
  }

  return (
    <AppLayout>
      <Head title={`${source.name} — ${project.name}`} />
      <div className="max-w-6xl">
        {/* Breadcrumb */}
        <Link
          href={route('projects.show', project)}
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {project.name}
        </Link>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent-subtle flex items-center justify-center">
              <Database className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-text">{source.name}</h1>
              <div className="flex items-center gap-3 mt-0.5">
                <span className="text-xs text-text-subtle font-mono">{source.type}</span>
                <span className="text-xs text-text-subtle">·</span>
                <span className="text-xs text-text-subtle flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(source.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-border bg-surface text-text-muted hover:text-text hover:bg-surface-hover text-sm transition-colors"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              onClick={handleCompile}
              disabled={compiling}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-50 transition-colors"
            >
              <Play className="w-4 h-4" />
              {compiling ? 'Compiling...' : 'Compile'}
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-border bg-surface text-text-muted hover:text-error hover:border-error/50 text-sm transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Editor + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Code Editor */}
          <div className="lg:col-span-2">
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 bg-surface border-b border-border">
                <span className="text-sm font-mono text-text-muted">{source.name}</span>
                <span className="text-xs text-text-subtle">{source.content.split('\n').length} lines</span>
              </div>
              <div className="relative">
                <pre className="p-4 overflow-x-auto text-sm font-mono text-text-muted leading-relaxed max-h-[600px] overflow-y-auto">
                  <code>
                    {source.content.split('\n').map((line, i) => (
                      <div key={i} className="flex">
                        <span className="inline-block w-8 text-right mr-4 text-text-subtle select-none flex-shrink-0">
                          {i + 1}
                        </span>
                        <span className="flex-1">{line}</span>
                      </div>
                    ))}
                  </code>
                </pre>
              </div>
            </div>
          </div>

          {/* Builds Sidebar */}
          <div>
            <h2 className="text-sm font-medium text-text-muted mb-3">Build History</h2>
            {builds.length === 0 ? (
              <div className="p-4 rounded-lg border border-border bg-surface text-center">
                <FileCode className="w-8 h-8 text-text-subtle mx-auto mb-2" />
                <p className="text-sm text-text-muted">No builds yet</p>
                <p className="text-xs text-text-subtle mt-1">Click Compile to generate migrations</p>
              </div>
            ) : (
              <div className="space-y-2">
                {builds.map((build) => (
                  <Link
                    key={build.id}
                    href={route('builds.show', [project, build])}
                    className="block p-3 rounded-md border border-border bg-surface hover:bg-surface-hover transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <FileCode className="w-4 h-4 text-accent flex-shrink-0" />
                      <span className="text-sm text-text truncate">{build.filename}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-xs text-text-subtle">{build.kind}</span>
                      <span className="text-xs text-text-subtle">
                        {new Date(build.created_at).toLocaleString()}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
