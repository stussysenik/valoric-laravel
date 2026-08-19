import { useState, useRef, useCallback } from 'react'
import { Head } from '@inertiajs/react'
import {
  Sparkles,
  Upload,
  FileCode,
  Copy,
  Download,
  Check,
  X,
  Code2,
  Zap,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import AppLayout from '@/Layouts/AppLayout'
import { PageProps } from '@/Types'

type CompileType = 'sql-ddl' | 'prisma' | 'json-schema'
type Mode = 'schema' | 'ai'

const ACCEPTED: Record<string, CompileType> = {
  sql: 'sql-ddl',
  prisma: 'prisma',
  json: 'json-schema',
}

const TYPE_LABELS: Record<CompileType, string> = {
  'sql-ddl': 'SQL DDL',
  'prisma': 'Prisma',
  'json-schema': 'JSON Schema',
}

interface CompileResult {
  code: Record<string, string>
  format: string
  filename: string
  stats: { files: number; tables: number; lines: number }
}

interface EditorProps extends PageProps {
  projectId?: number
}

export default function Editor({ projectId }: EditorProps) {
  const [mode, setMode] = useState<Mode>('schema')

  return (
    <AppLayout>
      <Head title="Editor" />
      <div className="max-w-6xl">
        <header className="mb-6">
          <h1 className="text-xl font-semibold text-text flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent" />
            Schema to Code
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Drop a schema file. Get a correct Laravel migration. No signup, no friction.
          </p>
        </header>

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-bg-subtle border border-border mb-5">
          <ModeButton active={mode === 'schema'} onClick={() => setMode('schema')}>
            <Upload className="w-3.5 h-3.5" /> Schema file
          </ModeButton>
          <ModeButton active={mode === 'ai'} onClick={() => setMode('ai')}>
            <Zap className="w-3.5 h-3.5" /> Describe (AI)
          </ModeButton>
        </div>

        {mode === 'schema' ? <SchemaPanel projectId={projectId} /> : <AiPanel projectId={projectId} />}
      </div>
    </AppLayout>
  )
}

function ModeButton({ active, onClick, children }: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
        active
          ? 'bg-surface text-text shadow-sm'
          : 'text-text-muted hover:text-text'
      }`}
    >
      {children}
    </button>
  )
}

function SchemaPanel({ projectId }: { projectId?: number }) {
  const [type, setType] = useState<CompileType>('sql-ddl')
  const [content, setContent] = useState('')
  const [fileName, setFileName] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [compiling, setCompiling] = useState(false)
  const [result, setResult] = useState<CompileResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showPaste, setShowPaste] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const detectType = useCallback((name: string): CompileType => {
    const ext = name.split('.').pop()?.toLowerCase() ?? ''
    return ACCEPTED[ext] ?? 'sql-ddl'
  }, [])

  const compile = useCallback(async (text: string, compileType: CompileType) => {
    setCompiling(true)
    setError(null)
    try {
      const res = await fetch('/api/compile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: compileType, content: text, project_id: projectId ?? null }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.message ?? `Compile failed (${res.status})`)
      }
      setResult(await res.json())
    } catch (e: any) {
      setError(e.message)
      setResult(null)
    } finally {
      setCompiling(false)
    }
  }, [projectId])

  const readFile = useCallback((file: File) => {
    setError(null)
    setResult(null)
    setFileName(file.name)
    setShowPaste(false)
    const detected = detectType(file.name)
    setType(detected)
    const reader = new FileReader()
    reader.onload = () => {
      const text = reader.result as string
      setContent(text)
      setSubmitted(true)
      compile(text, detected)
    }
    reader.readAsText(file)
  }, [detectType, compile])

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) readFile(file)
  }, [readFile])

  const handleCompilePasted = useCallback(() => {
    if (content.trim()) {
      setSubmitted(true)
      compile(content, type)
    }
  }, [content, type, compile])

  const reset = useCallback(() => {
    setContent('')
    setFileName(null)
    setResult(null)
    setError(null)
    setSubmitted(false)
    setShowPaste(false)
  }, [])

  const codeString = result ? Object.values(result.code).join('\n') : ''

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Input */}
      <div className="flex flex-col">
        {!submitted ? (
          <>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => fileRef.current?.click()}
            className={`flex-1 min-h-[280px] flex flex-col items-center justify-center rounded-xl border-2 border-dashed cursor-pointer transition-all ${
              dragging
                ? 'border-accent bg-accent-subtle scale-[1.01]'
                : 'border-border hover:border-border-strong hover:bg-bg-subtle'
            }`}
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-colors ${
              dragging ? 'bg-accent-subtle text-accent' : 'bg-bg-subtle text-text-muted'
            }`}>
              <Upload className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-text">
              {dragging ? 'Drop it' : 'Drop a .sql, .prisma, or .json file'}
            </p>
            <p className="text-xs text-text-subtle mt-1">or click to browse</p>
            <input
              ref={fileRef}
              type="file"
              accept=".sql,.prisma,.json"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && readFile(e.target.files[0])}
            />
          </div>
          {showPaste ? (
            <div className="mt-3">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste your schema here..."
                rows={5}
                className="w-full p-3 rounded-lg border border-border bg-surface text-text text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-all"
              />
              <div className="mt-2 flex items-center gap-3">
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as CompileType)}
                  className="px-3 py-2 rounded-lg border border-border bg-bg text-text text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <option value="sql-ddl">SQL DDL</option>
                  <option value="prisma">Prisma</option>
                  <option value="json-schema">JSON Schema</option>
                </select>
                <button
                  onClick={handleCompilePasted}
                  disabled={compiling || !content.trim()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  {compiling ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                  Compile
                </button>
                <button onClick={() => setShowPaste(false)} className="text-xs text-text-subtle hover:text-text">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowPaste(true)}
              className="mt-3 text-xs text-text-subtle hover:text-accent transition-colors"
            >
              Or paste your schema
            </button>
          )}
          </>
        ) : (
          <div className="flex flex-col flex-1">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 min-w-0">
                <FileCode className="w-4 h-4 text-accent flex-shrink-0" />
                <span className="text-sm font-medium text-text truncate">{fileName ?? 'Pasted schema'}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-accent-subtle text-accent font-medium">
                  {TYPE_LABELS[type]}
                </span>
              </div>
              <button onClick={reset} className="p-1.5 rounded-md text-text-muted hover:text-text hover:bg-surface-hover transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <textarea
              value={content}
              onChange={(e) => { setContent(e.target.value); setResult(null) }}
              placeholder="Or paste your schema here..."
              className="flex-1 min-h-[200px] w-full p-4 rounded-lg border border-border bg-surface text-text text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-all"
            />

            <div className="mt-3 flex items-center gap-3">
              <select
                value={type}
                onChange={(e) => setType(e.target.value as CompileType)}
                className="px-3 py-2 rounded-lg border border-border bg-bg text-text text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="sql-ddl">SQL DDL</option>
                <option value="prisma">Prisma</option>
                <option value="json-schema">JSON Schema</option>
              </select>
              <button
                onClick={handleCompilePasted}
                disabled={compiling || !content.trim()}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                {compiling ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                {compiling ? 'Compiling' : 'Compile'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Output */}
      <div className="flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4 text-text-muted" />
            <span className="text-sm font-medium text-text">Output</span>
            {result && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-success-subtle text-success font-medium">
                {result.stats.files} file{result.stats.files > 1 ? 's' : ''}
              </span>
            )}
          </div>
          {codeString && (
            <div className="flex items-center gap-1">
              <CopyButton text={codeString} />
              <DownloadButton text={codeString} filename={result?.filename ?? 'migration.php'} />
            </div>
          )}
        </div>

        <div className={`flex-1 rounded-lg border overflow-hidden ${
          error ? 'border-error/30' : 'border-border'
        }`}>
          {error ? (
            <div className="flex items-start gap-3 p-4">
              <AlertCircle className="w-4 h-4 text-error mt-0.5 flex-shrink-0" />
              <p className="text-sm text-error">{error}</p>
            </div>
          ) : codeString ? (
            <CodeView code={codeString} />
          ) : (
            <div className="flex flex-col items-center justify-center h-full min-h-[280px] text-text-subtle">
              <Code2 className="w-8 h-8 mb-2 opacity-40" />
              <p className="text-sm">Generated code appears here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function AiPanel({ projectId }: { projectId?: number }) {
  const [prompt, setPrompt] = useState('')
  const [output, setOutput] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const generate = useCallback(async () => {
    if (!prompt.trim() || isGenerating) return
    setIsGenerating(true)
    setOutput('')
    setError(null)
    const controller = new AbortController()
    abortRef.current = controller
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
        body: JSON.stringify({ prompt: prompt.trim(), project_id: projectId ?? null }),
        signal: controller.signal,
      })
      if (!res.ok || !res.body) {
        throw new Error(`Server error (${res.status})`)
      }
      const reader = res.body.getReader()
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
          try {
            const event = JSON.parse(line.slice(6))
            if (event.content) setOutput((p) => p + event.content)
            if (event.error) setError(event.error)
          } catch { /* skip */ }
        }
      }
    } catch (e: any) {
      if (e.name !== 'AbortError') setError(e.message)
    } finally {
      setIsGenerating(false)
      abortRef.current = null
    }
  }, [prompt, isGenerating, projectId])

  const stop = useCallback(() => abortRef.current?.abort(), [])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="flex flex-col">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe what to generate… e.g. 'Create a Laravel migration for a blog posts table'"
          className="flex-1 min-h-[200px] w-full p-4 rounded-lg border border-border bg-surface text-text text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-all"
        />
        <div className="mt-3 flex items-center gap-3">
          {!isGenerating ? (
            <button
              onClick={generate}
              disabled={!prompt.trim()}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <Sparkles className="w-4 h-4" />
              Generate
            </button>
          ) : (
            <button
              onClick={stop}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg border-2 border-error/30 text-error text-sm font-medium hover:bg-error-subtle transition-all"
            >
              <span className="w-3.5 h-3.5 bg-error rounded-sm" />
              Stop
            </button>
          )}
          <span className="text-xs text-text-subtle">⌘+Enter</span>
        </div>
      </div>
      <div className="flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-text">Output</span>
          {output && <CopyButton text={output} />}
        </div>
        <div className={`flex-1 rounded-lg border overflow-hidden ${error ? 'border-error/30' : 'border-border'}`}>
          {error ? (
            <div className="flex items-start gap-3 p-4">
              <AlertCircle className="w-4 h-4 text-error mt-0.5 flex-shrink-0" />
              <p className="text-sm text-error">{error}</p>
            </div>
          ) : output ? (
            <CodeView code={output} />
          ) : (
            <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-text-subtle">
              <Sparkles className="w-8 h-8 mb-2 opacity-40" />
              <p className="text-sm">AI output appears here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function CodeView({ code }: { code: string }) {
  const lines = code.split('\n')
  return (
    <div className="overflow-auto max-h-[600px] bg-surface">
      <pre className="p-4 text-sm font-mono text-text leading-relaxed">
        {lines.map((line, i) => (
          <div key={i} className="flex hover:bg-bg-subtle">
            <span className="inline-block w-8 text-right mr-4 text-text-subtle select-none flex-shrink-0">
              {i + 1}
            </span>
            <span className="flex-1 whitespace-pre-wrap break-words">{line}</span>
          </div>
        ))}
      </pre>
    </div>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = useCallback(async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }, [text])
  return (
    <button
      onClick={copy}
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-text-muted hover:bg-surface-hover hover:text-text transition-colors"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  )
}

function DownloadButton({ text, filename }: { text: string; filename: string }) {
  const download = useCallback(() => {
    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }, [text, filename])
  return (
    <button
      onClick={download}
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-text-muted hover:bg-surface-hover hover:text-text transition-colors"
    >
      <Download className="w-3.5 h-3.5" />
      Download
    </button>
  )
}
