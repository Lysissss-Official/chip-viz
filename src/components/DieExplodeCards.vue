<template>
  <div class="die-cards-panel">
    <div class="card-list">
      <div
        v-for="zone in zones"
        :key="zone.id"
        class="zone-card"
        :class="{ active: hoverZone === zone.id }"
        @mouseenter="hoverZone = zone.id"
        @mouseleave="hoverZone = null"
        @click="drillLayer = drillLayer === zone ? null : zone"
      >
        <div class="zone-header">
          <span class="zone-badge" :style="{ background: zone.stroke || zone.fill }">{{ zone.label }}</span>
          <span class="zone-icon-text">{{ zone.icon }}</span>
          <span class="zone-count">{{ zone.subs.length }} units</span>
        </div>
        <div class="zone-subs">
          <span v-for="(sub, si) in zone.subs" :key="si" class="sub-tag" :style="{ borderColor: sub.fill || zone.fill, color: sub.fill || zone.fill }">
            {{ sub.label }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { brandColors } from '../data/chips.js'

const props = defineProps({
  soc: { type: Object, default: null },
})

const hoverZone = ref(null)
const drillLayer = ref(null)

const zones = computed(() => {
  if (!props.soc) return []
  const color = brandColors[props.soc.brand] || '#555'
  const coresArr = parseCores(props.soc)
  const coreLabels = ['P', 'E', 'M', 'L']
  const coreColors = [color, soften(color, 0.35), soften(color, 0.22), soften(color, 0.48)]
  const totalCores = coresArr.reduce((a, b) => a + b, 0)

  const cpuSubs = []
  for (let ti = 0; ti < coresArr.length; ti++)
    for (let j = 0; j < coresArr[ti]; j++)
      cpuSubs.push({ label: coreLabels[ti] || 'C', fill: coreColors[ti] || color })

  const gpuCount = parseGpuCores(props.soc)
  const gpuSubs = []
  for (let i = 0; i < Math.min(gpuCount, 24); i++) gpuSubs.push({ label: 'CU', fill: '#9b59b6' })

  const cacheDesc = props.soc.cache ? props.soc.cache.slice(0, 30) : 'L2+L3+SLC'
  const cacheSubs = [
    { label: 'SLC', fill: '#f1c40f' },
    { label: 'L2$', fill: '#e67e22' }, { label: 'L2$', fill: '#e67e22' }, { label: 'L2$', fill: '#e67e22' },
  ]

  const npuSubs = []
  for (let i = 0; i < 9; i++) npuSubs.push({ label: 'MAC', fill: '#27ae60' })

  return [
    { id: 'cpu', icon: '🧠', label: 'CPU', detail: `${totalCores}-Core`, fill: color, stroke: color, subs: cpuSubs },
    { id: 'gpu', icon: '🎮', label: 'GPU', detail: props.soc.gpu || '', fill: '#8e44ad', stroke: '#7d3c98', subs: gpuSubs },
    { id: 'cache', icon: '💾', label: 'Cache', detail: cacheDesc, fill: '#f39c12', stroke: '#d68910', subs: cacheSubs },
    { id: 'npu', icon: '🧬', label: 'NPU', detail: 'Neural Engine', fill: '#2ecc71', stroke: '#27ae60', subs: npuSubs },
    { id: 'memory', icon: '💿', label: 'Memory', detail: 'LPDDR5X', fill: '#3498db', stroke: '#2980b9', subs: [{ label: 'CH0', fill: '#2980b9' }, { label: 'CH1', fill: '#2980b9' }] },
    { id: 'media', icon: '📷', label: 'ISP', detail: 'Media Engine', fill: '#e74c3c', stroke: '#c0392b', subs: [{ label: 'ISP', fill: '#c0392b' }, { label: 'Codec', fill: '#c0392b' }] },
    { id: 'io', icon: '🔌', label: 'I/O', detail: 'PCIe · USB', fill: '#1abc9c', stroke: '#16a085', subs: [{ label: 'PCIe', fill: '#16a085' }, { label: 'USB', fill: '#16a085' }, { label: 'DP', fill: '#16a085' }] },
    { id: 'security', icon: '🔒', label: 'Secure', detail: 'Enclave', fill: '#9b59b6', stroke: '#8e44ad', subs: [] },
    { id: 'modem', icon: '📡', label: 'Modem', detail: '5G/LTE', fill: '#e67e22', stroke: '#d35400', subs: [{ label: 'RF', fill: '#d35400' }] },
  ]
})

function parseCores(soc) {
  if (Array.isArray(soc.cores) && soc.cores.length > 0) return soc.cores
  if (soc.spec) {
    const m = soc.spec.match(/(\d+)\+(\d+)(?:\+(\d+))?(?:\+(\d+))?/)
    if (m) return m.slice(1).filter(Boolean).map(Number)
  }
  if (soc.cpu) {
    const matches = [...soc.cpu.matchAll(/(\d+)×/g)]
    if (matches.length > 0) return matches.map(m => Number(m[1]))
  }
  return [2, 4]
}

function parseGpuCores(soc) {
  const gpu = soc.gpu || ''
  const m = gpu.match(/(\d+)[- ]?core/i)
  if (m) return Number(m[1])
  return 12
}

function soften(hex, factor) {
  const v = hex.replace('#', '')
  const r = Math.min(255, parseInt(v.slice(0, 2), 16) + Math.floor(255 * factor))
  const g = Math.min(255, parseInt(v.slice(2, 4), 16) + Math.floor(255 * factor))
  const b = Math.min(255, parseInt(v.slice(4, 6), 16) + Math.floor(255 * factor))
  return '#' + [r, g, b].map(n => n.toString(16).padStart(2, '0')).join('')
}
</script>

<style scoped>
.die-cards-panel {
  padding: 4px;
}

.card-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.zone-card {
  background: var(--canvas);
  border: 1px solid var(--hairline);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s;
  box-shadow: 0 2px 12px rgba(15, 0, 0, 0.08);
  padding: 12px 14px;
}

.zone-card:hover,
.zone-card.active {
  transform: translateY(-2px);
  border-color: var(--hairline-strong);
  box-shadow: 0 4px 20px rgba(15, 0, 0, 0.12);
}

.zone-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--hairline);
}

.zone-badge {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  color: var(--canvas);
  padding: 2px 9px;
  border-radius: var(--radius-sm);
  text-transform: uppercase;
}

.zone-icon-text {
  font-size: 16px;
}

.zone-count {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--mute);
}

.zone-subs {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.sub-tag {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 500;
  padding: 3px 8px;
  border-radius: var(--radius-sm);
  border: 1px solid;
}
</style>
