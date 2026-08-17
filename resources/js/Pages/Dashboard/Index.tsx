import { Head, Link } from '@inertiajs/react'
import { Plus, FolderOpen, Database, FileCode, Zap } from 'lucide-react'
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
}

export default function Index({ projects, stats }: DashboardProps) {
  return (
    <AppLayout>
      <Head title="Dashboard" />
      <div className="max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-semibold text-text">Dashboard</h1>
          <Link
            href={route('projects.create')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Project
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="p-4 rounded-lg border border-border bg-surface">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent-subtle flex items-center justify-center">
                <FolderOpen className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-semibold text-text">{projects.length}</p>
                <p className="text-xs text-text-muted">Projects</p>
              </div>
            </div>
          </div>
          <div className="p-4 rounded-lg border border-border bg-surface">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent-subtle flex items-center justify-center">
                <Database className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-semibold text-text">{stats.total_sources}</p>
                <p className="text-xs text-text-muted">Sources</p>
              </div>
            </div>
          </div>
          <div className="p-4 rounded-lg border border-border bg-surface">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent-subtle flex items-center justify-center">
                <FileCode className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-semibold text-text">{stats.total_builds}</p>
                <p className="text-xs text-text-muted">Builds</p>
              </div>
            </div>
          </div>
        </div>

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
