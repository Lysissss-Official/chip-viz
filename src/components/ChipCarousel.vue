<template>
  <div
    class="scroll-shell"
    ref="shellRef"
    @wheel.prevent="onWheel"
    @mousemove="onMouseMove"
    @mouseenter="hoveringShell = true"
    @mouseleave="onShellLeave"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
  >
    <div
      class="viewport"
      :style="viewportStyle"
    >
      <div
        v-for="row in rows"
        :key="row.key"
        class="chip-row"
        :style="{ transform: `translateY(${row.y}px)` }"
      >
        <div
          v-for="placed in row.placed"
          :key="`${row.key}-${placed.chip.id}`"
          class="chip-card"
          :class="{
            hovered: hoverChipId === placed.chip.id,
            selected: placed.chip.id === selectedId,
            'compare-selected': compareIds.includes(placed.chip.id),
            [`accent-${placed.accent?.type}`]: placed.accent,
          }"
          :style="{
            transform: `translateX(${placed.x}px)`,
            opacity: placed.opacity,
            '--brand-color': brandColors[placed.chip.brand] || '#111111',
            '--accent-scale': placed.accent?.scale || 1,
          }"
          @mouseenter.stop="setHoverChip(placed.chip)"
          @mouseleave.stop="hoverChipId = ''"
          @click.stop="selectChip(placed.chip, $event)"
        >
          <div class="chip-card-inner">
            <BrandLogo :brand="placed.chip.brand" size="sm" />
            <span class="card-name">{{ placed.chip.name }}</span>
            <span class="card-score">{{ placed.chip.score.toLocaleString() }}</span>
            <span class="card-brand" :style="{ background: brandColors[placed.chip.brand] }">{{ placed.chip.brand }}</span>
            <span v-if="compareMode" class="compare-mark">{{ compareIds.includes(placed.chip.id) ? '[x]' : '[+]' }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import chips from '../data/chipData.json'
import { brandColors } from '../data/chips.js'
import BrandLogo from './BrandLogo.vue'

const props = defineProps({
  chips: { type: Array, default: () => chips },
  selectedId: { type: String, default: '' },
  compareIds: { type: Array, default: () => [] },
  compareMode: { type: Boolean, default: false },
  introPhase: { type: String, default: 'ready' },
})

const emit = defineEmits(['select', 'compare-toggle'])

const shellRef = ref(null)
const hoveringShell = ref(false)
const hoverChipId = ref('')
const zoom = ref(1)
const panX = ref(0)
const panY = ref(0)
const mouseX = ref(0)
const mouseY = ref(0)
const shellW = ref(0)
const shellH = ref(0)
const dragging = ref(false)
const dragMoved = ref(false)
const rows = ref([])
const accents = new Map()

const CHIP_GAP = 10
const CHIP_WIDTH = 120
const IDLE_DELAY = 1500
const ACCENT_INTERVAL = 1100
const EDGE_ZONE = 48
const EDGE_SPEED = 1.05
let animFrame = null
let lastTime = 0
let lastActivity = performance.now()
let lastMouseMove = 0
let lastAccent = 0
let introStart = 0
let introAnimating = false
let dragStartX = 0
let dragStartY = 0
let dragPanX = 0
let dragPanY = 0

const uniqueChips = computed(() => {
  const seen = new Set()
  return props.chips.filter(chip => {
    if (seen.has(chip.id)) return false
    seen.add(chip.id)
    return true
  })
})

const visibleChips = computed(() => uniqueChips.value)

const columnCount = computed(() => {
  const count = Math.max(1, visibleChips.value.length)
  const aspect = shellW.value && shellH.value ? shellW.value / shellH.value : 1
  const natural = Math.sqrt(count * aspect)
  const loosen = count > 60 ? 0.92 : 0.86
  return Math.max(1, Math.ceil(natural * loosen))
})

const rowCount = computed(() => Math.max(1, Math.ceil(visibleChips.value.length / columnCount.value)))

const viewportStyle = computed(() => ({
  transform: `translate(${panX.value}px, ${panY.value}px) scale(${zoom.value})`,
  transformOrigin: 'center center',
}))

function buildRows() {
  const columns = columnCount.value
  const nextRows = []
  let start = 0
  while (start < visibleChips.value.length) {
    const rowIndex = nextRows.length
    const previous = rows.value[rowIndex]
    const rowJitter = (rowIndex % 3) - 1
    const rowSize = Math.max(1, columns + rowJitter)
    const items = visibleChips.value.slice(start, start + rowSize)
    if (!items.length) break
    start += items.length
    const rowWidth = items.length * CHIP_WIDTH + Math.max(items.length - 1, 0) * CHIP_GAP
    const direction = rowIndex % 2 ? -1 : 1
    const step = CHIP_WIDTH + CHIP_GAP
    nextRows.push({
      key: `${rowIndex}-${columns}`,
      items,
      travelWidth: Math.max(rowWidth + step, shellW.value / Math.max(zoom.value, 0.4) + CHIP_WIDTH * 2),
      direction,
      offset: previous?.offset ?? -((rowIndex % 5) * step * 1.4),
      speed: previous?.speed ?? (0.22 + Math.random() * 0.22) * direction,
      placed: previous?.placed ?? [],
      y: previous?.y ?? ((rowIndex % 4) - 1.5) * 4,
    })
  }
  rows.value = nextRows
  placeRows()
}

function mod(n, m) {
  return ((n % m) + m) % m
}

function easeOutExpo(t) {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)
}

function springOut(t) {
  return 1 - Math.exp(-7.4 * t) * (Math.cos(7.2 * t) + 0.18 * Math.sin(7.2 * t))
}

function fadeOpacity(x) {
  const fade = Math.max(90, shellW.value * 0.08)
  if (x < -CHIP_WIDTH || x > shellW.value + CHIP_WIDTH) return 0
  if (x < fade) return Math.max(0, (x + CHIP_WIDTH) / (fade + CHIP_WIDTH))
  if (x > shellW.value - fade) return Math.max(0, (shellW.value + CHIP_WIDTH - x) / (fade + CHIP_WIDTH))
  return 1
}

function placeRows() {
  const now = performance.now()
  const step = CHIP_WIDTH + CHIP_GAP
  for (const row of rows.value) {
    const travelWidth = Math.max(row.travelWidth, row.items.length * step)
    row.placed = row.items.map((chip, index) => {
      const x = mod(index * step + row.offset, travelWidth) - CHIP_WIDTH
      const accent = accents.get(chip.id)
      return { chip, x, opacity: fadeOpacity(x), accent: accent && accent.until > now ? accent : null }
    })
  }
}

function markActivity() {
  lastActivity = performance.now()
  accents.clear()
}

function pruneAccents(now) {
  for (const [id, accent] of accents) {
    if (accent.until <= now) accents.delete(id)
  }
}

function triggerAmbientAccent(now) {
  if (now - lastActivity < IDLE_DELAY || now - lastAccent < ACCENT_INTERVAL) return
  const visible = rows.value.flatMap(row => row.placed).filter(placed => placed.opacity > 0.65 && !accents.has(placed.chip.id))
  if (!visible.length) return
  lastAccent = now
  const count = Math.min(2, Math.max(1, Math.floor(visible.length * 0.035)))
  const types = ['theme', 'invert', 'bloom']
  for (let i = 0; i < count; i++) {
    const picked = visible.splice(Math.floor(Math.random() * visible.length), 1)[0]
    if (!picked) break
    accents.set(picked.chip.id, {
      type: types[Math.floor(Math.random() * types.length)],
      scale: Math.random() < 0.28 ? 2 : 1,
      until: now + 1750 + Math.random() * 800,
    })
  }
}

function onWheel(e) {
  introAnimating = false
  markActivity()
  const delta = e.deltaY > 0 ? -0.06 : 0.06
  zoom.value = Math.max(0.4, Math.min(2.5, zoom.value + delta))
}

function onMouseMove(e) {
  const rect = shellRef.value?.getBoundingClientRect()
  if (!rect) return
  markActivity()
  lastMouseMove = performance.now()
  mouseX.value = e.clientX - rect.left
  mouseY.value = e.clientY - rect.top
}

function onShellLeave() {
  hoveringShell.value = false
  hoverChipId.value = ''
  mouseX.value = -999
  mouseY.value = -999
  dragging.value = false
}

function triggerVisual(chip, event, soft = false) {
  const rect = event.currentTarget.getBoundingClientRect()
  window.dispatchEvent(new CustomEvent('chipviz:visual', {
    detail: {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      color: brandColors[chip.brand],
      intensity: soft ? 0.6 : 1.1,
      soft,
    },
  }))
}

function setHoverChip(chip) {
  markActivity()
  hoverChipId.value = chip.id
}

function selectChip(chip, event) {
  if (dragMoved.value) return
  const idx = props.chips.findIndex(c => c.id === chip.id)
  if (idx >= 0) {
    triggerVisual(chip, event, false)
    emit(props.compareMode ? 'compare-toggle' : 'select', idx)
  }
}

function onPointerDown(e) {
  if (e.target?.closest?.('.chip-card')) return
  if (e.button != null && e.button !== 0) return
  introAnimating = false
  markActivity()
  dragging.value = true
  dragMoved.value = false
  dragStartX = e.clientX
  dragStartY = e.clientY
  dragPanX = panX.value
  dragPanY = panY.value
  shellRef.value?.setPointerCapture?.(e.pointerId)
}

function onPointerMove(e) {
  if (!dragging.value) return
  const dx = e.clientX - dragStartX
  const dy = e.clientY - dragStartY
  if (Math.abs(dx) + Math.abs(dy) > 4) dragMoved.value = true
  panX.value = dragPanX + dx
  panY.value = dragPanY + dy
}

function onPointerUp(e) {
  dragging.value = false
  shellRef.value?.releasePointerCapture?.(e.pointerId)
  window.setTimeout(() => { dragMoved.value = false }, 80)
}

function tick(ts) {
  if (!lastTime) lastTime = ts
  const dt = Math.min((ts - lastTime) / 16.667, 3)
  lastTime = ts
  const now = performance.now()
  pruneAccents(now)
  triggerAmbientAccent(now)

  if (introAnimating) {
    const t = Math.min((now - introStart) / 2250, 1)
    const z = springOut(t)
    const p = easeOutExpo(t)
    zoom.value = 2.72 + (1 - 2.72) * z
    panX.value = 130 * (1 - p)
    panY.value = -86 * (1 - p)
    if (t >= 1) {
      zoom.value = 1
      panX.value = 0
      panY.value = 0
      introAnimating = false
    }
  }

  const mouseFresh = now - lastMouseMove < 240
  const inBounds = mouseX.value >= 0 && mouseY.value >= 0 && mouseX.value <= shellW.value && mouseY.value <= shellH.value
  if (!dragging.value && !introAnimating && hoveringShell.value && mouseFresh && inBounds) {
    const nearLeft = mouseX.value <= EDGE_ZONE
    const nearRight = mouseX.value >= shellW.value - EDGE_ZONE
    const nearTop = mouseY.value <= EDGE_ZONE
    const nearBottom = mouseY.value >= shellH.value - EDGE_ZONE
    if (nearLeft || nearRight || nearTop || nearBottom) {
      if (nearLeft) panX.value += EDGE_SPEED * Math.pow(1 - mouseX.value / EDGE_ZONE, 2) * dt
      if (nearRight) panX.value -= EDGE_SPEED * Math.pow(1 - (shellW.value - mouseX.value) / EDGE_ZONE, 2) * dt
      if (nearTop) panY.value += EDGE_SPEED * Math.pow(1 - mouseY.value / EDGE_ZONE, 2) * dt
      if (nearBottom) panY.value -= EDGE_SPEED * Math.pow(1 - (shellH.value - mouseY.value) / EDGE_ZONE, 2) * dt
    }
  }

  if (!dragging.value) {
    const speedMul = hoveringShell.value ? 0.35 : 1
    for (const row of rows.value) row.offset += row.speed * dt * speedMul
    placeRows()
  }

  animFrame = requestAnimationFrame(tick)
}

function onResize() {
  const rect = shellRef.value?.getBoundingClientRect()
  if (!rect) return
  shellW.value = rect.width
  shellH.value = rect.height
  buildRows()
}

onMounted(() => {
  onResize()
  window.addEventListener('resize', onResize)
  animFrame = requestAnimationFrame(tick)
})

watch(() => props.chips, () => {
  panX.value = 0
  panY.value = 0
  buildRows()
}, { deep: true })

watch(() => props.introPhase, phase => {
  if (phase === 'zoomed') {
    introAnimating = false
    zoom.value = 2.72
    panX.value = 130
    panY.value = -86
    accents.clear()
    placeRows()
  } else if (phase === 'pulling') {
    introStart = performance.now()
    introAnimating = true
  }
})

onUnmounted(() => {
  cancelAnimationFrame(animFrame)
  window.removeEventListener('resize', onResize)
})
</script>

<style scoped>
.scroll-shell {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 480px;
  overflow: hidden;
  cursor: grab;
  mask-image: linear-gradient(to right, transparent 0, black 8%, black 92%, transparent 100%);
  -webkit-mask-image: linear-gradient(to right, transparent 0, black 8%, black 92%, transparent 100%);
  touch-action: none;
  user-select: none;
}

.scroll-shell:active {
  cursor: grabbing;
}

.viewport {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-content: center;
  gap: 10px;
  padding: 96px 80px 60px;
  min-height: 100%;
  min-width: 100%;
  will-change: transform;
}

.chip-row {
  position: relative;
  height: 120px;
  will-change: transform;
}

.chip-card {
  position: absolute;
  top: 0;
  left: 0;
  flex-shrink: 0;
  width: 120px;
  height: 120px;
  cursor: pointer;
  transition: opacity 0.2s linear;
  will-change: transform, opacity;
}

.chip-card-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  width: 100%;
  height: 100%;
  padding: 10px 8px;
  background: var(--canvas);
  border: 1px solid var(--hairline);
  border-radius: 12px;
  transition: transform 0.18s ease, background 0.2s, border-color 0.2s, box-shadow 0.2s, color 0.2s;
  position: relative;
}

.chip-card:hover .chip-card-inner,
.chip-card.hovered .chip-card-inner {
  transform: scale(1.12) translateY(-3px);
  border-color: var(--hairline-strong);
  background: var(--surface-soft);
  box-shadow: 0 4px 20px rgba(15, 0, 0, 0.1);
}

.chip-card:hover,
.chip-card.hovered {
  z-index: 10;
}

.chip-card:active .chip-card-inner {
  transform: scale(1.04) translateY(-1px);
}

.chip-card.selected .chip-card-inner {
  border-color: var(--ink);
  background: var(--surface-card);
  box-shadow: 0 0 0 2px var(--ink);
}

.chip-card.compare-selected .chip-card-inner {
  border-color: var(--ink);
  background: var(--surface-card);
  box-shadow: 0 0 0 2px var(--ink);
}

.chip-card.accent-theme .chip-card-inner {
  background: var(--brand-color);
  border-color: var(--brand-color);
  color: var(--canvas);
  box-shadow: 0 8px 34px color-mix(in srgb, var(--brand-color) 32%, transparent);
  animation: accent-pop 1.75s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.chip-card.accent-invert .chip-card-inner {
  background: var(--ink);
  border-color: var(--ink);
  color: var(--canvas);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.16);
  animation: accent-pop 1.65s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.chip-card.accent-bloom {
  z-index: 8;
}

.chip-card.accent-bloom .chip-card-inner {
  border-color: var(--brand-color);
  box-shadow: 0 12px 46px color-mix(in srgb, var(--brand-color) 24%, transparent);
  animation: accent-bloom 2.2s cubic-bezier(0.12, 0.86, 0.18, 1) both;
}

.chip-card.accent-theme .card-name,
.chip-card.accent-theme .card-score,
.chip-card.accent-invert .card-name,
.chip-card.accent-invert .card-score,
.chip-card.accent-theme .compare-mark,
.chip-card.accent-invert .compare-mark {
  color: currentColor;
}

.chip-card.accent-theme .brand-logo,
.chip-card.accent-invert .brand-logo {
  filter: brightness(0) invert(1);
  opacity: 0.9;
}

.chip-card.accent-theme .card-brand,
.chip-card.accent-invert .card-brand {
  background: var(--canvas) !important;
  color: var(--ink);
}

@keyframes accent-pop {
  0% { transform: scale(1); }
  18% { transform: scale(1.16) translateY(-4px); }
  62% { transform: scale(1.08) translateY(-2px); }
  100% { transform: scale(1); }
}

@keyframes accent-bloom {
  0% { transform: scale(1); }
  20% { transform: scale(var(--accent-scale)) translateY(-10px); }
  44% { transform: scale(calc(1 + (var(--accent-scale) - 1) * 0.72)) translateY(-7px); }
  72% { transform: scale(1.08) translateY(-2px); }
  100% { transform: scale(1); }
}

.card-name {
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 500;
  color: var(--ink);
  text-align: center;
  line-height: 1.2;
  white-space: pre-line;
  pointer-events: none;
  max-width: 110px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-score {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 400;
  color: var(--mute);
  pointer-events: none;
}

.card-brand {
  font-family: var(--font-mono);
  font-size: 8px;
  font-weight: 500;
  color: var(--canvas);
  padding: 1px 7px;
  border-radius: 3px;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  pointer-events: none;
}

.compare-mark {
  position: absolute;
  top: 6px;
  right: 7px;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  color: var(--ink);
  pointer-events: none;
}
</style>
