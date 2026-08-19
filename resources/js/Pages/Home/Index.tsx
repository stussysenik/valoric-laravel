import { Link } from '@inertiajs/react'
import { FolderOpen, GitBranch, Zap, ArrowRight, Sparkles, Database, Code2, Check } from 'lucide-react'
import { PageProps } from '@/Types'

export default function Home({ auth }: PageProps) {
  return (
    <div className="min-h-screen bg-bg">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-bg/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <span className="text-lg font-bold text-text tracking-tight">Valoric</span>
          <div className="flex items-center gap-6">
            <a href="#features" className="text-sm text-text-muted hover:text-text transition-colors">Features</a>
            <a href="#pricing" className="text-sm text-text-muted hover:text-text transition-colors">Pricing</a>
            <Link
              href={auth.user ? route('dashboard') : route('login')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors"
            >
              {auth.user ? 'Dashboard' : 'Get Started'}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden pt-32 pb-24">
        <div className="absolute inset-0 bg-gradient-to-b from-accent-subtle via-transparent to-transparent" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-accent/5 rounded-full blur-[100px]" />

        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-text tracking-tight leading-[1.1] mb-6">
            Drop a schema.<br />
            <span className="text-accent">Get a correct migration.</span>
          </h1>

          <p className="text-lg text-text-muted max-w-2xl mx-auto mb-10 leading-relaxed">
            Paste SQL, Prisma, or JSON Schema. Valoric compiles it into a clean, runnable
            Laravel migration — deterministically, instantly, no signup.
          </p>

          <div className="flex items-center justify-center gap-4">
            <Link
              href={route('editor')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-accent text-white font-medium hover:bg-accent-hover transition-colors shadow-md"
            >
              Open the Editor
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={auth.user ? route('dashboard') : route('login')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-border text-text-muted font-medium hover:bg-surface-hover hover:text-text transition-colors shadow-sm"
            >
              {auth.user ? 'Go to Dashboard' : 'Save to a Project'}
            </Link>
          </div>

          <p className="mt-6 text-xs text-text-subtle">
            Free while in preview. No credit card.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section id="features" className="max-w-5xl mx-auto px-6 py-20">
        <h2 className="text-center text-xs font-semibold text-text-muted uppercase tracking-widest mb-12">
          How Valoric Works
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: FolderOpen, title: '1. Input Your Schema', desc: 'Paste SQL DDL, Prisma schema, JSON Schema, or just describe what you want in plain English.' },
            { icon: Zap, title: '2. Generate Instantly', desc: 'Deterministic pipelines produce perfect code. AI fills in the gaps at Cerebras speed.' },
            { icon: GitBranch, title: '3. Edit & Ship', desc: 'Every line is yours to inspect, edit, and deploy. No black boxes. No lock-in.' },
          ].map((step) => (
            <div key={step.title} className="p-6 rounded-xl border border-border bg-surface shadow-sm hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-accent-subtle flex items-center justify-center mb-4">
                <step.icon className="w-5 h-5 text-accent" />
              </div>
              <h3 className="text-base font-semibold text-text mb-2">{step.title}</h3>
              <p className="text-sm text-text-muted leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Code Example */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <h2 className="text-center text-xs font-semibold text-text-muted uppercase tracking-widest mb-12">
          From Schema to Migration in One Click
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-xl border border-border overflow-hidden shadow-sm">
            <div className="px-4 py-2.5 bg-bg-subtle border-b border-border flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-red-400/70" />
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/70" />
              <div className="w-2.5 h-2.5 rounded-full bg-green-400/70" />
              <span className="text-xs text-text-muted ml-2 font-mono">schema.sql</span>
            </div>
            <pre className="p-4 text-xs font-mono text-text-muted leading-relaxed bg-surface overflow-x-auto">
{`CREATE TABLE products (
  id BIGINT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10,2),
  stock INT DEFAULT 0,
  published_at TIMESTAMP NULL,
  created_at TIMESTAMP
);`}
            </pre>
          </div>
          <div className="rounded-xl border border-border overflow-hidden shadow-sm">
            <div className="px-4 py-2.5 bg-bg-subtle border-b border-border flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-red-400/70" />
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/70" />
              <div className="w-2.5 h-2.5 rounded-full bg-green-400/70" />
              <span className="text-xs text-text-muted ml-2 font-mono">migration.php</span>
            </div>
            <pre className="p-4 text-xs font-mono text-text leading-relaxed bg-surface overflow-x-auto">
{`Schema::create('products', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->decimal('price', 10, 2);
    $table->integer('stock')->nullable()->default(0);
    $table->timestamp('published_at')->nullable();
    $table->timestamps();
});`}
            </pre>
          </div>
        </div>
      </section>

      {/* Features grid */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <h2 className="text-center text-xs font-semibold text-text-muted uppercase tracking-widest mb-12">
          Everything You Need
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { icon: Database, title: 'SQL → Migration', desc: 'Paste CREATE TABLE, get a runnable Laravel migration' },
            { icon: Code2, title: 'Prisma → Laravel', desc: 'Compile a Prisma schema into migrations and models' },
            { icon: Zap, title: 'AI fill-in', desc: 'Describe the gaps in plain English, get code back' },
            { icon: FolderOpen, title: 'Projects', desc: 'Save schemas and builds to a versioned project' },
            { icon: GitBranch, title: 'Deterministic', desc: 'Same schema always yields the same code' },
            { icon: Sparkles, title: 'No lock-in', desc: 'Every line is yours to edit and deploy' },
          ].map((feature) => (
            <div key={feature.title} className="flex items-start gap-3 p-4 rounded-lg border border-border bg-surface">
              <feature.icon className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="text-sm font-medium text-text">{feature.title}</h3>
                <p className="text-xs text-text-muted mt-0.5">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-5xl mx-auto px-6 py-20">
        <h2 className="text-center text-xs font-semibold text-text-muted uppercase tracking-widest mb-12">
          Simple, Transparent Pricing
        </h2>
        <div className="grid md:grid-cols-4 gap-4">
          {[
            { name: 'Free', price: '$0', period: '/mo', features: ['SQL → Migration', '1 project', 'Community support'] },
            { name: 'Pro', price: '$29', period: '/mo', features: ['All pipelines', 'Unlimited projects', 'AI fill-in', 'Email support'], popular: true },
            { name: 'Team', price: '$99', period: '/mo', features: ['10 seats', 'Priority support', 'Team workspaces', 'Versioned builds'] },
          ].map((plan) => (
            <div
              key={plan.name}
              className={`p-5 rounded-xl border ${plan.popular ? 'border-accent bg-accent-subtle shadow-md' : 'border-border bg-surface shadow-sm'}`}
            >
              {plan.popular && (
                <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-accent mb-2">Most Popular</span>
              )}
              <h3 className="text-sm font-semibold text-text mb-1">{plan.name}</h3>
              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-3xl font-bold text-text">{plan.price}</span>
                <span className="text-sm text-text-muted">{plan.period}</span>
              </div>
              <ul className="space-y-2">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-xs text-text-muted">
                    <Check className="w-3.5 h-3.5 text-success" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <div className="p-10 rounded-2xl border border-border bg-gradient-to-br from-accent-subtle to-surface text-center shadow-sm">
          <h2 className="text-2xl font-bold text-text mb-3">Try it with your own schema</h2>
          <p className="text-sm text-text-muted mb-6 max-w-md mx-auto">
            Open the editor, drop a .sql file, and see a migration appear. Free while in preview.
          </p>
          <Link
            href={route('editor')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-accent text-white font-medium hover:bg-accent-hover transition-colors shadow-md"
          >
            Open the Editor
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="max-w-5xl mx-auto px-6 flex items-center justify-between">
          <span className="text-sm font-medium text-text">Valoric</span>
          <div className="flex items-center gap-4 text-xs text-text-muted">
            <span>MIT License</span>
            <span>·</span>
            <span>Built with Laravel + Inertia.js</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
