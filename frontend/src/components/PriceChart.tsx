import { useEffect, useRef, useState } from 'react'
import { useTheme } from '../lib/theme'

// TradingView's free Symbol Overview widget, loaded in the visitor's browser only when
// a row is opened. Its terms allow free embedding with TradingView's attribution kept
// as designed, so the widget's own credit line stays under the chart.
const SRC = 'https://s3.tradingview.com/external-embedding/embed-widget-symbol-overview.js'

export default function PriceChart({ symbol, name }: { symbol: string; name: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [theme] = useTheme()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const el = box.current
    if (!el) return
    setFailed(false)
    el.replaceChildren()

    const widget = document.createElement('div')
    widget.className = 'tradingview-widget-container__widget'

    const credit = document.createElement('div')
    credit.className = 'tradingview-widget-copyright'
    const link = document.createElement('a')
    const [exchange, ticker] = symbol.split(':')
    link.href = `https://www.tradingview.com/symbols/${exchange}-${ticker}/?exchange=${exchange}`
    link.target = '_blank'
    link.rel = 'noopener nofollow'
    const label = document.createElement('span')
    label.className = 'blue-text'
    label.textContent = `${ticker} stock price`
    link.appendChild(label)
    const mark = document.createElement('span')
    mark.className = 'trademark'
    mark.textContent = ' by TradingView'
    credit.append(link, mark)

    // The widget reads its settings from the script's own text, so build it with
    // createElement; setting innerHTML would stop the script from running.
    const script = document.createElement('script')
    script.src = SRC
    script.async = true
    script.onerror = () => setFailed(true)
    script.text = JSON.stringify({
      symbols: [[name, `${symbol}|12M`]],
      chartOnly: false,
      locale: 'en',
      colorTheme: theme,
      isTransparent: true,
      // A fixed height: with autosize the widget measured the box before it had a
      // height and drew the price line flat, with no room for the chart.
      autosize: false,
      width: '100%',
      height: 380,
      showVolume: false,
      hideDateRanges: false,
      scalePosition: 'right',
      scaleMode: 'Normal',
      chartType: 'area',
      lineWidth: 2,
      lineColor: theme === 'dark' ? '#22d3ee' : '#0e7490',
      topColor: theme === 'dark' ? 'rgba(34, 211, 238, 0.25)' : 'rgba(14, 116, 144, 0.18)',
      bottomColor: 'rgba(0, 0, 0, 0)',
      dateRanges: ['1m|30', '3m|60', '12m|1D', '60m|1W', 'all|1M'],
    })

    el.append(widget, credit, script)
    return () => { el.replaceChildren() }
  }, [symbol, name, theme])

  return (
    <div className="space-y-1">
      <div ref={box} className="tradingview-widget-container min-h-[412px]" />
      {failed && (
        <p className="text-xs text-gray-500">The chart couldn't load here. The live quote link above still works.</p>
      )}
    </div>
  )
}
