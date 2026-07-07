<template>
  <div class="app-root" :class="{ 'not-entered': !entered, entering }">
    <ParticleCanvas ref="particleRef" />

    <Transition name="intro">
      <button
        v-if="!entered"
        class="intro-gate"
        :class="{ entering }"
        type="button"
        @click="enterSite"
      >
        <span class="intro-grid" />
        <span class="intro-core">
          <span class="intro-label">[CHIPVIZ]</span>
          <strong>TAP</strong>
          <small>enter processor space</small>
        </span>
        <span class="intro-scan intro-scan-a" />
        <span class="intro-scan intro-scan-b" />
      </button>
    </Transition>

    <header class="app-header">
      <div class="header-brand">
        <span class="brand-mark">[CHIPVIZ]</span>
        <span class="brand-sub">Processor Visualization</span>
      </div>
      <nav class="header-nav">
        <button class="nav-item" :class="{ active: viewMode === 'grid' }" @click="viewMode = 'grid'">Grid</button>
        <button class="nav-item" :class="{ active: viewMode === 'compare' }" @click="openCompare">Compare</button>
        <button class="nav-item" :class="{ active: viewMode === 'family' }" @click="openFamily">Family</button>
        <button class="nav-item" :class="{ active: viewMode === 'review' }" @click="openReview">Review</button>
        <button class="nav-item" :class="{ active: viewMode === 'die' }" @click="openDie">Die</button>
        <button class="theme-toggle" type="button" :title="themeTitle" @click="toggleTheme">{{ themeLabel }}</button>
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
        :chips="filteredChips"
        :selectedId="selectedChip?.id || ''"
        :compareIds="compareIds"
        :compareMode="viewMode === 'compare'"
        :introPhase="introPhase"
        @select="handleSelect"
        @compare-toggle="handleCompareToggle"
      />
      <section v-if="viewMode === 'grid' || viewMode === 'compare'" class="filter-panel">
        <input v-model="filters.query" class="filter-search" placeholder="Search chip / CPU / GPU" />
        <select v-model="filters.brand">
          <option value="all">All brands</option>
          <option v-for="brand in filterBrands" :key="brand" :value="brand">{{ brandNames[brand] || brand }}</option>
        </select>
        <select v-model="filters.tier">
          <option value="all">All tiers</option>
          <option value="flagship">Flagship</option>
          <option value="premium">Premium</option>
          <option value="mid">Mid</option>
        </select>
        <select v-model="filters.gb6">
          <option value="all">All GB6</option>
          <option value="verified">Verified</option>
          <option value="estimated">Estimated</option>
          <option value="missing">Missing</option>
        </select>
        <select v-model.number="filters.year">
          <option :value="0">All years</option>
          <option v-for="year in filterYears" :key="year" :value="year">{{ year }}</option>
        </select>
        <button class="filter-reset" @click="resetFilters">Reset</button>
      </section>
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
          <BrandLogo :brand="selectedChip.brand" size="lg" />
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
import chips from './data/chipData.json'
import { brandColors, brandNames } from './data/chips.js'
import BrandLogo from './components/BrandLogo.vue'

const particleRef = ref(null)
const entered = ref(false)
const entering = ref(false)
const introPhase = ref('ready')
const selectedIndex = ref(-1)
const viewMode = ref('grid')
const compareIds = ref([])
const showDieOverlay = ref(false)
const theme = ref('light')
const filters = ref({
  query: '',
  brand: 'all',
  tier: 'all',
  gb6: 'all',
  year: 0,
})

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

const filterBrands = computed(() => [...new Set(chips.map(chip => chip.brand).filter(Boolean))].sort())
const filterYears = computed(() => [...new Set(chips.map(chip => chip.year).filter(Boolean))].sort((a, b) => b - a))

const filteredChips = computed(() => chips.filter(chip => {
  const q = filters.value.query.trim().toLowerCase()
  if (filters.value.brand !== 'all' && chip.brand !== filters.value.brand) return false
  if (filters.value.tier !== 'all' && chip.tier !== filters.value.tier) return false
  if (filters.value.year && chip.year !== filters.value.year) return false
  if (filters.value.gb6 === 'verified' && !(chip.gb6_source === 'socpk::valid' || chip.gb6_source === 'socpk::raw' || chip.gb6_source === 'nanoreview')) return false
  if (filters.value.gb6 === 'estimated' && chip.gb6_source !== 'estimated') return false
  if (filters.value.gb6 === 'missing' && chip.gb6_source !== 'none') return false
  if (!q) return true
  return [chip.name, chip.brand, chip.cpu, chip.gpu, chip.process, chip.node]
    .some(value => String(value || '').toLowerCase().includes(q))
}))

const statusText = computed(() => {
  if (viewMode.value === 'compare') return `${compareIds.value.length} selected`
  if (viewMode.value === 'family') return 'generations'
  if (viewMode.value === 'review') return 'sjtu dataset'
  if (viewMode.value === 'die') return selectedChip.value ? selectedChip.value.name : 'no chip'
  return selectedIndex.value >= 0 ? `${selectedIndex.value + 1}/${chips.length}` : `${filteredChips.value.length}/${chips.length} chips`
})

const footerText = computed(() => {
  if (viewMode.value === 'compare') return 'Compare mode · Click chip cards to add/remove · Wheel zoom · Edge pan'
  if (viewMode.value === 'family') return 'Family mode · Timeline moves downward through generations · Click a chip generation for details'
  if (viewMode.value === 'review') return 'Review mode · Rewritten SJTU dataset · Cloud / GB6 / Duel'
  if (viewMode.value === 'die') return 'Die Shot mode · Architecture exploded view · Hover blocks for info'
  return 'Scroll or move mouse to explore · Click to select · Press [x] to close'
})

const themeLabel = computed(() => theme.value === 'dark' ? 'Light' : 'Dark')
const themeTitle = computed(() => `Switch to ${themeLabel.value} mode`)

function applyTheme(nextTheme) {
  theme.value = nextTheme
  document.documentElement.dataset.theme = nextTheme
  localStorage.setItem('chipviz-theme', nextTheme)
}

function toggleTheme() {
  applyTheme(theme.value === 'dark' ? 'light' : 'dark')
}

function handleSelect(index) {
  viewMode.value = 'grid'
  const chip = filteredChips.value[index]
  selectedIndex.value = chip ? chips.findIndex(item => item.id === chip.id) : -1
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
  const chip = filteredChips.value[index]
  if (!chip) return
  const existing = compareIds.value.indexOf(chip.id)
  if (existing >= 0) {
    compareIds.value = compareIds.value.filter(id => id !== chip.id)
  } else {
    compareIds.value = [...compareIds.value, chip.id]
  }
}

function resetFilters() {
  filters.value = { query: '', brand: 'all', tier: 'all', gb6: 'all', year: 0 }
}

function enterSite(event) {
  if (entering.value) return
  entering.value = true
  introPhase.value = 'zoomed'
  particleRef.value?.burst?.(event.clientX || window.innerWidth / 2, event.clientY || window.innerHeight / 2, '#111111', 1.4)
  window.setTimeout(() => {
    introPhase.value = 'pulling'
  }, 120)
  window.setTimeout(() => {
    entered.value = true
    entering.value = false
  }, 860)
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
  const savedTheme = localStorage.getItem('chipviz-theme')
  applyTheme(savedTheme === 'dark' ? 'dark' : 'light')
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

.app-root.not-entered .app-header,
.app-root.not-entered .app-main,
.app-root.not-entered .app-footer {
  opacity: 0;
  filter: blur(14px);
  transform: scale(0.96);
  pointer-events: none;
}

.app-root.entering .app-header,
.app-root.entering .app-main,
.app-root.entering .app-footer {
  animation: app-reveal 0.86s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.intro-gate {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  overflow: hidden;
  border: 0;
  background:
    radial-gradient(circle at 50% 48%, color-mix(in srgb, var(--canvas) 98%, white) 0 13%, var(--surface-soft) 34%, color-mix(in srgb, var(--ink) 92%, transparent) 100%);
  color: var(--ink);
  cursor: pointer;
  touch-action: manipulation;
}

.intro-gate::before,
.intro-gate::after {
  content: '';
  position: absolute;
  width: min(74vw, 680px);
  aspect-ratio: 1;
  border: 1px solid rgba(255, 255, 255, 0.34);
  border-radius: 50%;
  animation: intro-ring 3.2s cubic-bezier(0.16, 1, 0.3, 1) infinite;
}

.intro-gate::after {
  width: min(46vw, 420px);
  border-color: rgba(15, 15, 15, 0.18);
  animation-delay: -1.2s;
}

.intro-gate.entering {
  pointer-events: none;
  animation: intro-out 0.86s cubic-bezier(0.72, 0, 0.22, 1) forwards;
}

.intro-grid {
  position: absolute;
  inset: -20%;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.13) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.13) 1px, transparent 1px);
  background-size: 38px 38px;
  transform: rotate(-8deg) scale(1.08);
  opacity: 0.54;
  animation: intro-grid-drift 10s linear infinite;
}

.intro-core {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: min(58vw, 360px);
  aspect-ratio: 1;
  border: 1px solid rgba(15, 15, 15, 0.22);
  border-radius: 28px;
  background: rgba(253, 252, 252, 0.82);
  background: color-mix(in srgb, var(--canvas) 82%, transparent);
  box-shadow: 0 30px 90px rgba(0, 0, 0, 0.22), inset 0 0 0 1px rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  transform: rotate(-2deg);
  transition: transform 0.42s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.42s ease;
}

.intro-gate:hover .intro-core {
  transform: rotate(0deg) scale(1.04);
  box-shadow: 0 38px 110px rgba(0, 0, 0, 0.26), inset 0 0 0 1px rgba(255, 255, 255, 0.7);
}

.intro-label,
.intro-core small {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  color: var(--mute);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.intro-core strong {
  margin: 14px 0 10px;
  font-family: var(--font-mono);
  font-size: clamp(56px, 11vw, 118px);
  line-height: 0.9;
  letter-spacing: -0.12em;
  color: var(--ink);
}

.intro-scan {
  position: absolute;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent);
  opacity: 0.72;
}

.intro-scan-a {
  top: 34%;
  animation: intro-scan 2.8s ease-in-out infinite;
}

.intro-scan-b {
  top: 67%;
  animation: intro-scan 3.6s ease-in-out infinite reverse;
}

.intro-leave-active {
  transition: opacity 0.2s linear;
}

.intro-leave-to {
  opacity: 0;
}

@keyframes intro-ring {
  0% { transform: scale(0.72); opacity: 0; }
  28% { opacity: 1; }
  100% { transform: scale(1.18); opacity: 0; }
}

@keyframes intro-grid-drift {
  from { transform: rotate(-8deg) scale(1.08) translate3d(0, 0, 0); }
  to { transform: rotate(-8deg) scale(1.08) translate3d(38px, 38px, 0); }
}

@keyframes intro-scan {
  0%, 100% { transform: translateY(-70px); opacity: 0; }
  35%, 65% { opacity: 0.76; }
  100% { transform: translateY(90px); }
}

@keyframes intro-out {
  0% {
    clip-path: circle(100% at 50% 50%);
    filter: brightness(1);
  }
  44% {
    filter: brightness(1.45);
  }
  100% {
    clip-path: circle(0% at 50% 50%);
    filter: brightness(1.1);
  }
}

@keyframes app-reveal {
  0% { opacity: 0; filter: blur(14px); transform: scale(0.96); }
  48% { opacity: 0.65; filter: blur(5px); transform: scale(0.985); }
  100% { opacity: 1; filter: blur(0); transform: scale(1); }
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

.theme-toggle {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  color: var(--ink);
  background: var(--surface-card);
  border: 1px solid var(--hairline);
  border-radius: var(--radius-sm);
  cursor: pointer;
  padding: 5px 9px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  transition: background 0.2s, border-color 0.2s, color 0.2s;
}

.theme-toggle:hover {
  background: var(--ink);
  border-color: var(--ink);
  color: var(--canvas);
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

.filter-panel {
  position: fixed;
  left: 20px;
  top: 72px;
  z-index: 22;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  max-width: calc(100vw - 40px);
  padding: 10px;
  background: rgba(253, 252, 252, 0.84);
  background: color-mix(in srgb, var(--canvas) 84%, transparent);
  border: 1px solid var(--hairline);
  border-radius: var(--radius-sm);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.filter-panel input,
.filter-panel select,
.filter-reset {
  height: 30px;
  border: 1px solid var(--hairline);
  border-radius: var(--radius-sm);
  background: var(--canvas);
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: 11px;
}

.filter-panel input {
  width: 190px;
  padding: 0 10px;
}

.filter-panel select {
  padding: 0 8px;
}

.filter-reset {
  padding: 0 10px;
  cursor: pointer;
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
