import { Head } from '@inertiajs/react'
import { Sparkles, Zap, Code2, Package, CreditCard, ArrowRight } from 'lucide-react'
import AppLayout from '@/Layouts/AppLayout'
import { PageProps } from '@/Types'

interface Product {
  id: number
  type: 'pipeline' | 'template' | 'credit-pack'
  name: string
  description: string
  price_cents: number
  credits: number | null
  pipeline: {
    name: string
    description: string
    free: boolean
  } | null
}

interface MarketplaceProps extends PageProps {
  products: Product[]
}

function formatPrice(cents: number): string {
  if (cents === 0) return 'Free'
  return `$${(cents / 100).toFixed(0)}`
}

function typeIcon(type: string) {
  switch (type) {
    case 'pipeline': return <Zap className="w-4 h-4" />
    case 'template': return <Code2 className="w-4 h-4" />
    case 'credit-pack': return <CreditCard className="w-4 h-4" />
    default: return <Package className="w-4 h-4" />
  }
}

export default function Marketplace({ products }: MarketplaceProps) {
  const pipelines = products.filter((p) => p.type === 'pipeline')
  const templates = products.filter((p) => p.type === 'template')
  const credits = products.filter((p) => p.type === 'credit-pack')

  return (
    <AppLayout>
      <Head title="Marketplace" />
      <div className="max-w-5xl">
        <div className="mb-8">
          <h1 className="text-xl font-semibold text-text flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent" />
            Marketplace
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Pipelines, templates, and credit packs to supercharge your workflow.
          </p>
        </div>

        {/* Pipelines */}
        {pipelines.length > 0 && (
          <div className="mb-10">
            <h2 className="text-xs font-semibold text-text-muted uppercase tracking-widest mb-4">Pipelines</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {pipelines.map((product) => (
                <div
                  key={product.id}
                  className="p-5 rounded-xl border border-border bg-surface hover:border-accent/30 hover:shadow-md transition-all group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-9 h-9 rounded-lg bg-accent-subtle flex items-center justify-center text-accent">
                      {typeIcon(product.type)}
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                      product.price_cents === 0
                        ? 'bg-success-subtle text-success'
                        : 'bg-accent-subtle text-accent'
                    }`}>
                      {formatPrice(product.price_cents)}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-text mb-1">{product.name}</h3>
                  <p className="text-xs text-text-muted leading-relaxed mb-4">
                    {product.description}
                  </p>
                  <button className="inline-flex items-center gap-1.5 text-xs font-medium text-accent group-hover:gap-2.5 transition-all">
                    {product.price_cents === 0 ? 'Use Pipeline' : 'Purchase'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Templates */}
        {templates.length > 0 && (
          <div className="mb-10">
            <h2 className="text-xs font-semibold text-text-muted uppercase tracking-widest mb-4">Templates</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {templates.map((product) => (
                <div
                  key={product.id}
                  className="p-5 rounded-xl border border-border bg-surface hover:border-accent/30 hover:shadow-md transition-all group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-9 h-9 rounded-lg bg-accent-subtle flex items-center justify-center text-accent">
                      {typeIcon(product.type)}
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-accent-subtle text-accent">
                      {formatPrice(product.price_cents)}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-text mb-1">{product.name}</h3>
                  <p className="text-xs text-text-muted leading-relaxed mb-4">
                    {product.description}
                  </p>
                  <button className="inline-flex items-center gap-1.5 text-xs font-medium text-accent group-hover:gap-2.5 transition-all">
                    View Details
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Credit Packs */}
        {credits.length > 0 && (
          <div>
            <h2 className="text-xs font-semibold text-text-muted uppercase tracking-widest mb-4">Credit Packs</h2>
            <div className="grid md:grid-cols-3 gap-4">
              {credits.map((product) => (
                <div
                  key={product.id}
                  className="p-5 rounded-xl border border-border bg-surface hover:border-accent/30 hover:shadow-md transition-all text-center"
                >
                  <div className="w-9 h-9 rounded-lg bg-accent-subtle flex items-center justify-center text-accent mx-auto mb-3">
                    {typeIcon(product.type)}
                  </div>
                  <h3 className="text-sm font-semibold text-text mb-1">{product.name}</h3>
                  <p className="text-xs text-text-muted mb-3">{product.credits?.toLocaleString()} credits</p>
                  <span className="text-lg font-bold text-text">{formatPrice(product.price_cents)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  )
}
