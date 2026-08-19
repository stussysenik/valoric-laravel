import { Head, Link } from '@inertiajs/react'
import { Plus, FolderOpen, Database, FileCode, Code2, Sparkles, Activity } from 'lucide-react'
import AppLayout from '@/Layouts/AppLayout'
import EmptyState from '@/Components/UI/EmptyState'
import ProjectCard from '@/Components/Projects/ProjectCard'
import { PageProps, Project } from '@/Types'

interface DashboardProps extends PageProps {
  projects: Project[]
  stats: {
    total_sources: number
    total_builds: number
  }
  health?: {
    valid_builds: number
    total_generations: number
    success_rate: number
  }
}

export default function Index({ projects, stats, health }: DashboardProps) {
  return (
    <AppLayout>
      <Head title="Dashboard" />
      <div className="max-w-4xl">
        {/* Open Editor Hero */}
        <div className="mb-8 p-6 rounded-xl border border-border bg-gradient-to-br from-accent-subtle to-surface relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-accent" />
              <span className="text-xs font-semibold text-accent uppercase tracking-wider">Powered by Cerebras</span>
            </div>
            <h2 className="text-lg font-semibold text-text mb-1">Open Editor</h2>
            <p className="text-sm text-text-muted mb-4 max-w-lg">
              Write a prompt, watch production Laravel code stream in real-time, then edit and ship.
            </p>
            <Link
              href={route('editor')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors shadow-sm"
            >
              <Code2 className="w-4 h-4" />
              Open Editor
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-semibold text-text">Dashboard</h1>
          <Link
            href={route('projects.create')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            New Project
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="p-4 rounded-lg border border-border bg-surface shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent-subtle flex items-center justify-center">
                <FolderOpen className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-text">{projects.length}</p>
                <p className="text-xs text-text-muted">Projects</p>
              </div>
            </div>
          </div>
          <div className="p-4 rounded-lg border border-border bg-surface shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent-subtle flex items-center justify-center">
                <Database className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-text">{stats.total_sources}</p>
                <p className="text-xs text-text-muted">Sources</p>
              </div>
            </div>
          </div>
          <div className="p-4 rounded-lg border border-border bg-surface shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent-subtle flex items-center justify-center">
                <FileCode className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-text">{stats.total_builds}</p>
                <p className="text-xs text-text-muted">Builds</p>
              </div>
            </div>
          </div>
        </div>

        {/* Data Health */}
        {health && (
          <div className="mb-8 p-4 rounded-lg border border-border bg-surface shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Activity className="w-4 h-4 text-accent" />
              <h2 className="text-sm font-medium text-text">Data Health</h2>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-lg font-semibold text-success">{health.valid_builds}</p>
                <p className="text-xs text-text-muted">Valid builds</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-text">{health.total_generations}</p>
                <p className="text-xs text-text-muted">Total generations</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-text">{health.success_rate}%</p>
                <p className="text-xs text-text-muted">Success rate</p>
              </div>
            </div>
          </div>
        )}

        {/* Projects */}
        {projects.length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title="No projects yet"
            description="Create your first project to start generating Laravel apps."
            action={{ label: 'Create Project', href: route('projects.create') }}
          />
        ) : (
          <div>
            <h2 className="text-sm font-medium text-text-muted mb-3">Recent Projects</h2>
            <div className="grid gap-3">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  )
}
