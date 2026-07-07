<template>
  <section class="review-page">
    <header class="review-hero">
      <div>
        <div class="section-tag">[SOC REVIEW]</div>
        <h1>Mobile SoC Atlas</h1>
        <p>A compact overview of mobile SoCs, benchmark scores, vendors, years, and side-by-side comparisons.</p>
      </div>
      <div class="mode-tabs">
        <button :class="{ active: mode === 'cloud' }" @click="mode = 'cloud'">Cloud</button>
        <button :class="{ active: mode === 'gb6' }" @click="mode = 'gb6'">GB6</button>
        <button :class="{ active: mode === 'duel' }" @click="mode = 'duel'">Duel</button>
      </div>
    </header>

    <div class="toolbar" v-if="mode !== 'duel'">
      <input v-model="query" placeholder="Search chip / vendor" />
      <select v-model="vendorFilter">
        <option value="all">All vendors</option>
        <option v-for="vendor in vendors" :key="vendor" :value="vendor">{{ vendor }}</option>
      </select>
      <label class="check">
        <input v-model="onlyMeasured" type="checkbox" />
        <span>Measured only</span>
      </label>
    </div>

    <div v-if="mode === 'cloud'" class="cloud-view">
      <article v-for="group in groupedByYear" :key="group.year" class="year-group">
        <div class="year-head">
          <span>{{ group.year }}</span>
          <small>{{ group.items.length }} chips</small>
        </div>
        <div class="soc-grid">
          <button
            v-for="soc in group.items"
            :key="soc._id"
            class="soc-card"
            :style="{ '--vendor': vendorColor(soc) }"
            @click="openSoc(soc, $event)"
          >
            <span class="vendor-pill">{{ vendorOf(soc) || 'SoC' }}</span>
            <strong>{{ soc.name }}</strong>
            <small>{{ soc.intro }}</small>
            <div class="mini-scores" v-if="soc.Gb6?.single || soc.Gb6?.multi">
              <span>S {{ format(soc.Gb6?.single) }}</span>
              <span>M {{ format(soc.Gb6?.multi) }}</span>
            </div>
          </button>
        </div>
      </article>
    </div>

    <div v-else-if="mode === 'gb6'" class="gb6-view">
      <div class="gb6-head">
        <div class="mode-tabs compact">
          <button :class="{ active: gb6Metric === 'multi' }" @click="gb6Metric = 'multi'">Multi</button>
          <button :class="{ active: gb6Metric === 'single' }" @click="gb6Metric = 'single'">Single</button>
        </div>
        <span>{{ gb6List.length }} ranked</span>
      </div>
      <div class="rank-board">
        <button v-for="(soc, index) in gb6List" :key="soc._id" class="rank-row" @click="openSoc(soc, $event)">
          <span class="rank" :class="{ top: index < 3 }">#{{ index + 1 }}</span>
          <span class="rank-name">
            <i :style="{ background: vendorColor(soc) }"></i>
            <strong>{{ soc.name }}</strong>
            <small>{{ soc.intro }}</small>
          </span>
          <span class="rank-bar"><i :style="{ width: rankWidth(soc) + '%', background: vendorColor(soc) }"></i></span>
          <span class="rank-score">{{ format(soc.Gb6?.[gb6Metric]) }}</span>
          <span class="source-tag">{{ sourceLabel(soc.gb6_source) }}</span>
        </button>
      </div>
    </div>

    <div v-else class="duel-view">
      <div class="duel-picks">
        <label>
          <span>A</span>
          <select v-model="leftId"><option v-for="soc in sortedSocs" :key="soc._id" :value="soc._id">{{ soc.name }}</option></select>
        </label>
        <button class="swap" @click="swapDuel">⇄</button>
        <label>
          <span>B</span>
          <select v-model="rightId"><option v-for="soc in sortedSocs" :key="soc._id" :value="soc._id">{{ soc.name }}</option></select>
        </label>
      </div>
      <div class="duel-cards">
        <div class="duel-card" :style="{ '--vendor': vendorColor(leftSoc) }">
          <span class="vendor-pill">{{ vendorOf(leftSoc) }}</span>
          <h2>{{ leftSoc?.name }}</h2>
          <p>{{ leftSoc?.intro }}</p>
        </div>
        <div class="duel-card" :style="{ '--vendor': vendorColor(rightSoc) }">
          <span class="vendor-pill">{{ vendorOf(rightSoc) }}</span>
          <h2>{{ rightSoc?.name }}</h2>
          <p>{{ rightSoc?.intro }}</p>
        </div>
      </div>
      <div class="duel-table">
        <div v-for="row in duelRows" :key="row.label" class="duel-row">
          <span>{{ row.label }}</span>
          <strong>{{ row.a }}</strong>
          <strong>{{ row.b }}</strong>
        </div>
      </div>
    </div>

    <Transition name="review-panel">
      <aside v-if="selectedSoc" class="review-detail">
        <button class="close" @click="selectedSoc = null">[x]</button>
        <span class="vendor-pill" :style="{ background: vendorColor(selectedSoc) }">{{ vendorOf(selectedSoc) }}</span>
        <h2>{{ selectedSoc.name }}</h2>
        <p>{{ selectedSoc.intro }}</p>
        <div class="detail-grid">
          <div v-for="row in detailRows" :key="row.label">
            <span>{{ row.label }}</span>
            <strong>{{ row.value }}</strong>
          </div>
        </div>
        <p v-if="selectedSoc.note" class="note">{{ selectedSoc.note }}</p>
      </aside>
    </Transition>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import rawData from '../data/chipData.json'

const socs = rawData.map((soc, index) => ({ ...soc, _id: index }))

const vendorColors = {
  Apple: '#555555', Qualcomm: '#E8501E', MediaTek: '#F7931E', Samsung: '#3C6CFC',
  Huawei: '#CF0A2C', Google: '#4285F4', NVIDIA: '#76B900', Broadcom: '#06b6d4',
  Microsoft: '#14b8a6', Amlogic: '#8e44ad', Xiaomi: '#ff6900', Unisoc: '#7B2D8E',
}

const mode = ref('cloud')
const query = ref('')
const vendorFilter = ref('all')
const onlyMeasured = ref(false)
const gb6Metric = ref('multi')
const selectedSoc = ref(null)
const leftId = ref(socs.find(soc => soc.name.includes('A18 Pro'))?._id ?? 0)
const rightId = ref(socs.find(soc => soc.name.includes('Snapdragon 8 Elite'))?._id ?? 1)

const vendors = computed(() => [...new Set(socs.map(vendorOf).filter(Boolean))].sort())
const sortedSocs = computed(() => [...socs].sort((a, b) => a.name.localeCompare(b.name, 'zh')))
const leftSoc = computed(() => socs.find(soc => soc._id === leftId.value))
const rightSoc = computed(() => socs.find(soc => soc._id === rightId.value))

const filtered = computed(() => {
  let list = socs
  const q = query.value.trim().toLowerCase()
  if (vendorFilter.value !== 'all') list = list.filter(soc => vendorOf(soc) === vendorFilter.value)
  if (onlyMeasured.value) list = list.filter(soc => soc.gb6_source === 'socpk::valid')
  if (q) list = list.filter(soc => soc.name.toLowerCase().includes(q) || (soc.intro || '').toLowerCase().includes(q))
  return list
})

const groupedByYear = computed(() => {
  const map = new Map()
  for (const soc of filtered.value) {
    const year = socYear(soc) || 'Unknown'
    if (!map.has(year)) map.set(year, [])
    map.get(year).push(soc)
  }
  return [...map.entries()]
    .map(([year, items]) => ({ year, items }))
    .sort((a, b) => Number(b.year) - Number(a.year))
})

const gb6List = computed(() => filtered.value
  .filter(soc => soc.Gb6?.[gb6Metric.value] != null)
  .sort((a, b) => b.Gb6[gb6Metric.value] - a.Gb6[gb6Metric.value]))

const maxGb6 = computed(() => gb6List.value[0]?.Gb6?.[gb6Metric.value] || 1)

const duelRows = computed(() => [
  { label: 'GB6 Single', a: format(leftSoc.value?.Gb6?.single), b: format(rightSoc.value?.Gb6?.single) },
  { label: 'GB6 Multi', a: format(leftSoc.value?.Gb6?.multi), b: format(rightSoc.value?.Gb6?.multi) },
  { label: 'socpk CPU', a: format(leftSoc.value?.socpk_cpu_score), b: format(rightSoc.value?.socpk_cpu_score) },
  { label: 'Process', a: leftSoc.value?.process || '—', b: rightSoc.value?.process || '—' },
  { label: 'Architecture', a: leftSoc.value?.arch || '—', b: rightSoc.value?.arch || '—' },
  { label: 'Cores', a: coresText(leftSoc.value), b: coresText(rightSoc.value) },
  { label: 'Cache', a: leftSoc.value?.cache || '—', b: rightSoc.value?.cache || '—' },
  { label: 'GPU', a: leftSoc.value?.gpu || '—', b: rightSoc.value?.gpu || '—' },
])

const detailRows = computed(() => {
  const soc = selectedSoc.value
  if (!soc) return []
  return [
    { label: 'GB6 Single', value: format(soc.Gb6?.single) },
    { label: 'GB6 Multi', value: format(soc.Gb6?.multi) },
    { label: 'socpk CPU', value: format(soc.socpk_cpu_score) },
    { label: 'Process', value: soc.process || '—' },
    { label: 'Arch', value: soc.arch || '—' },
    { label: 'Cores', value: coresText(soc) },
    { label: 'Cache', value: soc.cache || '—' },
    { label: 'GPU', value: soc.gpu || '—' },
    { label: 'Source', value: sourceLabel(soc.gb6_source) },
  ]
})

function vendorOf(soc) {
  const match = /^([A-Za-z0-9]+)[,，]/.exec(soc?.intro || '')
  return match ? match[1] : ''
}

function vendorColor(soc) {
  return vendorColors[vendorOf(soc)] || '#646262'
}

function socYear(soc) {
  const match = /[,，]\s*(\d{4})/.exec(soc?.intro || '')
  return match ? Number(match[1]) : null
}

function format(value) {
  return value == null ? '—' : Number(value).toLocaleString()
}

function rankWidth(soc) {
  return ((soc.Gb6?.[gb6Metric.value] || 0) / maxGb6.value) * 100
}

function sourceLabel(source) {
  return { 'socpk::valid': 'socpk valid', 'socpk::raw': 'socpk raw', estimated: 'needs check', none: 'missing' }[source] || source || '—'
}

function coresText(soc) {
  if (!soc?.cores) return '—'
  const labels = ['X', 'P', 'M', 'E']
  const parts = soc.cores.map((count, index) => count > 0 ? `${count}${labels[index]}` : null).filter(Boolean)
  return parts.length ? parts.join(' + ') : '—'
}

function openSoc(soc, event) {
  selectedSoc.value = soc
  const rect = event.currentTarget.getBoundingClientRect()
  window.dispatchEvent(new CustomEvent('chipviz:visual', {
    detail: { x: rect.left + rect.width / 2, y: rect.top + 36, color: vendorColor(soc), intensity: 0.9 },
  }))
}

function swapDuel() {
  const tmp = leftId.value
  leftId.value = rightId.value
  rightId.value = tmp
}
</script>

<style scoped>
.review-page {
  height: 100%;
  overflow-y: auto;
  padding: 28px;
  background: rgba(253, 252, 252, 0.82);
}

.review-hero,
.toolbar,
.gb6-head,
.duel-picks,
.duel-cards,
.cloud-view,
.gb6-view,
.duel-view {
  max-width: 1180px;
  margin-left: auto;
  margin-right: auto;
}

.review-hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--hairline);
  margin-bottom: 18px;
}

.section-tag {
  font-size: 12px;
  font-weight: 700;
  color: var(--mute);
  margin-bottom: 8px;
}

.review-hero h1 {
  font-size: clamp(28px, 4vw, 48px);
  line-height: 1.1;
  margin: 0 0 10px;
}

.review-hero p {
  max-width: 720px;
  margin: 0;
  color: var(--body);
  font-size: 14px;
  line-height: 1.7;
}

.mode-tabs,
.toolbar,
.gb6-head,
.duel-picks {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.mode-tabs button,
.swap,
.toolbar input,
.toolbar select,
.duel-picks select {
  font-family: var(--font-mono);
  border: 1px solid var(--hairline);
  background: var(--canvas);
  color: var(--ink);
  border-radius: var(--radius-sm);
}

.mode-tabs button,
.swap {
  padding: 7px 13px;
  cursor: pointer;
}

.mode-tabs button.active {
  background: var(--surface-dark);
  color: var(--canvas);
}

.mode-tabs.compact button {
  padding: 5px 10px;
  font-size: 12px;
}

.toolbar {
  margin-bottom: 22px;
}

.toolbar input,
.toolbar select,
.duel-picks select {
  padding: 8px 10px;
}

.check {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--mute);
  font-size: 12px;
}

.year-group {
  margin-bottom: 28px;
}

.year-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding-bottom: 9px;
  margin-bottom: 12px;
  border-bottom: 1px solid var(--hairline);
}

.year-head span {
  font-size: 24px;
  font-weight: 700;
}

.year-head small,
.soc-card small,
.rank-name small,
.duel-card p {
  color: var(--mute);
}

.soc-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 10px;
}

.soc-card,
.rank-row,
.duel-card,
.duel-table,
.review-detail {
  background: var(--canvas);
  border: 1px solid var(--hairline);
  border-radius: var(--radius-sm);
}

.soc-card {
  text-align: left;
  padding: 13px;
  cursor: pointer;
  border-top: 3px solid var(--vendor);
  transition: transform 0.18s, border-color 0.18s, background 0.18s;
}

.soc-card:hover,
.rank-row:hover {
  transform: translateY(-2px);
  border-color: var(--hairline-strong);
  background: var(--surface-soft);
}

.vendor-pill {
  display: inline-block;
  padding: 2px 7px;
  margin-bottom: 8px;
  background: var(--vendor);
  color: var(--canvas);
  border-radius: var(--radius-sm);
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
}

.soc-card strong {
  display: block;
  font-size: 14px;
  margin-bottom: 4px;
}

.mini-scores {
  display: flex;
  gap: 10px;
  margin-top: 10px;
  font-size: 11px;
  color: var(--body);
}

.gb6-head {
  justify-content: space-between;
  margin-bottom: 12px;
  color: var(--mute);
  font-size: 12px;
}

.rank-board {
  max-width: 1180px;
  margin: 0 auto;
  border: 1px solid var(--hairline);
}

.rank-row {
  display: grid;
  grid-template-columns: 58px minmax(220px, 1.8fr) minmax(140px, 2fr) 90px 90px;
  gap: 12px;
  align-items: center;
  width: 100%;
  padding: 10px 12px;
  border-width: 0 0 1px;
  text-align: left;
  cursor: pointer;
}

.rank {
  color: var(--mute);
  font-weight: 700;
}

.rank.top {
  color: var(--ink);
}

.rank-name {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 4px 8px;
  min-width: 0;
}

.rank-name i {
  grid-row: span 2;
  width: 8px;
  height: 8px;
  margin-top: 6px;
  border-radius: 50%;
}

.rank-name strong,
.rank-name small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rank-bar {
  height: 18px;
  background: var(--surface-card);
  border-radius: 999px;
  overflow: hidden;
}

.rank-bar i {
  display: block;
  height: 100%;
}

.rank-score {
  text-align: right;
  font-weight: 700;
}

.source-tag {
  color: var(--mute);
  font-size: 11px;
}

.duel-picks {
  grid-template-columns: 1fr auto 1fr;
  margin-bottom: 14px;
}

.duel-picks label {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
}

.duel-picks label span {
  font-weight: 700;
}

.duel-picks select {
  min-width: 0;
  flex: 1;
}

.duel-cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 14px;
}

.duel-card {
  padding: 16px;
  border-top: 3px solid var(--vendor);
}

.duel-card h2 {
  margin: 0 0 4px;
  font-size: 18px;
}

.duel-table {
  max-width: 1180px;
  margin: 0 auto;
  overflow: hidden;
}

.duel-row {
  display: grid;
  grid-template-columns: 140px 1fr 1fr;
  gap: 12px;
  padding: 11px 13px;
  border-bottom: 1px solid var(--hairline);
  font-size: 13px;
}

.duel-row:last-child {
  border-bottom: none;
}

.duel-row span {
  color: var(--mute);
}

.review-detail {
  position: fixed;
  top: 72px;
  right: 20px;
  bottom: 48px;
  z-index: 40;
  width: 430px;
  max-width: calc(100vw - 40px);
  overflow-y: auto;
  padding: 20px;
  box-shadow: 0 8px 40px rgba(15, 0, 0, 0.12);
}

.review-detail .close {
  float: right;
  border: none;
  background: var(--surface-card);
  padding: 4px 8px;
  border-radius: var(--radius-sm);
}

.review-detail h2 {
  clear: both;
  margin: 8px 0 4px;
}

.review-detail p {
  color: var(--body);
  margin: 0 0 14px;
}

.detail-grid {
  display: grid;
  gap: 8px;
}

.detail-grid div {
  display: grid;
  grid-template-columns: 110px 1fr;
  gap: 10px;
  padding: 9px 0;
  border-bottom: 1px solid var(--hairline);
}

.detail-grid span {
  color: var(--mute);
}

.note {
  padding: 12px;
  background: var(--surface-soft);
  border-radius: var(--radius-sm);
}

.review-panel-enter-active,
.review-panel-leave-active {
  transition: transform 0.3s, opacity 0.25s;
}

.review-panel-enter-from,
.review-panel-leave-to {
  transform: translateX(100%);
  opacity: 0;
}

@media (max-width: 820px) {
  .review-page {
    padding: 18px 14px 72px;
  }

  .review-hero,
  .duel-cards,
  .duel-picks {
    flex-direction: column;
    align-items: stretch;
    grid-template-columns: 1fr;
  }

  .rank-row {
    grid-template-columns: 46px 1fr 90px;
  }

  .rank-bar,
  .source-tag {
    display: none;
  }

  .duel-row {
    grid-template-columns: 100px 1fr 1fr;
  }
}
</style>
