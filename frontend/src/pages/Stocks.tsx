import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ExternalLink } from 'lucide-react'
import { loadData, useData, type CompanyRecord } from '../lib/data'
import { CATEGORY_LABELS, PURE_PLAY_CATEGORIES, chartSymbol, quoteUrl } from '../lib/companies'
import PriceChart from '../components/PriceChart'

// The site doesn't host share prices: free price feeds either block GitHub's
// servers or don't allow their data on a public website. Price history comes from
// TradingView's free widget instead, which loads in the visitor's browser and only
// when a row is opened, so phones never load all the charts at once.

function StockRow({ c }: { c: CompanyRecord }) {
  const [open, setOpen] = useState(false)
  const symbol = chartSymbol(c.ticker, c.exchange)
  const panelId = `chart-${c.slug}`
  return (
    <div className="px-3 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <div className="min-w-0">
          <Link to={`/companies/${c.slug}`} className="text-sm text-gray-900 hover:text-brand-700">{c.name}</Link>
          <div className="text-xs text-gray-400">
            <span className="font-mono">{c.ticker}</span>
            {c.exchange ? ` · ${c.exchange}` : ''}
            {CATEGORY_LABELS[c.category] ? ` · ${CATEGORY_LABELS[c.category]}` : ''}
          </div>
        </div>
        <div className="flex items-center gap-4 shrink-0 -my-1.5 sm:my-0">
          {symbol ? (
            <button
              type="button"
              onClick={() => setOpen(o => !o)}
              aria-expanded={open}
              aria-controls={panelId}
              className="min-h-11 sm:min-h-0 text-sm text-gray-600 hover:text-brand-700 flex items-center gap-1"
            >
              Price history
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
          ) : (
            <span className="text-xs text-gray-400">No chart for {c.exchange || 'this market'}</span>
          )}
          <a
            href={quoteUrl(c.ticker, c.exchange)}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-11 sm:min-h-0 text-sm text-brand-700 hover:text-brand-800 flex items-center gap-1"
          >
            Live quote <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
      {symbol && open && (
        <div id={panelId} className="mt-3">
          <PriceChart symbol={symbol} name={c.name} />
        </div>
      )}
    </div>
  )
}

function ListedTable({ title, note, rows }: { title: string; note: string; rows: CompanyRecord[] }) {
  if (rows.length === 0) return null
  return (
    <section className="space-y-2">
      <div>
        <h2 className="text-base font-semibold text-gray-900">{title}</h2>
        <p className="text-xs text-gray-500">{note}</p>
      </div>
      <div className="bg-surface border border-gray-200 rounded-xl divide-y divide-gray-100">
        {rows.map(c => <StockRow key={c.slug} c={c} />)}
      </div>
    </section>
  )
}

export default function Stocks() {
  const { data, error } = useData(() => loadData<CompanyRecord[]>('companies.json'))

  if (error) return <p className="text-center text-gray-500 py-12">{error}</p>
  if (!data) return <p className="text-center text-gray-500 py-12">Loading…</p>

  // One row per traded security; a subsidiary that shares its parent's ticker isn't repeated.
  const seen = new Set<string>()
  const listed = data
    .filter(c => c.ticker)
    .filter(c => {
      const key = `${c.ticker.toUpperCase()}|${c.exchange}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .sort((a, b) => a.name.localeCompare(b.name))
  const pure = listed.filter(c => PURE_PLAY_CATEGORIES.has(c.category))
  const other = listed.filter(c => !PURE_PLAY_CATEGORIES.has(c.category))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Quantum Stocks</h1>
        <p className="text-gray-500 text-sm">
          The {listed.length} publicly traded companies in the directory. Open a row to see its price history, or follow the link to a live quote.
        </p>
      </div>

      <ListedTable
        title="Pure-play quantum"
        note="Companies whose business is mainly quantum technology."
        rows={pure}
      />
      <ListedTable
        title="Big tech and suppliers"
        note="Quantum is a small part of these businesses, so their share prices mostly reflect other work."
        rows={other}
      />

      <p className="text-xs text-gray-400">
        Price charts are provided by TradingView, load from TradingView in your browser and show delayed
        prices. Live quotes open on Yahoo Finance in a new tab. Not investment advice.
      </p>
    </div>
  )
}
