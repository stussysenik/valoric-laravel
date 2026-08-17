import { useState, useRef, useCallback, useEffect } from 'react'
import { Head, Link, router } from '@inertiajs/react'
import {
  Sparkles,
  Play,
  Square,
  Copy,
  Download,
  Check,
  RotateCcw,
  Code2,
  Zap,
  ChevronRight,
  FileCode,
  Terminal,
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

export default function Editor({ auth, projectId }: EditorProps) {
  const [prompt, setPrompt] = useState('')
  const [output, setOutput] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [copied, setCopied] = useState(false)
  const [tokensGenerated, setTokensGenerated] = useState(0)
  const [startTime, setStartTime] = useState<number | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const abortControllerRef = useRef<AbortController | null>(null)
  const outputRef = useRef<HTMLTextAreaElement>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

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

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim() || isGenerating) return

    setIsGenerating(true)
    setIsComplete(false)
    setOutput('')
    setTokensGenerated(0)
    setStartTime(Date.now())
    setElapsed(0)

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
        const text = await response.text()
        setOutput(`Error: ${response.status} — ${text}`)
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
          } catch {
            // skip malformed events
          }
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        setOutput(`Error: ${err.message}`)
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
    const blob = new Blob([output], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `generation-${Date.now()}.php`
    a.click()
    URL.revokeObjectURL(url)
  }, [output])

  const handleReset = useCallback(() => {
    setOutput('')
    setIsComplete(false)
    setTokensGenerated(0)
    setElapsed(0)
  }, [])

  const handleExampleClick = useCallback((example: string) => {
    setPrompt(example)
  }, [])

  const tokensPerSecond = elapsed > 0 ? ((tokensGenerated / elapsed) * 1000).toFixed(1) : '0'

  return (
    <AppLayout>
      <Head title="Open Editor" />
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-text flex items-center gap-2">
              <Code2 className="w-5 h-5 text-accent" />
              Open Editor
            </h1>
            <p className="text-sm text-text-muted mt-1">
              Generate production-ready Laravel code at the speed of Cerebras inference
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <Zap className="w-3.5 h-3.5 text-yellow-500" />
            <span>Cerebras · llama3.1-8b</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Panel */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-3">
              <Terminal className="w-4 h-4 text-text-muted" />
              <span className="text-sm font-medium text-text">Prompt</span>
            </div>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe what you want to generate... e.g., 'Generate a Laravel User model with relationships and validation'"
              className="flex-1 min-h-[200px] p-4 rounded-lg border border-border bg-surface text-text text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all placeholder:text-text-muted/50"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  handleGenerate()
                }
              }}
            />

            {/* Example prompts */}
            <div className="mt-3">
              <p className="text-xs text-text-muted mb-2">Try an example:</p>
              <div className="flex flex-wrap gap-2">
                {EXAMPLE_PROMPTS.map((example, i) => (
                  <button
                    key={i}
                    onClick={() => handleExampleClick(example)}
                    className="text-xs px-2.5 py-1.5 rounded-md border border-border bg-surface text-text-muted hover:bg-surface-hover hover:text-text transition-colors text-left"
                  >
                    {example.slice(0, 50)}...
                  </button>
                ))}
              </div>
            </div>

            {/* Generate button */}
            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={handleGenerate}
                disabled={!prompt.trim() || isGenerating}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isGenerating ? (
                  <>
                    <Square className="w-4 h-4" fill="currentColor" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" fill="currentColor" />
                    Generate
                  </>
                )}
              </button>
              {isGenerating && (
                <button
                  onClick={handleStop}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-red-500/30 text-red-400 text-sm font-medium hover:bg-red-500/10 transition-all"
                >
                  <Square className="w-3.5 h-3.5" fill="currentColor" />
                  Stop
                </button>
              )}
              <span className="text-xs text-text-muted">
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
                  <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/10 text-green-400">
                    Complete
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {output && (
                  <>
                    <button
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-text-muted hover:bg-surface-hover hover:text-text transition-colors"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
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
              <textarea
                ref={outputRef}
                value={output}
                onChange={(e) => setOutput(e.target.value)}
                readOnly={isGenerating}
                placeholder="Generated code will appear here, streaming in real-time..."
                className="w-full min-h-[300px] h-full p-4 rounded-lg border border-border bg-[#0d0d14] text-green-300 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all placeholder:text-text-muted/30"
              />
              {isGenerating && (
                <div className="absolute bottom-3 right-3 flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface/90 border border-border text-xs text-text-muted">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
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
        <div className="mt-8 p-4 rounded-lg border border-border bg-surface flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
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
