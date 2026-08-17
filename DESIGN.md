# DESIGN.md — Valoric Design System (Laravel + Inertia Edition)

> Every pixel the surface paints is `UI = f(theme, document)` — a token resolved from a named scale, never a literal invented at render time.

---

## 0. The Visual Contract (Face Law, made measurable)

The reference product surface is the **Dashboard**. It is the artifact a stranger sees after signup. Held beside Linear, Vercel, or a Laravel Spark screenshot, a generic web page or a "hacker-terminal demo" **has failed regardless of green gates**. "It's early" is not a defense — the bar applies to what exists today.

A surface is **PRODUCTHUNT READY** only when **all** of these are true:

1. **No dead space.** Every region renders intentional content. Empty states are *designed* — a real canvas, a sample document, a rendered example — never a literal absence.
2. **Accent restraint.** One signature accent, used for *active state* and *primary action* only. If the accent appears on more than ~15% of visible edges, it's decoration, not signal.
3. **Depth and layering.** Panels separate through shadow, gradient, and z-layering — not flat fills.
4. **Every CTA does something real.** A button that fails inline is a visual defect and a trust defect.
5. **Typographic hierarchy is legible at a glance.** Display, heading, body, label, caption are visually distinct in size *and* weight.
6. **State transitions move.** Hover, focus, active, loading animate through the motion scale.
7. **The canvas is the hero.** In a generative product, the thing being generated is the visual center.

`NOT PROVEN: visual quality` stays on every surface until a human signs off on the face.

---

## 1. Design Tokens (The Seam)

Closed sets. A new token is a decision, not a convenience. Values are exact.

### 1.1 Color — Neutral Base + One Accent

Implemented as CSS custom properties in `resources/css/app.css`, consumed by Tailwind via `@theme`.

| Token | Dark Value | Light Value | Usage |
|---|---|---|---|
| `color-bg` | `#0E0E10` | `#FFFFFF` | Canvas background |
| `color-surface` | `#17171C` | `#F7F7F8` | Panels, cards, sidebars |
| `color-surface-2` | `#1F1F26` | `#E5E5E8` | Raised controls, inputs |
| `color-border` | `#2C2C35` | `#D4D4D9` | Hairlines, dividers |
| `color-border-strong` | `#3A3A45` | `#C2C2CC` | Focus rings, drag rails |
| `color-text` | `#EDEDF0` | `#111118` | Primary text |
| `color-text-dim` | `#9A9AA6` | `#575766` | Secondary text |
| `color-text-faint` | `#63636E` | `#8E8E99` | Tertiary, placeholders |
| `color-accent` | `#5C7CFF` | `#5C7CFF` | Primary actions |
| `color-accent-hover` | `#7192FF` | `#4665E0` | Hover on accent |
| `color-accent-pressed` | `#4665E0` | `#2C4299` | Pressed on accent |
| `color-danger` | `#FF5C5C` | `#E53935` | Destructive only |

**Tailwind mapping** (in `tailwind.config.js` or CSS `@theme`):

```css
@theme {
  --color-bg: light-dark(#FFFFFF, #0E0E10);
  --color-surface: light-dark(#F7F7F8, #17171C);
  --color-surface-2: light-dark(#E5E5E8, #1F1F26);
  --color-border: light-dark(#D4D4D9, #2C2C35);
  --color-border-strong: light-dark(#C2C2CC, #3A3A45);
  --color-text: light-dark(#111118, #EDEDF0);
  --color-text-dim: light-dark(#575766, #9A9AA6);
  --color-text-faint: light-dark(#8E8E99, #63636E);
  --color-accent: #5C7CFF;
  --color-accent-hover: light-dark(#4665E0, #7192FF);
  --color-accent-pressed: light-dark(#2C4299, #4665E0);
  --color-danger: light-dark(#E53935, #FF5C5C);
}
```

### 1.2 Typography — Strict Integer PX

Weights: 400 default, 500 labels, 600 titles. Font: Inter (body), JetBrains Mono (code).

| Token | PX | Line-height | Weight | Usage |
|---|---|---|---|---|
| `type-display` | 28 | 34 | 600 | Page titles |
| `type-title` | 20 | 26 | 600 | Section titles |
| `type-heading` | 15 | 20 | 500 | Subheadings |
| `type-body` | 13 | 18 | 400 | Body text |
| `type-label` | 12 | 16 | 500 | Labels, buttons |
| `type-caption` | 11 | 14 | 400 | Captions, metadata |

```css
@theme {
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;

  --text-display: 1.75rem;    /* 28px */
  --text-title: 1.25rem;      /* 20px */
  --text-heading: 0.9375rem;  /* 15px */
  --text-body: 0.8125rem;     /* 13px */
  --text-label: 0.75rem;      /* 12px */
  --text-caption: 0.6875rem;  /* 11px */
}
```

### 1.3 Spacing — Strict 8-Point Grid (Extended)

Values: `2, 4, 8, 12, 16, 24, 32, 48, 64`

```css
@theme {
  --spacing-0-5: 0.125rem;  /* 2px */
  --spacing-1: 0.25rem;     /* 4px */
  --spacing-2: 0.5rem;      /* 8px */
  --spacing-3: 0.75rem;     /* 12px */
  --spacing-4: 1rem;        /* 16px */
  --spacing-6: 1.5rem;      /* 24px */
  --spacing-8: 2rem;        /* 32px */
  --spacing-12: 3rem;       /* 48px */
  --spacing-16: 4rem;       /* 64px */
}
```

### 1.4 Radius

| Token | PX | Usage |
|---|---|---|
| `radius-control` | 2 | Inputs, small tags |
| `radius-card` | 4 | Standard components |
| `radius-panel` | 6 | Modal interior, floating docks |
| `radius-dialog` | 8 | Large overlays |
| `radius-pill` | 999 | Primary buttons, chips |

### 1.5 Motion — Precise MS Durations

Expressions: linear, ease, ease-out, ease-in.

| Token | MS | Usage |
|---|---|---|
| `motion-instant` | 0 | Immediate state changes |
| `motion-fast` | 90 | Hover, focus transitions |
| `motion-base` | 150 | Default transitions |
| `motion-slow` | 240 | Panel open/close |
| `motion-deliberate` | 360 | Page transitions, complex |

---

## 2. Layout Architecture

### 2.1 The Two Doorways

Every page in Valoric implements the **Two Doorways** paradigm:

**Doorway 1: The Visual Canvas** — Where the user interacts visually (prompt input, live preview, code output).

**Doorway 2: The Structural Devtools** — Where the user inspects the underlying IR (document tree, pipeline graph, raw code, stats).

### 2.2 App Shell Layout

```
┌─────────────────────────────────────────────────────┐
│ Top Bar: Logo | Search | Notifications | User Menu  │
├──────────┬──────────────────────────────────────────┤
│          │                                          │
│ Sidebar  │  Main Content Area                       │
│          │                                          │
│ - Dash   │  (Inertia page content)                  │
│ - Proj   │                                          │
│ - Store  │                                          │
│ - Docs   │                                          │
│          │                                          │
├──────────┴──────────────────────────────────────────┤
│ Bottom Bar (optional): Status | Sync | Credits      │
└─────────────────────────────────────────────────────┘
```

### 2.3 Project Page Layout

```
┌─────────────────────────────────────────────────────┐
│ Project Header: Name | Pipeline Select | Generate   │
├────────────────────────┬────────────────────────────┤
│                        │                            │
│  Source Input          │  Build Output              │
│  (textarea/prompt)     │  (code preview + download) │
│                        │                            │
├────────────────────────┴────────────────────────────┤
│ Build History | Stats | Actions                     │
└─────────────────────────────────────────────────────┘
```

---

## 3. Component Library (shadcn/ui + Custom)

Built on shadcn/ui primitives, themed with our tokens.

### 3.1 Core Components

| Component | shadcn Base | Customization |
|---|---|---|
| `Button` | button | Token-radius pill, accent variants |
| `Input` | input | Token-radius control, dark focus ring |
| `Card` | card | Token-radius card, surface bg |
| `Dialog` | dialog | Token-radius dialog, backdrop blur |
| `Tabs` | tabs | Underline style, accent indicator |
| `Badge` | badge | Surface-2 bg, text-dim |
| `Tooltip` | tooltip | Dark bg, text, fast motion |
| `Dropdown` | dropdown-menu | Panel radius, border hairline |

### 3.2 Custom Components

| Component | Purpose | Location |
|---|---|---|
| `CodeBlock` | Syntax-highlighted code display | `Components/CodeBlock.tsx` |
| `PipelineNode` | Visual pipeline node | `Components/Pipeline/Node.tsx` |
| `BuildCard` | Build artifact card | `Components/Builds/Card.tsx` |
| `GenerationForm` | AI prompt input form | `Components/Generations/Form.tsx` |
| `StatsPanel` | Build/generation stats | `Components/Stats/Panel.tsx` |
| `EmptyState` | Designed empty states | `Components/UI/EmptyState.tsx` |
| `ProgressRing` | Generation progress | `Components/UI/ProgressRing.tsx` |
| `ThemeToggle` | Dark/light switch | `Components/UI/ThemeToggle.tsx` |

### 3.3 Layout Components

| Component | Purpose | Location |
|---|---|---|
| `AppLayout` | Main app shell (sidebar + top bar) | `Layouts/AppLayout.tsx` |
| `AuthLayout` | Minimal layout for auth pages | `Layouts/AuthLayout.tsx` |
| `ProjectLayout` | Project-specific sub-layout | `Layouts/ProjectLayout.tsx` |

---

## 4. Theme System

Dark-first. Light mode via Tailwind `dark:` variant driven by a `theme` cookie/localStorage.

```tsx
// resources/js/Hooks/useTheme.ts
export function useTheme() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')

  const toggle = () => {
    setTheme(t => t === 'dark' ? 'light' : 'dark')
    document.documentElement.classList.toggle('dark')
  }

  return { theme, toggle, isDark: theme === 'dark' }
}
```

---

## 5. Responsive Contract

Every page must be readable and operable at:
- **Mobile**: 320px (small phone)
- **Tablet**: 768px (iPad portrait)
- **Desktop**: 1440px (laptop)

Sidebar collapses to icon bar at < 1024px. Bottom nav replaces sidebar at < 768px.

---

## 6. Anti-Rules (Defects)

1. **No hex literals in CSS/Tailwind.** Use tokens only. `bg-[#17171C]` is a defect; `bg-surface` is correct.
2. **No px literals in components.** Use spacing tokens. `p-[13px]` is a defect; `p-3.5` or a token is correct.
3. **No raw fetch in pages.** Use Inertia visits or axios via the `lib/api.ts` wrapper.
4. **No business logic in components.** Components dispatch intents; services execute.
5. **No direct Eloquent in controllers.** Use Services or Actions.
6. **No `dd()`, `dump()`, `var_dump()` in production code.** Use logging.

---

## 7. Implementation Notes

- All React components are **client-side** (Inertia). No SSR complexity.
- The Blade layer is one file: `resources/views/app.blade.php` — it bootstraps Inertia.
- Tailwind CSS v4 with `@theme` for token definition.
- shadcn/ui components copied to `resources/js/Components/ui/` and themed.
- Icon set: Lucide React (tree-shakeable, consistent).
- Animation: Tailwind transitions + Framer Motion for complex orchestration.
