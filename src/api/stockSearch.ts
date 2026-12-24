export interface StockMatch {
  name: string
  symbol: string
}

interface Suggestion {
  Code: string
  Name: string
  Classify: string
  SecurityTypeName: string
  MktNum: string
}

// 直接输入代码时也能添加，无需等待搜索接口返回。
export function parseWatchlistCode(input: string): string | undefined {
  const code = input.trim().toUpperCase()
  if (/^(?:SH|SZ|BJ)\d{6}$/.test(code)) return code
  if (/^[56]\d{5}$/.test(code)) return 'SH' + code
  if (/^(?:[023]\d{5}|1[568]\d{4})$/.test(code)) return 'SZ' + code
  if (/^[489]\d{5}$/.test(code)) return 'BJ' + code
  if (/^(HK)?\d{1,5}$/.test(code)) return code.replace(/^HK/, '').padStart(5, '0')
  if (/^[A-Z]{1,6}(?:[.-][A-Z])?$/.test(code)) return code
}

function toSymbol(item: Suggestion): string | undefined {
  const code = item.Code
  if (item.SecurityTypeName === '京A' && /^\d{6}$/.test(code)) return 'BJ' + code
  if ((item.Classify === 'AStock' || item.Classify === 'Fund') && /^[01]$/.test(item.MktNum) && /^\d{6}$/.test(code)) {
    return (item.MktNum === '1' ? 'SH' : 'SZ') + code
  }
  if (item.Classify === 'HK' && /^\d{5}$/.test(code)) return code
  if (item.Classify === 'UsStock' && /^[A-Z]{1,6}([.-][A-Z])?$/.test(code)) return code
}

export async function searchStocks(input: string, signal: AbortSignal): Promise<StockMatch[]> {
  const params = new URLSearchParams({
    input, type: '14', count: '12', token: 'D43BF722C8E33BDC906FB84D85E326E8'
  })
  const response = await fetch('https://searchapi.eastmoney.com/api/suggest/get?' + params, {
    signal, credentials: 'omit'
  })
  if (!response.ok) throw new Error('股票搜索请求失败')
  const table = (await response.json()).QuotationCodeTable
  if (table?.Status !== 0) throw new Error('股票搜索失败')
  const matches = new Map<string, StockMatch>()
  for (const item of table.Data ?? []) {
    const symbol = toSymbol(item)
    if (symbol && item.Name) matches.set(symbol, { symbol, name: item.Name })
  }
  return [...matches.values()]
}
