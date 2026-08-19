import { useState, useRef, useCallback, useEffect } from 'react'
import { Head, Link } from '@inertiajs/react'
import {
  Sparkles,
  Play,
  Square,
  Copy,
  Download,
  Check,
  RotateCcw,
  Code2,
  ChevronRight,
  FileCode,
  Upload,
} from 'lucide-react'
import AppLayout from '@/Layouts/AppLayout'
import { PageProps } from '@/Types'

interface EditorProps extends PageProps {
  projectId?: number
}

const EXAMPLE_PROMPTS = [
  'Generate a Laravel User model with fillable fields, hidden attributes, and a posts() hasMany relationship',
  'Create a migration for a posts table with title, slug, content, published_at, and a foreign key to users',
  'Write a Laravel API controller for CRUD operations on a Product model with validation',
  'Generate a Laravel Form Request class for storing a blog post with title, content, and tags',
]

export default function Editor({ projectId }: EditorProps) {
  const [prompt, setPrompt] = useState('')
  const [output, setOutput] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [copied, setCopied] = useState(false)
  const [tokensGenerated, setTokensGenerated] = useState(0)
  const [startTime, setStartTime] = useState<number | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const outputRef = useRef<HTMLTextAreaElement>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [droppedFile, setDroppedFile] = useState<string | null>(null)

  // Auto-scroll output as tokens stream in
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight
    }
  }, [output])

  // Timer for generation speed
  useEffect(() => {
    if (isGenerating && startTime) {
      timerRef.current = setInterval(() => {
        setElapsed(Date.now() - startTime)
      }, 50)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [isGenerating, startTime])

  const tokensPerSecond = elapsed > 0 ? Math.round((tokensGenerated / elapsed) * 1000) : 0

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim() || isGenerating) return

    setIsGenerating(true)
    setIsComplete(false)
    setOutput('')
    setTokensGenerated(0)
    setStartTime(Date.now())
    setElapsed(0)
    setError(null)

    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          project_id: projectId || null,
        }),
        signal: controller.signal,
      })

      if (!response.ok || !response.body) {
        await response.text()
        setError(`Server error: ${response.status}`)
        setIsGenerating(false)
        return
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const data = line.slice(6)

          try {
            const event = JSON.parse(data)
            if (event.content) {
              setOutput((prev) => prev + event.content)
              setTokensGenerated((t) => t + 1)
            }
            if (event.error) {
              setError(event.error)
            }
          } catch {
            // skip malformed events
          }
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        setError(err.message)
      }
    } finally {
      setIsGenerating(false)
      setIsComplete(true)
      abortControllerRef.current = null
    }
  }, [prompt, isGenerating, projectId])

  const handleStop = useCallback(() => {
    abortControllerRef.current?.abort()
    setIsGenerating(false)
  }, [])

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [output])

  const handleDownload = useCallback(() => {
    const ext = output.includes('<?php') ? 'php' : output.includes('class') ? 'php' : 'txt'
    const blob = new Blob([output], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `generation-${Date.now()}.${ext}`
    a.click()
    URL.revokeObjectURL(url)
  }, [output])

  const handleReset = useCallback(() => {
    setOutput('')
    setIsComplete(false)
    setTokensGenerated(0)
    setElapsed(0)
    setError(null)
  }, [])

  const detectedLanguage = output
    ? output.includes('<?php') ? 'PHP' : output.includes('function') && output.includes('=>') ? 'PHP' : output.includes('import') ? 'TypeScript' : 'Code'
    : null

  const handleExampleClick = useCallback((example: string) => {
    setPrompt(example)
  }, [])

  const detectSourceType = (filename: string): string | null => {
    const ext = filename.split('.').pop()?.toLowerCase()
    if (ext === 'sql') return 'SQL DDL'
    if (ext === 'prisma') return 'Prisma'
    if (ext === 'json') return 'JSON Schema'
    if (ext === 'yaml' || ext === 'yml') return 'OpenAPI'
    return null
  }

  const handleFile = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      setPrompt(content)
      setDroppedFile(file.name)
    }
    reader.readAsText(file)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [handleFile])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
  }, [])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      handleGenerate()
    }
  }, [handleGenerate])

  return (
    <AppLayout>
      <Head title="Open Editor" />
      <div className="max-w-5xl">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-text flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent" />
            Open Editor
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Describe what you need. Watch production Laravel code stream in, line by line.
          </p>
        </div>

        {/* Editor Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Prompt Panel */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-text-muted" />
                <span className="text-sm font-medium text-text">Prompt</span>
              </div>
            </div>
            <div
              className={`relative flex-1 ${dragOver ? 'ring-2 ring-accent ring-offset-2 rounded-lg' : ''}`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              <textarea
                value={prompt}
                onChange={(e) => { setPrompt(e.target.value); setDroppedFile(null) }}
                onKeyDown={handleKeyDown}
                placeholder="Describe what you want to generate... or drag & drop a .sql, .prisma, .json file here"
                className="w-full min-h-[200px] flex-1 p-4 rounded-lg border border-border bg-surface text-text text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-all placeholder:text-text-subtle"
              />
              {dragOver && (
                <div className="absolute inset-0 rounded-lg bg-accent-subtle/80 border-2 border-dashed border-accent flex flex-col items-center justify-center pointer-events-none">
                  <Upload className="w-8 h-8 text-accent mb-2" />
                  <span className="text-sm font-medium text-accent">Drop to load file</span>
                </div>
              )}
            </div>
            {droppedFile && (
              <div className="mt-2 flex items-center gap-2 text-xs text-text-muted">
                <FileCode className="w-3.5 h-3.5 text-accent" />
                <span>Loaded <strong className="text-text">{droppedFile}</strong>{detectSourceType(droppedFile) && ` · ${detectSourceType(droppedFile)}`}</span>
                <button onClick={() => { setDroppedFile(null); setPrompt('') }} className="text-text-subtle hover:text-error">✕</button>
              </div>
            )}
            {/* Example prompts */}
            <div className="mt-3 space-y-1.5">
              {EXAMPLE_PROMPTS.map((example) => (
                <button
                  key={example}
                  onClick={() => handleExampleClick(example)}
                  className="w-full text-left px-3 py-2 rounded-md text-xs text-text-muted hover:text-text hover:bg-surface-hover border border-transparent hover:border-border transition-colors"
                >
                  {example}
                </button>
              ))}
            </div>
            {/* Generate button */}
            <div className="mt-4 flex items-center gap-3">
              {!isGenerating ? (
                <button
                  onClick={handleGenerate}
                  disabled={!prompt.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
                >
                  <Play className="w-4 h-4" fill="currentColor" />
                  Generate
                </button>
              ) : (
                <button
                  onClick={handleStop}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border-2 border-error/30 text-error text-sm font-medium hover:bg-error-subtle transition-all"
                >
                  <Square className="w-3.5 h-3.5" fill="currentColor" />
                  Stop
                </button>
              )}
              <span className="text-xs text-text-subtle">
                ⌘+Enter to generate
              </span>
            </div>
          </div>

          {/* Output Panel */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-text-muted" />
                <span className="text-sm font-medium text-text">Output</span>
                {isComplete && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-success-subtle text-success font-medium">
                    Complete
                  </span>
                )}
                {detectedLanguage && !error && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-bg-subtle text-text-muted font-mono">
                    {detectedLanguage}
                  </span>
                )}
                {isGenerating && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-accent-subtle text-accent font-medium flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                    Generating
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {output && (
                  <>
                    <button
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-text-muted hover:bg-surface-hover hover:text-text transition-colors"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      onClick={handleDownload}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-text-muted hover:bg-surface-hover hover:text-text transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </button>
                    <button
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-text-muted hover:bg-surface-hover hover:text-text transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Clear
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="flex-1 relative">
              <div className={`w-full min-h-[300px] h-full rounded-lg border overflow-hidden flex ${
                error ? 'border-error/30' : 'border-border'
              }`}>
                {/* Line numbers */}
                <div className={`py-4 pl-3 pr-2 text-right select-none bg-bg-subtle border-r border-border font-mono text-xs leading-[1.65] ${
                  error ? 'text-error/50' : 'text-text-subtle'
                }`}>
                  {(error || output ? (error || output) : '1').split('\n').map((_, i) => (
                    <div key={i}>{i + 1}</div>
                  ))}
                </div>
                {/* Code area */}
                <textarea
                  ref={outputRef}
                  value={error || output}
                  onChange={(e) => setOutput(e.target.value)}
                  readOnly={isGenerating}
                  spellCheck={false}
                  placeholder="Generated code will appear here, streaming in real-time..."
                  className={`flex-1 py-4 pr-4 pl-3 bg-surface text-sm font-mono resize-none focus:outline-none leading-[1.65] placeholder:text-text-subtle ${
                    error ? 'text-error' : 'text-text'
                  }`}
                />
              </div>
              {isGenerating && (
                <div className="absolute bottom-3 right-3 flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-border text-xs text-text-muted shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                  {tokensPerSecond} tok/s
                </div>
              )}
            </div>

            {/* Stats bar */}
            {(isGenerating || isComplete) && (
              <div className="mt-3 flex items-center gap-4 text-xs text-text-muted">
                <span>{tokensGenerated} tokens</span>
                <span>{(elapsed / 1000).toFixed(1)}s</span>
                <span>{tokensPerSecond} tok/s</span>
                <span>{output.length} chars</span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-8 p-4 rounded-lg border border-border bg-surface flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent-subtle flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-accent" />
            </div>
            <div>
              <p className="text-sm font-medium text-text">Ready to ship?</p>
              <p className="text-xs text-text-muted">Save generations to a project for versioned builds and team collaboration.</p>
            </div>
          </div>
          <Link
            href={projectId ? route('projects.show', projectId) : route('projects.create')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors"
          >
            {projectId ? 'View Project' : 'Create Project'}
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </AppLayout>
  )
}
