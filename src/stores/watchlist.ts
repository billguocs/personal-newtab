import { defineStore } from 'pinia'
import { onScopeDispose, ref } from 'vue'
import { observeWatchlist, getWatchlist, saveWatchlist } from '@/api/xueqiu'

export const useWatchlistStore = defineStore('watchlist', () => {
  const symbols = ref<string[]>([])
  const error = ref('')
  const pending = ref(true)
  let revision = 0
  let loaded = false
  onScopeDispose(observeWatchlist(list => {
    revision++
    loaded = true
    symbols.value = list
    error.value = ''
  }))
  getWatchlist().then(list => {
    if (!revision) symbols.value = list
    loaded = true
  }).catch(() => {
    if (!loaded) error.value = '自选股读取或迁移失败，请重新打开新标签页重试'
  }).finally(() => {
    pending.value = false
  })

  async function toggle(symbol: string) {
    const next = symbols.value.includes(symbol)
      ? symbols.value.filter(item => item !== symbol)
      : [...symbols.value, symbol]
    return commit(next)
  }

  function reorder(ordered: string[]) {
    // 只替换当前市场占用的位置，其他市场保持原位。
    const visible = new Set(ordered)
    if (visible.size !== ordered.length || ordered.some(s => !symbols.value.includes(s))) return
    let index = 0
    return commit(symbols.value.map(s => visible.has(s) ? ordered[index++] : s))
  }

  async function commit(next: string[]) {
    if (!loaded || pending.value) return false
    const before = revision
    pending.value = true
    error.value = ''
    try {
      await saveWatchlist(next)
      if (revision === before) symbols.value = next
      return true
    } catch {
      error.value = '自选股保存失败，请重试'
      return false
    } finally {
      pending.value = false
    }
  }

  return { symbols, pending, error, toggle, reorder }
})
