import { Head, Link } from '@inertiajs/react'
import { Plus, FolderOpen } from 'lucide-react'
import AppLayout from '@/Layouts/AppLayout'
import EmptyState from '@/Components/UI/EmptyState'
import ProjectCard from '@/Components/Projects/ProjectCard'
import { PageProps, Project } from '@/Types'

interface ProjectsIndexProps extends PageProps {
  projects: Project[]
}

export default function Index({ projects }: ProjectsIndexProps) {
  return (
    <AppLayout>
      <Head title="Projects" />
      <div className="max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-semibold text-text">Projects</h1>
          <Link
            href={route('projects.create')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            New Project
          </Link>
        </div>

        {projects.length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title="No projects yet"
            description="Create your first project to start generating Laravel apps."
            action={{ label: 'Create Project', href: route('projects.create') }}
          />
        ) : (
          <div className="grid gap-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
