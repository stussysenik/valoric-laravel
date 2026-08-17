import { Head, Link } from '@inertiajs/react'
import { ArrowLeft, Copy, Check, FileCode, Download } from 'lucide-react'
import { useState } from 'react'
import AppLayout from '@/Layouts/AppLayout'
import { PageProps, Project, Build } from '@/Types'

interface BuildShowProps extends PageProps {
  project: Project
  build: Build
}

export default function Show({ project, build }: BuildShowProps) {
  const files = Object.entries(build.code)
  const [activeFile, setActiveFile] = useState(files[0]?.[0] ?? '')
  const [copied, setCopied] = useState<string | null>(null)

  const handleCopy = (content: string, filename: string) => {
    navigator.clipboard.writeText(content)
    setCopied(filename)
    setTimeout(() => setCopied(null), 2000)
  }

  const handleDownload = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  const activeContent = files.find(([name]) => name === activeFile)?.[1] ?? ''

  return (
    <AppLayout>
      <Head title={`Build: ${build.filename}`} />
      <div className="max-w-6xl">
        <Link
          href={route('projects.show', project)}
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {project.name}
        </Link>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-text">{build.filename}</h1>
            <p className="text-sm text-text-muted mt-1">
              {build.stats?.tables ?? 0} tables · {build.stats?.files ?? files.length} files · {build.stats?.lines ?? 0} lines
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-accent-subtle text-accent text-xs font-medium">
              {build.kind}
            </span>
            <span className="text-xs text-text-subtle">
              {new Date(build.created_at).toLocaleString()}
            </span>
          </div>
        </div>

        {/* File Tabs */}
        {files.length > 1 && (
          <div className="flex items-center gap-1 mb-0 border-b border-border overflow-x-auto">
            {files.map(([filename]) => (
              <button
                key={filename}
                onClick={() => setActiveFile(filename)}
                className={`px-3 py-2 text-sm font-mono whitespace-nowrap transition-colors border-b-2 -mb-px ${
                  activeFile === filename
                    ? 'text-accent border-accent'
                    : 'text-text-muted border-transparent hover:text-text'
                }`}
              >
                {filename}
              </button>
            ))}
          </div>
        )}

        {/* Code View */}
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 bg-surface border-b border-border">
            <div className="flex items-center gap-2">
              <FileCode className="w-4 h-4 text-accent" />
              <span className="text-sm font-mono text-text">{activeFile}</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleCopy(activeContent, activeFile)}
                className="inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs text-text-muted hover:text-text hover:bg-surface-hover transition-colors"
              >
                {copied === activeFile ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </>
                )}
              </button>
              <button
                onClick={() => handleDownload(activeContent, activeFile)}
                className="inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs text-text-muted hover:text-text hover:bg-surface-hover transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
            </div>
          </div>
          <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
            <pre className="p-4 text-sm font-mono text-text-muted leading-relaxed">
              <code>
                {activeContent.split('\n').map((line, i) => (
                  <div key={i} className="flex hover:bg-surface-hover/50">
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

        {/* Multi-file list (if collapsed) */}
        {files.length > 1 && (
          <div className="mt-4 space-y-2">
            <h2 className="text-sm font-medium text-text-muted">All Files ({files.length})</h2>
            <div className="grid gap-2">
              {files.map(([filename, content]) => (
                <button
                  key={filename}
                  onClick={() => setActiveFile(filename)}
                  className={`flex items-center justify-between p-3 rounded-md border transition-colors text-left ${
                    activeFile === filename
                      ? 'border-accent bg-accent-subtle'
                      : 'border-border bg-surface hover:bg-surface-hover'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <FileCode className={`w-4 h-4 ${activeFile === filename ? 'text-accent' : 'text-text-muted'}`} />
                    <span className="text-sm font-mono text-text">{filename}</span>
                  </div>
                  <span className="text-xs text-text-subtle">{content.split('\n').length} lines</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  )
}
