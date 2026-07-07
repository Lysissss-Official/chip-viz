<template>
  <div class="app-root">
    <ParticleCanvas ref="particleRef" />

    <header class="app-header">
      <div class="header-brand">
        <span class="brand-mark">[CHIPVIZ]</span>
        <span class="brand-sub">Processor Visualization</span>
      </div>
      <nav class="header-nav">
        <button class="nav-item" :class="{ active: viewMode === 'grid' }" @click="viewMode = 'grid'">Grid</button>
        <button class="nav-item" :class="{ active: viewMode === 'family' }" @click="openFamily">Family</button>
        <button class="nav-item" :class="{ active: viewMode === 'compare' }" @click="openCompare">Compare</button>
        <button class="nav-item" :class="{ active: viewMode === 'review' }" @click="openReview">Review</button>
        <button class="nav-item" :class="{ active: viewMode === 'die' }" @click="openDie">Die</button>
        <span class="nav-chip-count">{{ statusText }}</span>
      </nav>
    </header>

    <main class="app-main">
      <!-- Die overlay panel (left side, no box) -->
      <Transition name="die-overlay-backdrop">
        <div v-if="showDieOverlay && selectedChip" class="die-overlay-backdrop" />
      </Transition>
      <Transition name="die-overlay">
        <article v-if="showDieOverlay && selectedChip" class="die-overlay">
          <DieExplodeCards :soc="selectedChip" :key="selectedChip?.id" />
        </article>
      </Transition>
      <ChipCarousel
        v-if="viewMode === 'grid' || viewMode === 'compare'"
        :selectedId="selectedChip?.id || ''"
        :compareIds="compareIds"
        :compareMode="viewMode === 'compare'"
        @select="handleSelect"
        @compare-toggle="handleCompareToggle"
      />
      <FamilyTimeline v-else-if="viewMode === 'family'" @select="handleFamilySelect" />
      <SocReview v-else-if="viewMode === 'review'" />
      <DieExplode v-else :soc="selectedChip" />
    </main>

    <Transition name="panel-backdrop">
      <div v-if="viewMode !== 'compare' && selectedChip" class="detail-panel-backdrop" />
    </Transition>
    <Transition name="panel">
      <aside v-if="viewMode !== 'compare' && selectedChip" class="detail-panel" @click.stop>
        <button class="panel-close" @click="selectedIndex = -1">[x]</button>
        <button class="panel-die" @click="showDieOverlay = !showDieOverlay">[die]</button>
        <div class="panel-header">
          <span class="panel-icon">{{ selectedChip.icon }}</span>
          <div>
            <h2 class="panel-name">{{ selectedChip.name }}</h2>
            <span class="panel-brand" :style="{ color: currentBrandColor }">{{ currentBrandName }} · {{ selectedChip.year }}</span>
          </div>
        </div>
        <ChipDetailCard :chip="selectedChip" />
      </aside>
    </Transition>

    <Transition name="compare">
      <ComparePanel
        v-if="viewMode === 'compare'"
        :chips="compareChips"
        @remove="removeCompareChip"
        @clear="compareIds = []"
      />
    </Transition>

    <footer class="app-footer">
      <span>{{ footerText }}</span>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import ParticleCanvas from './components/ParticleCanvas.vue'
import ChipCarousel from './components/ChipCarousel.vue'
import ChipDetailCard from './components/ChipDetailCard.vue'
import ComparePanel from './components/ComparePanel.vue'
import FamilyTimeline from './components/FamilyTimeline.vue'
import SocReview from './components/SocReview.vue'
import DieExplode from './components/DieExplode.vue'
import DieExplodeCards from './components/DieExplodeCards.vue'
import { chips, brandColors, brandNames } from './data/chips.js'

const particleRef = ref(null)
const selectedIndex = ref(-1)
const viewMode = ref('grid')
const compareIds = ref([])
const showDieOverlay = ref(false)

const selectedChip = computed(() => {
  if (selectedIndex.value < 0 || selectedIndex.value >= chips.length) return null
  return chips[selectedIndex.value]
})

const currentBrandColor = computed(() => {
  if (!selectedChip.value) return '#201d1d'
  return brandColors[selectedChip.value.brand] || '#201d1d'
})

const currentBrandName = computed(() => {
  if (!selectedChip.value) return ''
  return brandNames[selectedChip.value.brand] || selectedChip.value.brand
})

const compareChips = computed(() => compareIds.value
  .map(id => chips.find(chip => chip.id === id))
  .filter(Boolean))

const statusText = computed(() => {
  if (viewMode.value === 'compare') return `${compareIds.value.length} selected`
  if (viewMode.value === 'family') return 'generations'
  if (viewMode.value === 'review') return 'sjtu dataset'
  if (viewMode.value === 'die') return selectedChip.value ? selectedChip.value.name : 'no chip'
  return selectedIndex.value >= 0 ? `${selectedIndex.value + 1}/${chips.length}` : `${chips.length} chips`
})

const footerText = computed(() => {
  if (viewMode.value === 'compare') return 'Compare mode · Click chip cards to add/remove · Wheel zoom · Edge pan'
  if (viewMode.value === 'family') return 'Family mode · Timeline moves downward through generations · Click a chip generation for details'
  if (viewMode.value === 'review') return 'Review mode · Rewritten SJTU dataset · Cloud / GB6 / Duel'
  if (viewMode.value === 'die') return 'Die Shot mode · Architecture exploded view · Hover blocks for info'
  return 'Scroll or move mouse to explore · Click to select · Press [x] to close'
})

function handleSelect(index) {
  viewMode.value = 'grid'
  selectedIndex.value = index
}

function openCompare() {
  viewMode.value = 'compare'
  selectedIndex.value = -1
}

function openFamily() {
  viewMode.value = 'family'
  selectedIndex.value = -1
}

function openReview() {
  viewMode.value = 'review'
  selectedIndex.value = -1
}

function openDie() {
  viewMode.value = 'die'
}

function handleFamilySelect(index) {
  selectedIndex.value = index
}

function handleCompareToggle(index) {
  const chip = chips[index]
  if (!chip) return
  const existing = compareIds.value.indexOf(chip.id)
  if (existing >= 0) {
    compareIds.value = compareIds.value.filter(id => id !== chip.id)
  } else {
    compareIds.value = [...compareIds.value, chip.id]
  }
}

function removeCompareChip(id) {
  compareIds.value = compareIds.value.filter(compareId => compareId !== id)
}

function onKeyDown(e) {
  if (e.key === 'Escape' || e.key === 'x') {
    selectedIndex.value = -1
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
})
</script>

<style scoped>
.app-root {
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 1;
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 28px;
  height: 52px;
  background: var(--canvas);
  border-bottom: 1px solid var(--hairline);
  position: relative;
  z-index: 20;
  flex-shrink: 0;
}

.header-brand {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.brand-mark {
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 700;
  color: var(--ink);
  letter-spacing: 0.5px;
}

.brand-sub {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 400;
  color: var(--ash);
}

.header-nav {
  display: flex;
  align-items: center;
  gap: 20px;
}

.nav-item {
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 400;
  color: var(--mute);
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px 0;
  border-bottom: 2px solid transparent;
  transition: color 0.2s, border-color 0.2s;
}

.nav-item:hover {
  color: var(--ink);
}

.nav-item.active {
  color: var(--ink);
  font-weight: 500;
  border-bottom-color: var(--ash);
}

.nav-chip-count {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 400;
  color: var(--stone);
  padding-left: 8px;
  border-left: 1px solid var(--hairline);
}

.app-main {
  flex: 1;
  position: relative;
  z-index: 1;
  overflow: hidden;
}

.detail-panel {
  position: fixed;
  right: 20px;
  top: 72px;
  bottom: 48px;
  width: 420px;
  max-width: calc(100vw - 40px);
  background: var(--canvas);
  border: 1px solid var(--hairline);
  border-radius: var(--radius-sm);
  box-shadow: 0 8px 40px rgba(15, 0, 0, 0.12);
  z-index: 30;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  padding: 20px;
}

/* Blur backdrop behind right detail panel */
.detail-panel-backdrop {
  position: fixed;
  right: 0;
  top: 52px;
  bottom: 0;
  width: 500px;
  z-index: 25;
  pointer-events: none;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  mask-image: linear-gradient(to left, black 0%, black 60%, transparent 100%);
  -webkit-mask-image: linear-gradient(to left, black 0%, black 60%, transparent 100%);
}

.panel-backdrop-enter-active,
.panel-backdrop-leave-active {
  transition: opacity 0.4s ease;
}

.panel-backdrop-enter-from,
.panel-backdrop-leave-to {
  opacity: 0;
}

.panel-close {
  position: absolute;
  top: 12px;
  right: 16px;
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 500;
  color: var(--mute);
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  transition: color 0.2s, background 0.2s;
}

.panel-close:hover {
  color: var(--ink);
  background: var(--surface-card);
}

.panel-die {
  position: absolute;
  top: 12px;
  right: 60px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  color: var(--accent);
  background: none;
  border: 1px solid var(--hairline);
  cursor: pointer;
  padding: 4px 10px;
  border-radius: var(--radius-sm);
  transition: color 0.2s, background 0.2s, border-color 0.2s;
}

.panel-die:hover {
  color: var(--canvas);
  background: var(--accent);
  border-color: var(--accent);
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 18px;
  padding-right: 40px;
}

.panel-icon {
  font-size: 36px;
  line-height: 1;
}

.panel-name {
  font-family: var(--font-mono);
  font-size: 18px;
  font-weight: 700;
  color: var(--ink);
  line-height: 1.3;
  white-space: pre-line;
}

.panel-brand {
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 500;
}

.app-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 0;
  background: var(--surface-soft);
  border-top: 1px solid var(--hairline);
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--mute);
  position: relative;
  z-index: 10;
  flex-shrink: 0;
}

.panel-enter-active,
.panel-leave-active {
  transition: transform 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.3s ease;
}

.panel-enter-from {
  transform: translateX(100%);
  opacity: 0;
}

.panel-leave-to {
  transform: translateX(100%);
  opacity: 0;
}

.compare-enter-active,
.compare-leave-active {
  transition: transform 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.3s ease;
}

.compare-enter-from,
.compare-leave-to {
  transform: translateY(100%);
  opacity: 0;
}

/* Die overlay (left panel, no box) */
.die-overlay-backdrop {
  position: fixed;
  left: 0;
  top: 52px;
  bottom: 0;
  width: 400px;
  z-index: 24;
  pointer-events: none;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  mask-image: linear-gradient(to right, black 0%, black 60%, transparent 100%);
  -webkit-mask-image: linear-gradient(to right, black 0%, black 60%, transparent 100%);
}

.die-overlay-backdrop-enter-active,
.die-overlay-backdrop-leave-active {
  transition: opacity 0.4s ease;
}

.die-overlay-backdrop-enter-from,
.die-overlay-backdrop-leave-to {
  opacity: 0;
}

.die-overlay {
  position: fixed;
  left: 0;
  top: 52px;
  bottom: 0;
  width: 340px;
  max-width: 46vw;
  z-index: 25;
  overflow-y: auto;
  padding: 12px 14px;
  scrollbar-width: none;
}

.die-overlay::-webkit-scrollbar {
  display: none;
}

.die-overlay-enter-active,
.die-overlay-leave-active {
  transition: transform 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.25s;
}

.die-overlay-enter-from,
.die-overlay-leave-to {
  transform: translateX(-100%);
  opacity: 0;
}

@media (max-width: 768px) {
  .detail-panel {
    right: 0;
    top: auto;
    bottom: 0;
    left: 0;
    width: 100%;
    max-width: 100%;
    height: 55vh;
    border-radius: var(--radius-sm) var(--radius-sm) 0 0;
  }

  .panel-enter-from,
  .panel-leave-to {
    transform: translateY(100%);
  }

  .panel-name {
    font-size: 16px;
  }

  .brand-sub {
    display: none;
  }
}
</style>
