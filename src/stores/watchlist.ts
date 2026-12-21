import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getWatchlist, saveWatchlist } from '@/api/xueqiu'

export const useWatchlistStore = defineStore('watchlist', () => {
  const symbols = ref<string[]>([])
  const error = ref('')
  const pending = ref(true)
  getWatchlist().then(list => {
    symbols.value = list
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
    if (pending.value) return false
    pending.value = true
    error.value = ''
    try {
      await saveWatchlist(next)
      symbols.value = next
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
