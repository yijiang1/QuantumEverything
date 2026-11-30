export interface Company {
  slug: string
  name: string
  category: string
  platforms: string[]
  country: string
  founded: string
  website: string
  ticker: string
  exchange: string
  status: string
  parent: string
  description: string
  aliases: string[]
  is_public: boolean
}

export const CATEGORY_LABELS: Record<string, string> = {
  hardware:            'Hardware',
  big_tech:            'Big Tech',
  software:            'Software',
  enabling:            'Components & Control',
  networking_security: 'Networking & Security',
  sensing:             'Sensing',
}

export const CATEGORY_STYLES: Record<string, string> = {
  hardware:            'bg-indigo-50 text-indigo-700 border-indigo-200',
  big_tech:            'bg-blue-50 text-blue-700 border-blue-200',
  software:            'bg-brand-50 text-brand-700 border-brand-200',
  enabling:            'bg-amber-50 text-amber-700 border-amber-200',
  networking_security: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  sensing:             'bg-rose-50 text-rose-700 border-rose-200',
}

export const PLATFORM_LABELS: Record<string, string> = {
  superconducting: 'Superconducting',
  trapped_ion:     'Trapped ion',
  neutral_atom:    'Neutral atom',
  photonic:        'Photonic',
  spin:            'Silicon spin',
  topological:     'Topological',
  annealing:       'Annealing',
  bosonic:         'Bosonic / cat',
  diamond:         'Diamond NV',
}

// Categories whose share price mostly reflects quantum work.
export const PURE_PLAY_CATEGORIES = new Set(['hardware', 'software', 'networking_security', 'sensing'])

// Yahoo Finance symbols differ from the plain ticker on non-US exchanges.
const YAHOO_SUFFIX: Record<string, string> = { LSE: '.L', TSX: '.TO', XETRA: '.DE', EPA: '.PA', ASX: '.AX' }

// Exchanges TradingView's free widgets carry (delayed). LSE and other markets aren't
// offered for embedding, so those companies keep only their quote link.
const CHART_EXCHANGES = new Set(['NASDAQ', 'NYSE'])

/** TradingView symbol for a price-history chart, or null when the widget can't show one. */
export function chartSymbol(ticker: string, exchange = ''): string | null {
  if (!ticker || !CHART_EXCHANGES.has(exchange)) return null
  return `${exchange}:${ticker.toUpperCase()}`
}

/** Live quote page for a listed company. The site links out rather than hosting prices. */
export function quoteUrl(ticker: string, exchange = ''): string {
  return `https://finance.yahoo.com/quote/${encodeURIComponent(ticker.toUpperCase() + (YAHOO_SUFFIX[exchange] ?? ''))}`
}
