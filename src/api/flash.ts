export interface FlashItem {
  code: string
  showTime: string
  summary: string
}
export interface FlashFeed { checked: number; items: FlashItem[] }

export function parseFlash(rows: unknown): FlashItem[] {
  if (!Array.isArray(rows)) throw new Error('快讯格式异常')
  const items = new Map<string, FlashItem>()
  for (const row of rows) {
    if (typeof row?.code !== 'string' || !/^\d{12,24}$/.test(row.code) ||
        typeof row.showTime !== 'string' || !/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(row.showTime)) continue
    const summary = (typeof row.summary === 'string' && row.summary.trim()) || row.title
    if (typeof summary === 'string' && summary.trim() && !items.has(row.code)) {
      items.set(row.code, { code: row.code, showTime: row.showTime, summary: summary.trim() })
    }
  }
  if (!items.size) throw new Error('快讯列表为空')
  return [...items.values()].sort((a, b) => b.showTime.localeCompare(a.showTime)).slice(0, 30)
}

export async function cachedFlash(): Promise<FlashFeed | undefined> {
  try {
    const { flashFeed } = await chrome.storage.local.get('flashFeed')
    if (Number.isFinite(flashFeed?.checked) && flashFeed.checked <= Date.now()) {
      return { checked: flashFeed.checked, items: parseFlash(flashFeed.items) }
    }
  } catch { /* 缓存不可用时直接请求 */ }
}

export const FLASH_INTERVAL = 30000

export async function loadFlash(force: boolean): Promise<FlashFeed> {
  // 多个新标签页共用最近一次成功结果。
  return navigator.locks.request('flash-feed', async () => {
    const cached = await cachedFlash()
    if (!force && cached && Date.now() - cached.checked < FLASH_INTERVAL) return cached
    const query = new URLSearchParams({
      client: 'web', biz: 'web_724', fastColumn: '102', sortEnd: '', pageSize: '30', req_trace: String(Date.now())
    })
    const response = await fetch('https://np-listapi.eastmoney.com/comm/web/getFastNewsList?' + query, {
      credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(8000)
    })
    if (!response.ok) throw new Error('快讯请求失败')
    const result = await response.json()
    const items = parseFlash(result.data?.fastNewsList)
    if (cached && items[0].showTime < cached.items[0].showTime) throw new Error('快讯数据滞后')
    const feed = { checked: Date.now(), items }
    await chrome.storage.local.set({ flashFeed: feed }).catch(() => {})
    return feed
  })
}
