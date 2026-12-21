<template>
  <div class="hot-list-widget">
    <header class="widget-header">
      <h2 class="widget-title">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#f5b83d" aria-hidden="true">
          <path d="M12 1.8 15.2 8l7 1-5.1 5 1.2 7-6.3-3.3L5.7 21l1.2-7-5.1-5 7-1Z"/>
        </svg>
        自选股 ({{ displayedWatchlistQuotes.length }})
      </h2>
      <button class="refresh-btn" title="刷新自选股" aria-label="刷新自选股"
        :disabled="watchlistLoading || !watchlist.length" @click="refreshWatchlistQuotes">
        <svg aria-hidden="true"
          :class="{ spinning: watchlistLoading }"
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
          <path d="M3 3v5h5"/>
          <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/>
          <path d="M16 16h5v5"/>
        </svg>
      </button>
    </header>
    <div class="tab-bar" role="group" aria-label="市场筛选">
      <button v-for="market in markets" :key="market" class="tab-btn"
        :class="{ active: selectedMarket === market }" :aria-pressed="selectedMarket === market"
        @click="selectedMarket = market">{{ market }}</button>
    </div>
    <form class="flex gap-2 px-4 pt-3" @submit.prevent="add">
      <input v-model="input" class="flex-1 min-w-0 bg-transparent border rounded px-2 py-1 text-sm" aria-label="股票名称或代码" placeholder="搜索股票名称或代码" maxlength="40" @keydown.esc="input = ''" @input="message = ''" />
      <button :disabled="list.pending || !input.trim()">{{ isCode ? '添加' : '搜索' }}</button>
    </form>
    <p v-if="message || list.error" class="px-4 text-sm" role="alert">{{ message || list.error }}</p>
    <div class="watchlist-content">
      <div v-if="input.trim()" class="search-results">
        <p v-if="searching" role="status">搜索中…</p>
        <p v-else-if="searchHint" role="status">{{ searchHint }}</p>
        <button v-for="stock in matches" :key="stock.symbol"
          :disabled="list.pending || watchlist.includes(stock.symbol)" @click="addSymbol(stock.symbol)">
          <span class="truncate">{{ stock.name }}</span>
          <small>{{ marketOf(stock.symbol) }} · {{ stock.symbol }}</small>
          <span>{{ watchlist.includes(stock.symbol) ? '已添加' : '＋添加' }}</span>
        </button>
      </div>
      <div v-if="!input.trim() && watchlist.length === 0" class="watchlist-empty">
        输入股票名称或代码，或在雪球热榜点击星标
      </div>
      <div v-else-if="!input.trim() && !filteredSymbols.length" class="watchlist-empty">暂无{{ selectedMarket }}自选股</div>
      <div v-if="filteredSymbols.length" class="quote-header">
        <span class="flex-1">股票</span>
        <button v-if="sortDirection" @click="sortDirection = null">手动排序</button>
        <span class="w-14 text-right">现价</span>
        <button class="w-16 text-right" :class="{ sorted: sortDirection }"
          :title="sortDirection === 'desc' ? '按涨跌幅升序排列' : '按涨跌幅降序排列'"
          @click="sortDirection = sortDirection === 'desc' ? 'asc' : 'desc'">
          涨跌幅 {{ sortDirection === 'desc' ? '↓' : sortDirection === 'asc' ? '↑' : '↕' }}
        </button>
      </div>
      <VueDraggable :model-value="filteredSymbols" :animation="150" handle=".drag-handle"
        :disabled="list.pending || !!sortDirection" class="space-y-2" @update:model-value="list.reorder">
        <div
          v-for="quote in displayedWatchlistQuotes"
          :key="quote.symbol"
          class="watchlist-item"
        >
          <span v-if="!sortDirection" class="drag-handle" title="拖拽排序">⠿</span>
          <a class="wl-name" :href="`https://xueqiu.com/S/${encodeURIComponent(quote.symbol)}`" target="_blank" rel="noopener">{{ quote.name }}<small v-if="quote.name !== quote.symbol" class="block opacity-70">{{ quote.symbol }}</small></a>
          <button class="follow-btn followed" @click="list.toggle(quote.symbol)" title="取消关注">★</button>
          <span class="wl-price">{{ formatPrice(quote.current) }}</span>
          <span :class="['wl-change', isRise(quote.percent) ? 'rise' : 'fall']">
            {{ formatPercent(quote.percent) }}
          </span>
        </div>
      </VueDraggable>
      <div v-if="watchlistError" class="watchlist-empty" role="status">{{ watchlistError }}</div>
      <div v-if="watchlistLoading" class="watchlist-loading">
        <div class="mini-spinner"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue'
import { VueDraggable } from 'vue-draggable-plus'
import { searchStocks, type StockMatch } from '@/api/stockSearch'
import { useWatchlistStore } from '@/stores/watchlist'
import { fetchRealtimeQuotes } from '@/api/xueqiu'
import type { XueqiuStockRealtime } from '@/types'

const list = useWatchlistStore()
const watchlist = computed(() => list.symbols)
const input = ref('')
const message = ref('')

const markets = ['全部', '沪深', '北交所', '港股', '美股'] as const
type Market = typeof markets[number]
const selectedMarket = ref<Market>('全部')

function marketOf(symbol: string): Market {
  if (/^(SH|SZ)\d{6}$/i.test(symbol)) return '沪深'
  if (/^BJ\d{6}$/i.test(symbol)) return '北交所'
  if (/^(HK)?\d{1,5}$/i.test(symbol)) return '港股'
  return '美股'
}

const filteredSymbols = computed(() => selectedMarket.value === '全部'
  ? watchlist.value
  : watchlist.value.filter(symbol => marketOf(symbol) === selectedMarket.value)
)

const matches = ref<StockMatch[]>([])
const searching = ref(false)
const searchHint = ref('')
const retry = ref(0)

watch([input, retry], ([value], _, onCleanup) => {
  const query = value.trim()
  matches.value = []
  searchHint.value = ''
  searching.value = !!query
  if (!query) return
  const controller = new AbortController()
  const timer = setTimeout(async () => {
    const timeout = setTimeout(() => controller.abort(), 8000)
    try {
      const results = await searchStocks(query, controller.signal)
      if (controller.signal.aborted) return
      matches.value = results
      if (!results.length) searchHint.value = '未找到匹配的股票'
    } catch {
      if (active) searchHint.value = '搜索失败，可重试或直接输入代码添加'
    } finally {
      clearTimeout(timeout)
      if (active) searching.value = false
    }
  }, 300)
  let active = true
  onCleanup(() => {
    active = false
    clearTimeout(timer)
    controller.abort()
  })
})

const isCode = computed(() => /^(?:(?:SH|SZ|BJ)\d{6}|(?:HK)?\d{1,5}|[0234689]\d{5}|[A-Z]{1,6}(?:[.-][A-Z])?)$/i.test(input.value.trim()))

function add() {
  if (!isCode.value) {
    const exact = matches.value.filter(item => item.name === input.value.trim())
    if (exact.length === 1) return addSymbol(exact[0].symbol)
    if (!searching.value && !matches.value.length) retry.value++
    return
  }
  let symbol = input.value.trim().toUpperCase()
  if (/^[6]\d{5}$/.test(symbol)) symbol = 'SH' + symbol
  else if (/^[023]\d{5}$/.test(symbol)) symbol = 'SZ' + symbol
  else if (/^[489]\d{5}$/.test(symbol)) symbol = 'BJ' + symbol
  else if (/^(HK)?\d{1,5}$/.test(symbol)) symbol = symbol.replace(/^HK/, '').padStart(5, '0')
  return addSymbol(symbol)
}

async function addSymbol(symbol: string) {
  message.value = ''
  if (watchlist.value.includes(symbol)) {
    message.value = '该股票已在自选股中'
    return
  }
  if (await list.toggle(symbol)) {
    input.value = ''
    if (selectedMarket.value !== '全部') selectedMarket.value = marketOf(symbol)
  }
}

const watchlistQuotes = ref<XueqiuStockRealtime[]>([])
const watchlistLoading = ref(false)
const watchlistError = ref('')
// 始终保留自选股行，即使部分行情缺失也可查看代码或取消关注。
const sortDirection = ref<'asc' | 'desc' | null>(null)
const displayedWatchlistQuotes = computed(() => {
  const quotes = new Map(watchlistQuotes.value.map(quote => [quote.symbol, quote]))
  const rows = filteredSymbols.value.map(symbol => quotes.get(symbol) ?? {
    symbol, name: symbol, current: undefined, percent: undefined
  })
  const direction = sortDirection.value
  if (!direction) return rows
  return rows.sort((a, b) => {
    if (!isFiniteNumber(a.percent)) return isFiniteNumber(b.percent) ? 1 : 0
    if (!isFiniteNumber(b.percent)) return -1
    return direction === 'desc' ? b.percent - a.percent : a.percent - b.percent
  })
})
let quoteRequestId = 0
let lastRefresh = 0
let quoteTimer: ReturnType<typeof setTimeout> | null = null

async function refreshWatchlistQuotes() {
  if (watchlistLoading.value || document.hidden) return
  lastRefresh = Date.now()
  const requestId = ++quoteRequestId
  const symbols = [...watchlist.value]
  if (symbols.length === 0) return
  watchlistLoading.value = true
  watchlistError.value = ''
  try {
    const quotes = await fetchRealtimeQuotes(symbols)
    if (requestId !== quoteRequestId) return
    watchlistQuotes.value = quotes.filter(quote => watchlist.value.includes(quote.symbol))
    if (watchlistQuotes.value.length < symbols.length) {
      watchlistError.value = '部分行情暂不可用，请稍后刷新'
    }
  } catch {
    if (requestId === quoteRequestId) watchlistError.value = '行情加载失败，请稍后刷新'
  } finally {
    if (requestId === quoteRequestId) {
      watchlistLoading.value = false
      scheduleRefresh()
    }
  }
}

function scheduleRefresh() {
  if (quoteTimer) clearTimeout(quoteTimer)
  if (document.hidden || !watchlist.value.length || watchlistLoading.value) return
  quoteTimer = setTimeout(refreshWatchlistQuotes, Math.max(0, lastRefresh + 60000 - Date.now()))
}

function stopQuoteRefresh() {
  ++quoteRequestId
  watchlistLoading.value = false
  if (quoteTimer) {
    clearTimeout(quoteTimer)
    quoteTimer = null
  }
}

watch(() => [...watchlist.value].sort().join(','), () => {
  watchlistError.value = ''
  stopQuoteRefresh()
  lastRefresh = 0
  watchlistQuotes.value = watchlistQuotes.value.filter(q => watchlist.value.includes(q.symbol))
  scheduleRefresh()
}, { immediate: true })
document.addEventListener('visibilitychange', scheduleRefresh)
onUnmounted(() => {
  document.removeEventListener('visibilitychange', scheduleRefresh)
  stopQuoteRefresh()
})

// 雪球接口对停牌/无行情标的会返回 null，这里统一做防御性格式化，
// 避免模板渲染抛异常导致整个组件白屏。
function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function formatPrice(price?: number | null): string {
  return isFiniteNumber(price) ? price.toFixed(2) : '--'
}

function formatPercent(percent?: number | null): string {
  if (!isFiniteNumber(percent)) return '--'
  return `${percent >= 0 ? '+' : ''}${percent.toFixed(2)}%`
}

function isRise(percent?: number | null): boolean {
  return !isFiniteNumber(percent) || percent >= 0
}
</script>

<style scoped>
.hot-list-widget {
  @apply h-full flex flex-col;
}

.widget-header {
  @apply flex items-center justify-between p-4 border-b;
  border-color: var(--border-color);
}

.widget-title {
  @apply flex items-center gap-2 text-lg font-semibold;
  color: var(--text-primary);
}

.refresh-btn {
  @apply p-2 rounded-lg transition-all duration-200;
  color: var(--text-secondary);
}

.refresh-btn:hover {
  background: var(--bg-secondary);
  color: var(--accent-color);
}

.refresh-btn:disabled {
  @apply opacity-50 cursor-not-allowed;
}

.spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Tab 栏 */
.tab-bar {
  @apply flex gap-1 px-3 overflow-x-auto pt-3 pb-2;
  border-bottom: 1px solid var(--border-color);
}

.tab-btn {
  @apply flex-1 whitespace-nowrap px-1 py-1.5 rounded-lg text-sm font-medium transition-all duration-200;
  color: var(--text-secondary);
  background: transparent;
}

.tab-btn:hover {
  background: var(--bg-secondary);
  color: var(--text-primary);
}

.tab-btn.active {
  background: var(--accent-color);
  color: white;
}

.rise {
  color: #dc2626;
}

.fall {
  color: #16a34a;
}

.follow-btn {
  @apply w-6 h-6 flex items-center justify-center rounded text-sm transition-all duration-200;
  background: transparent;
}

.follow-btn:hover {
  background: var(--bg-secondary);
}

.follow-btn.followed {
  color: #eab308;
}

.watchlist-content {
  @apply px-4 py-3 space-y-2 flex-1 min-h-0 overflow-y-auto;
}

.watchlist-empty {
  @apply text-xs text-center py-2;
  color: var(--text-secondary);
}

.search-results { @apply text-sm pb-2 border-b; border-color: var(--border-color); color: var(--text-secondary); }
.search-results button { @apply flex items-center w-full gap-2 py-2 px-1 rounded; }
.search-results button:hover { background: var(--bg-secondary); }
.search-results small { @apply ml-auto whitespace-nowrap; }
.search-results button span:last-child { @apply shrink-0; color: var(--accent-color); }
.search-results button:disabled { opacity: .55; }
.drag-handle { @apply cursor-grab select-none shrink-0 text-lg; touch-action: none; color: var(--text-secondary); }
.sortable-ghost { opacity: .35; }

.quote-header {
  @apply flex items-center gap-2 text-xs pb-2 border-b whitespace-nowrap;
  color: var(--text-secondary);
  border-color: var(--border-color);
}
.quote-header button:hover, .quote-header .sorted { color: var(--accent-color); }

.watchlist-item {
  @apply flex items-center gap-2 text-sm;
}

.wl-name {
  @apply flex-1 min-w-0 truncate;
  color: var(--text-primary);
}

.wl-price {
  @apply w-14 text-right;
  color: var(--text-primary);
}

.wl-change {
  @apply w-16 text-right font-medium;
}

.watchlist-loading {
  @apply flex justify-center py-2;
}

.mini-spinner {
  @apply w-4 h-4 border-2 border-t-transparent rounded-full animate-spin;
  border-color: var(--accent-color);
  border-top-color: transparent;
}
</style>
