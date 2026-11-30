import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle, Calculator, CheckCircle2, ExternalLink, FlaskConical, Megaphone, Rocket, Search, Telescope,
  type LucideIcon,
} from 'lucide-react'
import { loadData, useData, type Application, type AppHorizon, type AppStage } from '../lib/data'

export const HORIZONS: Record<AppHorizon, { label: string; blurb: string }> = {
  today: {
    label: 'Real today',
    blurb: 'Run on real quantum hardware. Very few have beaten the best classical methods.',
  },
  soon: {
    label: 'Coming soon',
    blurb: 'Forecasts for the next few years, and what each is waiting on.',
  },
  hard: {
    label: 'Still hard to reach',
    blurb: 'Uses that need large, error-corrected machines, with published resource estimates.',
  },
}

const STAGES: Record<AppStage, { label: string; blurb: string; icon: LucideIcon; tone: string }> = {
  advantage: {
    label: 'Beat classical',
    blurb: 'A peer-reviewed result that classical computers could not match when it was published.',
    icon: CheckCircle2,
    tone: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  pilot: {
    label: 'Pilot',
    blurb: 'A named company ran a real problem on quantum hardware, but no edge over the best classical methods was shown.',
    icon: FlaskConical,
    tone: 'bg-brand-50 text-brand-800 border-brand-200',
  },
  claimed: {
    label: 'Claimed',
    blurb: 'Announced as a speedup or advantage, but unconfirmed, disputed, or since matched by classical computers.',
    icon: Megaphone,
    tone: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  forecast: {
    label: 'Forecast',
    blurb: 'A prediction, not a result.',
    icon: Telescope,
    tone: 'bg-violet-50 text-violet-800 border-violet-200',
  },
  estimate: {
    label: 'Estimate',
    blurb: 'Resources a published paper says the job would need.',
    icon: Calculator,
    tone: 'bg-gray-100 text-gray-700 border-gray-200',
  },
}

function StageBadge({ stage }: { stage: AppStage }) {
  const s = STAGES[stage]
  const Icon = s.icon
  return (
    <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border whitespace-nowrap ${s.tone}`}>
      <Icon className="w-3.5 h-3.5" /> {s.label}
    </span>
  )
}

function Row({ a }: { a: Application }) {
  const meta = [a.who, a.date ? a.date.slice(0, 4) : null, a.field].filter(Boolean).join(' · ')
  return (
    <article className="p-3 sm:p-4 space-y-2">
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-gray-900">{a.title}</h3>
          <p className="text-xs text-gray-500">{meta}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <StageBadge stage={a.stage} />
          {a.challenged && (
            <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border whitespace-nowrap bg-rose-50 text-rose-800 border-rose-200">
              <AlertTriangle className="w-3.5 h-3.5" /> Challenged
            </span>
          )}
        </div>
      </div>

      <p className="text-sm text-gray-700">{a.shown}</p>

      {a.resources && (
        <p className="text-sm text-gray-700">
          <span className="font-medium text-gray-900">Estimated need: </span>
          <span className="font-mono text-[0.8rem]">{a.resources}</span>
        </p>
      )}
      {a.waiting_on && (
        <p className="text-sm text-gray-700"><span className="font-medium text-gray-900">Waiting on: </span>{a.waiting_on}</p>
      )}
      {a.forecast_by && (
        <p className="text-xs text-gray-500">Forecast by {a.forecast_by}</p>
      )}

      {a.challenged && (
        <div className="text-xs text-gray-700 border-l-2 border-rose-300 pl-2.5">
          <span className="font-medium text-rose-800">Challenge: </span>{a.challenge}
          {a.challenge_url && (
            <> <a href={a.challenge_url} target="_blank" rel="noopener noreferrer" className="text-brand-700 hover:text-brand-800 inline-flex items-center gap-0.5">
              {a.challenge_source || 'Source'} <ExternalLink className="w-3 h-3" />
            </a></>
          )}
        </div>
      )}

      {a.note && <p className="text-xs text-gray-500">{a.note}</p>}
      {!a.confirmed && <p className="text-xs text-amber-700">Not fully confirmed from the source yet.</p>}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        <a href={a.source_url} target="_blank" rel="noopener noreferrer" className="text-brand-700 hover:text-brand-800 inline-flex items-center gap-1">
          {a.source_name} <ExternalLink className="w-3 h-3" />
        </a>
        {a.extra_url && (
          <a href={a.extra_url} target="_blank" rel="noopener noreferrer" className="text-brand-700 hover:text-brand-800 inline-flex items-center gap-1">
            {a.extra_source || 'More'} <ExternalLink className="w-3 h-3" />
          </a>
        )}
        {a.companies.map(slug => (
          <Link key={slug} to={`/companies/${slug}`} className="text-gray-500 hover:text-brand-700">Company profile</Link>
        )).slice(0, 1)}
      </div>
    </article>
  )
}

export default function Applications() {
  const { data, error } = useData(() => loadData<Application[]>('applications.json'))
  const [horizon, setHorizon] = useState<AppHorizon>('today')
  const [field, setField] = useState('')
  const [q, setQ] = useState('')

  if (error) return <p className="text-center text-gray-500 py-12">{error}</p>
  if (!data) return <p className="text-center text-gray-500 py-12">Loading…</p>

  const needle = q.trim().toLowerCase()
  const inHorizon = data.filter(a => a.horizon === horizon)
  const shown = inHorizon.filter(a =>
    (!field || a.field === field) &&
    (!needle || [a.title, a.who, a.shown, a.field].some(t => t.toLowerCase().includes(needle))))
  const fields = [...new Set(data.map(a => a.field))].sort()
  const stages = (Object.keys(STAGES) as AppStage[]).filter(s => inHorizon.some(a => a.stage === s))
  const selectClass = 'bg-gray-100 border border-gray-300 rounded-lg px-3 py-1.5 text-sm text-gray-900 focus:outline-none focus:border-brand-500'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Applications</h1>
        <p className="text-gray-500 text-sm max-w-3xl">
          What quantum computers have actually done, what's expected next, and what's still far off. Very few uses have
          beaten classical computers in practice, so each entry says how far it really got, flags claims that were
          challenged, and links to its primary source.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-3 *:min-w-0" role="tablist" aria-label="Horizon">
        {(Object.keys(HORIZONS) as AppHorizon[]).map(h => (
          <button
            key={h}
            role="tab"
            aria-selected={horizon === h}
            onClick={() => { setHorizon(h); setField('') }}
            className={`text-left rounded-xl p-3 border ${horizon === h ? 'border-brand-600 bg-brand-50' : 'border-gray-200 bg-surface hover:border-brand-300'}`}
          >
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-gray-900">{HORIZONS[h].label}</span>
              <span className="text-xs text-gray-500 tabular-nums">{data.filter(a => a.horizon === h).length}</span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">{HORIZONS[h].blurb}</p>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-auto">
          <Search className="w-4 h-4 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search applications" aria-label="Search applications" className={`${selectClass} pl-8 w-full sm:w-56`} />
        </div>
        <select value={field} onChange={e => setField(e.target.value)} className={selectClass} aria-label="Field">
          <option value="">All fields</option>
          {fields.filter(f => inHorizon.some(a => a.field === f)).map(f => <option key={f} value={f}>{f}</option>)}
        </select>
        <span className="text-xs text-gray-400 ml-auto">{shown.length} of {inHorizon.length}</span>
      </div>

      {shown.length === 0 ? (
        <div className="text-center text-gray-500 py-16">
          <Rocket className="w-10 h-10 mx-auto mb-3 opacity-20" />
          <p>Nothing matches these filters.</p>
        </div>
      ) : (
        stages.filter(s => shown.some(a => a.stage === s)).map(s => (
          <section key={s} className="space-y-1.5">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{STAGES[s].label}</h2>
              <p className="text-xs text-gray-400">{STAGES[s].blurb}</p>
            </div>
            <div className="bg-surface border border-gray-200 rounded-xl divide-y divide-gray-100">
              {shown.filter(a => a.stage === s).map(a => <Row key={a.id} a={a} />)}
            </div>
          </section>
        ))
      )}

      <p className="text-xs text-gray-400">
        Curated by hand from papers and company announcements. A company's own announcement is its claim, not
        independent proof. Forecasts are the forecaster's, not facts.
      </p>
    </div>
  )
}
