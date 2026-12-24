<template>
  <section class="flash">
    <header>
      <strong>7×24 快讯</strong>
      <a href="https://kuaixun.eastmoney.com/" target="_blank" rel="noopener noreferrer">东方财富 ↗</a>
      <small v-if="feed">{{ checked }} 检查</small>
      <button :disabled="busy" @click="refresh(true)">{{ busy ? '更新中…' : '刷新' }}</button>
    </header>
    <p v-if="failed" role="status">更新失败，{{ feed ? '当前显示缓存，' : '' }}稍后自动重试</p>
    <ol v-if="feed" aria-label="快讯（北京时间）">
      <li v-for="item in feed.items" :key="item.code">
        <a :href="'https://finance.eastmoney.com/a/' + item.code + '.html'" target="_blank" rel="noopener noreferrer">
          <time :title="item.showTime + ' 北京时间'">{{ item.showTime.slice(5, 10) }}<br>{{ item.showTime.slice(11) }}</time>
          <span>{{ item.summary }}</span>
        </a>
      </li>
    </ol>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { cachedFlash, FLASH_INTERVAL, loadFlash, type FlashFeed } from '@/api/flash'

const feed = ref<FlashFeed>()
const busy = ref(false)
const failed = ref(false)
const checked = computed(() => feed.value && new Date(feed.value.checked).toLocaleString('zh-CN', {
  month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Shanghai'
}))
let timer: number | undefined
let active = false

async function refresh(force = false) {
  if (busy.value || document.hidden || !active) return
  window.clearTimeout(timer)
  busy.value = true
  try {
    if (!feed.value) feed.value = await cachedFlash()
    feed.value = await loadFlash(force)
    failed.value = false
  } catch {
    failed.value = true
  } finally {
    busy.value = false
    if (active && !document.hidden) {
      const elapsed = failed.value || !feed.value ? 0 : Date.now() - feed.value.checked
      timer = window.setTimeout(() => refresh(), Math.max(1000, FLASH_INTERVAL - elapsed))
    }
  }
}

function resume() {
  window.clearTimeout(timer)
  if (!document.hidden) void refresh()
}
onMounted(() => {
  active = true
  document.addEventListener('visibilitychange', resume)
  window.addEventListener('online', resume)
  resume()
})
onUnmounted(() => {
  active = false
  window.clearTimeout(timer)
  document.removeEventListener('visibilitychange', resume)
  window.removeEventListener('online', resume)
})
</script>

<style scoped>
.flash { height: 100%; min-height: 0; display: flex; flex-direction: column; color: var(--text-primary); }
header { display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; padding: 12px 16px; border-bottom: 1px solid var(--border-color); }
header a { margin-right: auto; }
header a, button, small, time, p { font-size: 12px; color: var(--text-secondary); }
p { padding: 8px 16px; }
ol { overflow-y: auto; padding: 0 8px; }
li a { display: flex; gap: 14px; padding: 12px 8px; font-size: 14px; line-height: 1.65; border-radius: 8px; overflow-wrap: anywhere; }
li a:hover { background: var(--row-hover); }
a:hover, button:hover { color: var(--accent-color); }
time { flex: none; font-variant-numeric: tabular-nums; text-align: right; }
</style>
