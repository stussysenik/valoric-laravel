export interface User {
  id: number
  name: string
  email: string
  avatar_url: string | null
  plan: 'free' | 'pro' | 'team' | 'agency'
}

export interface Project {
  id: number
  name: string
  description: string | null
  status: 'draft' | 'active' | 'archived'
  created_at: string
  sources?: Source[]
  builds?: Build[]
}

export interface Source {
  id: number
  type: string
  name: string
  content: string
  created_at: string
}

export interface Build {
  id: number
  kind: 'deterministic' | 'ai'
  code: Record<string, string>
  format: string
  filename: string
  stats: {
    files?: number
    tables?: number
    lines?: number
  }
  created_at: string
}

export interface PageProps {
  auth: { user: User | null }
  flash?: { status?: string }
}
