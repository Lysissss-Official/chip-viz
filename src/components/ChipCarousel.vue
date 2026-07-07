<template>
  <div
    class="scroll-shell"
    ref="shellRef"
    @wheel.prevent="onWheel"
    @mousemove="onMouseMove"
    @mouseenter="hoveringShell = true"
    @mouseleave="onShellLeave"
  >
    <div
      class="viewport"
      :style="viewportStyle"
    >
      <div
        v-for="(row, ri) in rows"
        :key="ri"
        class="scroll-row"
        :style="{ transform: `translateX(${row.offset}px)` }"
      >
        <div
          v-for="(chip, ci) in row.duplicated"
          :key="`${chip.id}-${ci}`"
          class="chip-card"
          :class="{
            hovered: hoverChipId === chip.id,
            selected: chip.id === selectedId,
            'compare-selected': compareIds.includes(chip.id),
          }"
          @mouseenter.stop="setHoverChip(chip)"
          @mouseleave.stop="hoverChipId = ''"
          @pointerdown.stop
          @click.stop="selectChip(chip, $event)"
        >
          <span class="card-icon">{{ chip.icon }}</span>
          <span class="card-name">{{ chip.name }}</span>
          <span class="card-score">{{ chip.score.toLocaleString() }}</span>
          <span class="card-brand" :style="{ background: brandColors[chip.brand] }">{{ chip.brand }}</span>
          <span v-if="compareMode" class="compare-mark">{{ compareIds.includes(chip.id) ? '[x]' : '[+]' }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { chips, brandColors } from '../data/chips.js'

const props = defineProps({
  selectedId: { type: String, default: '' },
  compareIds: { type: Array, default: () => [] },
  compareMode: { type: Boolean, default: false },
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

const ROW_COUNT = 5
const CHIP_GAP = 10
const CHIP_WIDTH = 120
const CELL_WITH_GAP = CHIP_WIDTH + CHIP_GAP

const rows = reactive([])
let animFrame = null
let lastTime = 0

const EDGE_ZONE = 60
const EDGE_SPEED = 2.5

const viewportStyle = computed(() => ({
  transform: `translate(${panX.value}px, ${panY.value}px) scale(${zoom.value})`,
  transformOrigin: 'center center',
}))

function initRows() {
  rows.splice(0, rows.length)
  const perRow = Math.ceil(chips.length / ROW_COUNT)

  for (let r = 0; r < ROW_COUNT; r++) {
    const slice = chips.slice(r * perRow, (r + 1) * perRow)
    const duplicated = [...slice, ...slice, ...slice]
    const speed = (0.25 + Math.random() * 0.55) * (Math.random() > 0.5 ? 1 : -1)
    rows.push({
      chips: slice,
      duplicated,
      offset: Math.random() * -CELL_WITH_GAP * slice.length,
      speed,
    })
  }
}

function onWheel(e) {
  const delta = e.deltaY > 0 ? -0.06 : 0.06
  zoom.value = Math.max(0.4, Math.min(2.5, zoom.value + delta))
}

function onMouseMove(e) {
  const rect = shellRef.value?.getBoundingClientRect()
  if (!rect) return
  mouseX.value = e.clientX - rect.left
  mouseY.value = e.clientY - rect.top
}

function onShellLeave() {
  hoveringShell.value = false
  hoverChipId.value = ''
  mouseX.value = -999
  mouseY.value = -999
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
  hoverChipId.value = chip.id
}

function selectChip(chip, event) {
  const idx = chips.findIndex(c => c.id === chip.id)
  if (idx >= 0) {
    triggerVisual(chip, event, false)
    emit(props.compareMode ? 'compare-toggle' : 'select', idx)
  }
}

function tick(ts) {
  if (!lastTime) lastTime = ts
  const dt = Math.min((ts - lastTime) / 16.667, 3)
  lastTime = ts

  // edge scrolling
  if (hoveringShell.value && mouseX.value >= 0 && mouseY.value >= 0) {
    const ex = EDGE_ZONE
    if (mouseX.value < ex) {
      panX.value += EDGE_SPEED * (1 - mouseX.value / ex) * dt
    } else if (mouseX.value > shellW.value - ex) {
      panX.value -= EDGE_SPEED * (1 - (shellW.value - mouseX.value) / ex) * dt
    }
    if (mouseY.value < ex) {
      panY.value += EDGE_SPEED * (1 - mouseY.value / ex) * dt
    } else if (mouseY.value > shellH.value - ex) {
      panY.value -= EDGE_SPEED * (1 - (shellH.value - mouseY.value) / ex) * dt
    }
  }

  // row auto-scroll (slower when hovering)
  const speedMul = hoveringShell.value ? 0.18 : 1.0

  for (const row of rows) {
    const setLen = row.chips.length * CELL_WITH_GAP
    row.offset += row.speed * dt * speedMul

    while (row.offset > 0) row.offset -= setLen
    while (row.offset < -setLen) row.offset += setLen
  }

  animFrame = requestAnimationFrame(tick)
}

function onResize() {
  const rect = shellRef.value?.getBoundingClientRect()
  if (!rect) return
  shellW.value = rect.width
  shellH.value = rect.height
}

onMounted(() => {
  initRows()
  onResize()
  window.addEventListener('resize', onResize)
  animFrame = requestAnimationFrame(tick)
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
  cursor: default;
}

.viewport {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 12px;
  padding: 40px;
  min-height: 100%;
  will-change: transform;
}

.scroll-row {
  display: flex;
  gap: 10px;
  will-change: transform;
}

.chip-card {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  width: 120px;
  height: 120px;
  padding: 10px 8px;
  background: var(--canvas);
  border: 1px solid var(--hairline);
  border-radius: 12px;
  cursor: pointer;
  transition: transform 0.18s ease, background 0.2s, border-color 0.2s, box-shadow 0.2s;
  position: relative;
}

.chip-card:hover,
.chip-card.hovered {
  transform: scale(1.12) translateY(-3px);
  border-color: var(--hairline-strong);
  background: var(--surface-soft);
  box-shadow: 0 4px 20px rgba(15, 0, 0, 0.1);
  z-index: 10;
}

.chip-card:active {
  transform: scale(1.04) translateY(-1px);
}

.chip-card.selected {
  border-color: var(--ink);
  background: var(--surface-card);
  box-shadow: 0 0 0 2px var(--ink);
}

.chip-card.compare-selected {
  border-color: var(--ink);
  background: var(--surface-card);
  box-shadow: 0 0 0 2px var(--ink);
}

.card-icon {
  font-size: 30px;
  line-height: 1;
  pointer-events: none;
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
