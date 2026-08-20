import { Link } from '@inertiajs/react'
import { FolderOpen, Database, FileCode } from 'lucide-react'
import { Project } from '@/Types'

interface ProjectCardProps {
  project: Project
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const sourceCount = project.sources?.length ?? 0
  const buildCount = project.builds?.length ?? 0

  return (
    <Link
      href={route('projects.show', project)}
      className="block p-4 rounded-lg border border-border bg-surface hover:bg-surface-hover hover:shadow-sm transition-all"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-accent-subtle flex items-center justify-center flex-shrink-0">
          <FolderOpen className="w-5 h-5 text-accent" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-text truncate">{project.name}</h3>
          {project.description && (
            <p className="text-xs text-text-muted mt-0.5 line-clamp-2">{project.description}</p>
          )}
          <div className="flex items-center gap-3 mt-2">
            <span className="inline-flex items-center gap-1 text-xs text-text-subtle">
              <Database className="w-3 h-3" />
              {sourceCount}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-text-subtle">
              <FileCode className="w-3 h-3" />
              {buildCount}
            </span>
            <span className="text-xs text-text-subtle ml-auto">
              {new Date(project.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}
