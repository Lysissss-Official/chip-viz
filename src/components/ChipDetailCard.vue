<template>
  <div class="detail-card">
    <div class="detail-header">
      <div class="header-left">
        <span class="chip-badge" :style="{ background: brandColor }">{{ chip.brand.toUpperCase() }}</span>
        <span class="tier-badge">{{ tierLabel }}</span>
        <span class="year-badge">{{ chip.year }}</span>
      </div>
    </div>

    <div class="detail-body">
      <div class="spec-grid">
        <div class="spec-item">
          <div class="spec-label">Process</div>
          <div class="spec-value">{{ chip.process }}</div>
        </div>
        <div class="spec-item">
          <div class="spec-label">Node</div>
          <div class="spec-value monospace">{{ chip.node }}</div>
        </div>
        <div class="spec-item">
          <div class="spec-label">CPU</div>
          <div class="spec-value">{{ chip.cpu }}</div>
        </div>
        <div class="spec-item">
          <div class="spec-label">GPU</div>
          <div class="spec-value">{{ chip.gpu }}</div>
        </div>
        <div class="spec-item">
          <div class="spec-label">Spec</div>
          <div class="spec-value">{{ chip.spec }}</div>
        </div>
      </div>

      <div class="score-bar-wrap">
        <div class="score-label">
          <span>Geekbench 6</span>
          <span class="score-val">{{ formatScore(chip.gb6_multi || chip.Gb6?.multi || chip.score) }}</span>
        </div>
        <div class="gb6-row">
          <span>Single {{ formatScore(chip.gb6_single || chip.Gb6?.single) }}</span>
          <span>Multi {{ formatScore(chip.gb6_multi || chip.Gb6?.multi) }}</span>
          <span>{{ sourceLabel }}</span>
        </div>
        <div class="score-bar">
          <div
            class="score-fill"
            :style="{ width: scorePercent + '%', background: brandColor }"
          ></div>
        </div>
      </div>

      <div class="desc-block">
        <p class="desc-text">{{ chip.desc }}</p>
      </div>

      <div v-if="sourceLinks.length" class="source-block">
        <div class="source-title">Data Sources</div>
        <div class="source-links">
          <a v-for="source in sourceLinks" :key="source.href + source.label" :href="source.href" target="_blank" rel="noreferrer">
            {{ source.label }}
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { brandColors, brandNames, tierLabels } from '../data/chips.js'

const props = defineProps({
  chip: { type: Object, required: true },
})

const brandColor = computed(() => brandColors[props.chip.brand] || '#201d1d')
const brandName = computed(() => brandNames[props.chip.brand] || props.chip.brand)
const tierLabel = computed(() => tierLabels[props.chip.tier] || props.chip.tier)
const scorePercent = computed(() => Math.min(((props.chip.gb6_multi || props.chip.Gb6?.multi || props.chip.score || 0) / 12000) * 100, 100))
const sourceLabel = computed(() => {
  const source = props.chip.gb6_source
  return { 'socpk::valid': 'socpk valid', 'socpk::raw': 'socpk raw', estimated: 'needs check', none: 'missing' }[source] || source || '—'
})
const sourceLinks = computed(() => {
  const sources = props.chip.data_sources || {}
  const links = []
  if (sources.geekbench6) links.push({ label: `Geekbench · ${sourceLabel.value}`, href: sources.geekbench6 })
  for (const href of sources.specs || []) links.push({ label: sourceName(href), href })
  return [...new Map(links.map(link => [link.href, link])).values()]
})

function formatScore(value) {
  return value == null ? '—' : Number(value).toLocaleString()
}

function sourceName(href) {
  if (href.includes('nanoreview')) return 'NanoReview Specs'
  if (href.includes('techpowerup')) return 'TechPowerUp Specs'
  if (href.includes('wikipedia')) return 'Wikipedia'
  if (href.includes('qualcomm')) return 'Qualcomm'
  if (href.includes('apple')) return 'Apple'
  return new URL(href).hostname.replace(/^www\./, '')
}
</script>

<style scoped>
.detail-card {
  background: var(--canvas);
  border: 1px solid var(--hairline);
  border-radius: var(--radius-sm);
  padding: 20px 24px;
  width: 100%;
}

.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--hairline);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.chip-badge {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  color: var(--canvas);
  padding: 2px 10px;
  border-radius: var(--radius-sm);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.tier-badge {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 400;
  color: var(--mute);
  padding: 2px 10px;
  border: 1px solid var(--hairline);
  border-radius: var(--radius-sm);
}

.year-badge {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 400;
  color: var(--stone);
}

.header-right {
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 400;
  color: var(--mute);
}

.detail-body {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.spec-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}

.spec-item {
  padding: 10px 14px;
  background: var(--surface-soft);
  border-radius: var(--radius-sm);
}

.spec-label {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  color: var(--mute);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
}

.spec-value {
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 400;
  color: var(--ink);
  line-height: 1.4;
}

.score-bar-wrap {
  padding: 14px;
  background: var(--surface-soft);
  border-radius: var(--radius-sm);
}

.score-label {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 10px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  color: var(--mute);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.score-val {
  font-family: var(--font-mono);
  font-size: 20px;
  font-weight: 700;
  color: var(--ink);
}

.gb6-row {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--stone);
}

.score-bar {
  height: 6px;
  background: var(--surface-card);
  border-radius: 3px;
  overflow: hidden;
}

.score-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.desc-block {
  padding: 14px;
  background: var(--surface-soft);
  border-radius: var(--radius-sm);
}

.desc-text {
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 400;
  color: var(--body);
  line-height: 1.6;
  margin: 0;
}

.monospace {
  font-variant-numeric: tabular-nums;
}

.source-block {
  padding: 14px;
  background: var(--surface-soft);
  border-radius: var(--radius-sm);
}

.source-title {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  color: var(--mute);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.source-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.source-links a {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--ink);
  text-decoration: none;
  border: 1px solid var(--hairline);
  border-radius: var(--radius-sm);
  padding: 4px 8px;
  background: var(--canvas);
}

.source-links a:hover {
  border-color: var(--hairline-strong);
}
</style>
