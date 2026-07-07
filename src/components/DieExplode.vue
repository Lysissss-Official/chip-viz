<template>
  <div class="die-page">
    <header class="die-hero">
      <div>
        <div class="section-tag">[DIE EXPLOSION]</div>
        <h1 v-if="soc">{{ soc.name }}</h1>
        <h1 v-else>Select a Chip</h1>
        <p v-if="soc" class="hero-sub">{{ soc.process || '' }}<span v-if="soc.gb6_single"> · GB6 S: {{ soc.gb6_single?.toLocaleString() }}</span><span v-if="soc.gb6_multi"> · M: {{ soc.gb6_multi?.toLocaleString() }}</span></p>
      </div>
      <div class="hero-actions">
        <select v-model="selectedId" class="chip-pick">
          <option value="">Choose a chip...</option>
          <optgroup v-for="brand in brands" :key="brand" :label="brand">
            <option v-for="s in byBrand(brand)" :key="s.id" :value="s.id">{{ s.name }} ({{ s.year }})</option>
          </optgroup>
        </select>
        <button v-if="drillLayer" class="back-btn" @click="drillLayer = null">[&lt;] Back</button>
      </div>
    </header>

    <!-- Explode slider -->
    <div v-if="soc && !drillLayer && showExplodeSlider" class="explode-bar">
      <span class="explode-label">Explode</span>
      <input type="range" v-model.number="explodeLvl" min="0" max="100" class="explode-slider" />
      <span class="explode-val">{{ explodeLvl }}%</span>
    </div>

    <div class="die-stage" ref="stageRef">
      <!-- ====== OVERVIEW: exploded cards ====== -->
      <div v-if="soc && !drillLayer" class="overview">
        <!-- Die outline (ghost) -->
        <div class="die-ghost" :style="{ background: bgColor, inset: ghostInset }">
          <span class="die-ghost-label">{{ soc.name }}</span>
        </div>

        <div class="card-grid" :style="{ gap: `${cardGap}px` }">
          <div
            v-for="zone in zones"
            :key="zone.id"
            class="zone-card"
            :class="{
              active: hoverZone === zone.id,
              'span-2': zone.colSpan === 2,
            }"
            @mouseenter="hoverZone = zone.id"
            @mouseleave="hoverZone = null"
            @click="drillLayer = zone"
          >
            <div class="zone-card-top" :style="{ background: zone.stroke || zone.fill }">
              <span class="zone-card-icon">{{ zone.icon }}</span>
              <span class="zone-card-label">{{ zone.label }}</span>
            </div>
            <div class="zone-card-body">
              <p class="zone-card-detail">{{ zone.detail }}</p>
              <div class="zone-card-subs">
                <span v-for="(sub, si) in (zone.subs || []).slice(0, 8)" :key="si" class="sub-chip" :style="{ background: sub.fill || zone.fill }">{{ sub.label }}</span>
                <span v-if="(zone.subs || []).length > 8" class="sub-more">+{{ zone.subs.length - 8 }}</span>
              </div>
              <span class="zone-card-hint">Click to drill down →</span>
            </div>
          </div>
        </div>
      </div>

      <!-- ====== DRILL LAYER: single block zoomed ====== -->
      <div v-else-if="drillLayer" class="drill-view">
        <div class="drill-header" :style="{ borderLeftColor: drillLayer.stroke || drillLayer.fill }">
          <span class="drill-icon">{{ drillLayer.icon }}</span>
          <div>
            <h2>{{ drillLayer.label }}</h2>
            <p>{{ drillLayer.detail }}</p>
          </div>
        </div>

        <div class="drill-grid">
          <div
            v-for="(sub, si) in (drillLayer.subs || [])"
            :key="si"
            class="drill-card"
            :style="{ '--accent': sub.fill || drillLayer.fill }"
          >
            <div class="drill-card-head" :style="{ background: sub.fill || drillLayer.fill }">
              {{ sub.label }}
            </div>
            <div class="drill-card-info">
              <span>Block {{ si + 1 }}</span>
              <span>{{ sub.w }}×{{ sub.h }}</span>
            </div>
          </div>
        </div>

        <div v-if="!drillLayer.subs || drillLayer.subs.length === 0" class="drill-empty">
          No sub-blocks · This is a monolithic unit
        </div>
      </div>

      <!-- ====== Empty ====== -->
      <div v-else class="empty-state">
        <span class="empty-icon">🔬</span>
        <p>Select a chip above to view its die architecture</p>
        <p class="hint">{{ mergedChips.length }} chips available</p>
      </div>
    </div>

    <footer class="die-footer">
      <span v-for="l in legends" :key="l.label" class="legend-dot">
        <i :style="{ background: l.color }"></i>{{ l.label }}
      </span>
      <span class="hint">Click cards to drill down · Slider to explode</span>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import mergedChips from '../data/mergedData.json'
import { brandColors, brandNames } from '../data/chips.js'

const props = defineProps({
  soc: { type: Object, default: null },
  showExplodeSlider: { type: Boolean, default: true },
})

const selectedId = ref('')
const explodeLvl = ref(10)
const hoverZone = ref(null)
const drillLayer = ref(null)
const stageRef = ref(null)

const soc = computed(() => mergedChips.find(c => c.id === selectedId.value) || null)

const brands = computed(() => {
  const set = new Set()
  mergedChips.forEach(c => { if (c.brand) set.add(brandNames[c.brand] || c.brand) })
  return [...set].sort()
})

function byBrand(brand) {
  return mergedChips.filter(c => (brandNames[c.brand] || c.brand) === brand)
    .sort((a, b) => (b.year || 0) - (a.year || 0))
}

const bgColor = computed(() => {
  if (!soc.value) return '#f8f7f7'
  return brandColors[soc.value.brand] ? brandColors[soc.value.brand] + '10' : '#f8f7f7'
})

const zones = computed(() => {
  if (!soc.value) return []
  const color = brandColors[soc.value.brand] || '#555'

  const coresArr = Array.isArray(soc.value.cores) ? soc.value.cores : [2, 4]
  const coreLabels = ['P', 'E', 'M', 'L']
  const coreColors = [color, soften(color, 0.35), soften(color, 0.22), soften(color, 0.48)]
  const totalCores = coresArr.reduce((a, b) => a + b, 0)

  const cpuSubs = []
  for (let ti = 0; ti < coresArr.length; ti++)
    for (let j = 0; j < coresArr[ti]; j++)
      cpuSubs.push({ label: coreLabels[ti] || 'C', fill: coreColors[ti] || color, w: 1, h: 1 })

  const gpuSubs = []
  for (let i = 0; i < 12; i++) gpuSubs.push({ label: 'CU', fill: '#9b59b6', w: 1, h: 1 })

  const cacheSubs = [
    { label: 'SLC', fill: '#f1c40f', w: 2, h: 1 },
    { label: 'L2$', fill: '#e67e22', w: 1, h: 1 },
    { label: 'L2$', fill: '#e67e22', w: 1, h: 1 },
    { label: 'L2$', fill: '#e67e22', w: 1, h: 1 },
  ]

  const npuSubs = []
  for (let i = 0; i < 9; i++) npuSubs.push({ label: 'MAC', fill: '#27ae60', w: 1, h: 1 })

  return [
    { id: 'cpu', icon: '🧠', label: 'CPU Cluster', detail: `${totalCores}-Core · ${soc.value.arch || soc.value.cpu || ''}`, fill: color, stroke: color, row: 0, col: 0, colSpan: 2, subs: cpuSubs },
    { id: 'gpu', icon: '🎮', label: 'GPU', detail: soc.value.gpu || 'Graphics', fill: '#8e44ad', stroke: '#7d3c98', row: 1, col: 0, subs: gpuSubs },
    { id: 'cache', icon: '💾', label: 'Cache / SLC', detail: soc.value.cache ? 'Multi-level Cache' : 'L2+L3+SLC', fill: '#f39c12', stroke: '#d68910', row: 1, col: 1, subs: cacheSubs },
    { id: 'npu', icon: '🧬', label: 'NPU / AI Engine', detail: 'Neural Processing Unit', fill: '#2ecc71', stroke: '#27ae60', row: 2, col: 0, subs: npuSubs },
    { id: 'memory', icon: '💿', label: 'Memory Ctrl', detail: 'LPDDR5X · Dual Channel', fill: '#3498db', stroke: '#2980b9', row: 2, col: 1, subs: [{ label: 'CH0', fill: '#2980b9', w: 1, h: 1 }, { label: 'CH1', fill: '#2980b9', w: 1, h: 1 }] },
    { id: 'media', icon: '📷', label: 'ISP / Media', detail: 'Encode · Decode · ISP', fill: '#e74c3c', stroke: '#c0392b', row: 3, col: 0, subs: [{ label: 'ISP', fill: '#c0392b', w: 1, h: 1 }, { label: 'Codec', fill: '#c0392b', w: 1, h: 1 }] },
    { id: 'io', icon: '🔌', label: 'I/O Complex', detail: 'PCIe · USB · Display', fill: '#1abc9c', stroke: '#16a085', row: 3, col: 1, subs: [{ label: 'PCIe', fill: '#16a085', w: 1, h: 1 }, { label: 'USB', fill: '#16a085', w: 1, h: 1 }, { label: 'DP', fill: '#16a085', w: 1, h: 1 }] },
    { id: 'security', icon: '🔒', label: 'Secure Enclave', detail: 'SEP · Security Processor', fill: '#9b59b6', stroke: '#8e44ad', row: 4, col: 0, subs: [] },
    { id: 'modem', icon: '📡', label: 'Modem', detail: '5G/LTE Baseband', fill: '#e67e22', stroke: '#d35400', row: 4, col: 1, subs: [{ label: 'RF', fill: '#d35400', w: 1, h: 1 }] },
  ]
})

function soften(hex, factor) {
  const v = hex.replace('#', '')
  const r = Math.min(255, parseInt(v.slice(0, 2), 16) + Math.floor(255 * factor))
  const g = Math.min(255, parseInt(v.slice(2, 4), 16) + Math.floor(255 * factor))
  const b = Math.min(255, parseInt(v.slice(4, 6), 16) + Math.floor(255 * factor))
  return '#' + [r, g, b].map(n => n.toString(16).padStart(2, '0')).join('')
}

const cardGap = computed(() => 8 + explodeLvl.value * 1.2)

const ghostInset = computed(() => {
  const pct = explodeLvl.value * 0.04
  return `${10 - pct}%`
})

const legends = [
  { label: 'CPU', color: '#555' },
  { label: 'GPU', color: '#8e44ad' },
  { label: 'Cache', color: '#f39c12' },
  { label: 'NPU', color: '#2ecc71' },
  { label: 'Memory', color: '#3498db' },
  { label: 'ISP', color: '#e74c3c' },
  { label: 'I/O', color: '#1abc9c' },
]
</script>

<style scoped>
.die-page {
  height: 100%;
  overflow-y: auto;
  padding: 20px 24px;
  background: rgba(253, 252, 252, 0.85);
}

.die-hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  max-width: 1060px;
  margin: 0 auto 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--hairline);
}

.section-tag {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  color: var(--mute);
  margin-bottom: 4px;
  display: block;
}

.die-hero h1 {
  font-family: var(--font-mono);
  font-size: clamp(22px, 3vw, 34px);
  font-weight: 700;
  color: var(--ink);
  margin: 0;
  line-height: 1.2;
}

.hero-sub {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--body);
  margin: 4px 0 0;
}

.hero-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.chip-pick {
  font-family: var(--font-mono);
  font-size: 13px;
  padding: 8px 12px;
  border: 1px solid var(--hairline);
  border-radius: var(--radius-sm);
  background: var(--canvas);
  color: var(--ink);
  min-width: 240px;
}

.back-btn {
  font-family: var(--font-mono);
  font-size: 13px;
  padding: 7px 14px;
  border: 1px solid var(--hairline);
  border-radius: var(--radius-sm);
  background: var(--canvas);
  color: var(--ink);
  cursor: pointer;
  white-space: nowrap;
}
.back-btn:hover {
  background: var(--surface-card);
}

/* ====== Explode slider ====== */
.explode-bar {
  max-width: 1060px;
  margin: 0 auto 14px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 14px;
  background: var(--surface-soft);
  border: 1px solid var(--hairline);
  border-radius: var(--radius-sm);
}

.explode-label,
.explode-val {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  color: var(--ink);
}

.explode-slider {
  flex: 1;
  -webkit-appearance: none;
  height: 4px;
  background: var(--surface-card);
  border-radius: 2px;
  outline: none;
}

.explode-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 18px;
  height: 18px;
  background: var(--ink);
  border-radius: 50%;
  cursor: pointer;
}

/* ====== Stage ====== */
.die-stage {
  max-width: 1060px;
  margin: 0 auto;
  background: var(--canvas);
  border: 1px solid var(--hairline);
  border-radius: var(--radius-sm);
  padding: 24px;
  min-height: 580px;
}

/* ====== Overview ====== */
.overview {
  position: relative;
  min-height: 700px;
}

.die-ghost {
  position: absolute;
  border-radius: 24px;
  transition: inset 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  pointer-events: none;
}

.die-ghost-label {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-family: var(--font-mono);
  font-size: 36px;
  font-weight: 700;
  color: rgba(15, 0, 0, 0.06);
  letter-spacing: 12px;
}

.card-grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  transition: gap 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.zone-card {
  background: var(--canvas);
  border: 1px solid var(--hairline);
  border-radius: 10px;
  cursor: pointer;
  transition: transform 0.25s, box-shadow 0.25s, border-color 0.25s;
  overflow: hidden;
}

.zone-card.span-2 {
  grid-column: 1 / -1;
}

.zone-card:hover,
.zone-card.active {
  transform: translateY(-3px);
  border-color: var(--hairline-strong);
  box-shadow: 0 8px 30px rgba(15, 0, 0, 0.1);
  z-index: 10;
}

.zone-card-top {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  color: var(--canvas);
}

.zone-card-icon {
  font-size: 18px;
}

.zone-card-label {
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 700;
}

.zone-card-body {
  padding: 12px 14px;
}

.zone-card-detail {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--body);
  margin: 0 0 10px;
  line-height: 1.4;
}

.zone-card-subs {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 10px;
}

.sub-chip {
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 500;
  color: var(--canvas);
  padding: 2px 6px;
  border-radius: 3px;
}

.sub-more {
  font-family: var(--font-mono);
  font-size: 9px;
  color: var(--mute);
  padding: 2px 4px;
}

.zone-card-hint {
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--ash);
}

/* ====== Drill view ====== */
.drill-view {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.drill-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  border-left: 4px solid;
  background: var(--surface-soft);
  border-radius: var(--radius-sm);
  margin-bottom: 20px;
}

.drill-icon {
  font-size: 36px;
}

.drill-header h2 {
  font-family: var(--font-mono);
  font-size: 20px;
  font-weight: 700;
  color: var(--ink);
  margin: 0;
}

.drill-header p {
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--body);
  margin: 2px 0 0;
}

.drill-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 10px;
}

.drill-card {
  border: 1px solid var(--hairline);
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: var(--canvas);
  transition: transform 0.2s, box-shadow 0.2s;
}

.drill-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(15, 0, 0, 0.08);
}

.drill-card-head {
  padding: 12px;
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 700;
  color: var(--canvas);
  text-align: center;
}

.drill-card-info {
  padding: 8px 10px;
  display: flex;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--mute);
}

.drill-empty {
  text-align: center;
  padding: 40px;
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--mute);
}

/* ====== Empty ====== */
.empty-state {
  text-align: center;
  color: var(--mute);
  font-family: var(--font-mono);
  padding: 60px 0;
}

.empty-icon {
  font-size: 60px;
  display: block;
  margin-bottom: 14px;
}

.hint {
  font-size: 12px;
  color: var(--ash);
}

/* ====== Footer ====== */
.die-footer {
  max-width: 1060px;
  margin: 10px auto 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--mute);
}

.legend-dot {
  display: flex;
  align-items: center;
  gap: 5px;
}

.legend-dot i {
  width: 10px;
  height: 10px;
  border-radius: 2px;
}

.legend-dot + .hint {
  margin-left: auto;
}
</style>
