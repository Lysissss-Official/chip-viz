<template>
  <section class="family-page">
    <div class="family-hero">
      <div>
        <div class="section-tag">[FAMILY]</div>
        <h1>Chip Generations</h1>
        <p>From top to bottom, each family moves forward through time. Follow process nodes, scores, and architecture shifts across generations.</p>
      </div>
      <div class="year-rail">
        <span>{{ minYear }}</span>
        <span>{{ maxYear }}</span>
      </div>
    </div>

    <div class="families">
      <article v-for="family in families" :key="family.brand" class="family-card">
        <header class="family-head">
          <div>
            <span class="family-brand" :style="{ background: family.color }">{{ family.label }}</span>
            <h2>{{ family.title }}</h2>
          </div>
          <span class="family-count">{{ family.items.length }} gens</span>
        </header>

        <div class="timeline">
          <div
            v-for="(chip, index) in family.items"
            :key="chip.id"
            class="generation"
            :class="{ last: index === family.items.length - 1 }"
            @click="emitSelect(chip, $event)"
          >
            <div class="node-wrap">
              <span class="node" :style="{ borderColor: family.color }"><BrandLogo :brand="chip.brand" size="sm" /></span>
            </div>
            <div class="generation-card">
              <div class="generation-top">
                <span class="year">{{ chip.year }}</span>
                <span class="node-label">{{ chip.node }}</span>
                <span class="score">{{ chip.score.toLocaleString() }}</span>
              </div>
              <h3>{{ chip.name }}</h3>
              <div class="meta-row">
                <span>{{ chip.process }}</span>
                <span>{{ chip.spec }}</span>
              </div>
              <div class="score-bar">
                <div :style="{ width: scoreWidth(chip) + '%', background: family.color }"></div>
              </div>
              <p>{{ chip.desc }}</p>
            </div>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import chips from '../data/chipData.json'
import { brandColors, brandNames } from '../data/chips.js'
import BrandLogo from './BrandLogo.vue'

const emit = defineEmits(['select'])

const preferredFamilyOrder = ['apple', 'qualcomm', 'mediatek', 'samsung', 'google', 'huawei', 'unisoc']
const familyOrder = computed(() => {
  const brands = [...new Set(chips.map(chip => chip.brand).filter(Boolean))]
  return [
    ...preferredFamilyOrder.filter(brand => brands.includes(brand)),
    ...brands.filter(brand => !preferredFamilyOrder.includes(brand)).sort(),
  ]
})

const families = computed(() => familyOrder.value
  .map(brand => {
    const items = chips
      .filter(chip => chip.brand === brand)
      .sort((a, b) => a.year - b.year || a.score - b.score)
    return {
      brand,
      items,
      color: brandColors[brand] || '#201d1d',
      label: brandNames[brand] || brand,
      title: `${brandNames[brand] || brand} Lineage`,
    }
  })
  .filter(family => family.items.length))

const minYear = computed(() => Math.min(...chips.map(chip => chip.year)))
const maxYear = computed(() => Math.max(...chips.map(chip => chip.year)))

function scoreWidth(chip) {
  return Math.min((chip.score / 12000) * 100, 100)
}

function emitSelect(chip, event) {
  const rect = event.currentTarget.getBoundingClientRect()
  window.dispatchEvent(new CustomEvent('chipviz:visual', {
    detail: {
      x: rect.left + rect.width / 2,
      y: rect.top + 32,
      color: brandColors[chip.brand],
      intensity: 0.9,
    },
  }))
  emit('select', chips.findIndex(item => item.id === chip.id))
}
</script>

<style scoped>
.family-page {
  height: 100%;
  overflow-y: auto;
  padding: 28px;
  background: rgba(253, 252, 252, 0.78);
}

.family-hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 32px;
  max-width: 1160px;
  margin: 0 auto 28px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--hairline);
}

.section-tag {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  color: var(--mute);
  margin-bottom: 8px;
}

.family-hero h1 {
  font-family: var(--font-mono);
  font-size: clamp(28px, 4vw, 48px);
  font-weight: 700;
  color: var(--ink);
  line-height: 1.1;
  margin: 0 0 12px;
}

.family-hero p {
  max-width: 680px;
  font-family: var(--font-mono);
  font-size: 14px;
  color: var(--body);
  line-height: 1.7;
  margin: 0;
}

.year-rail {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--mute);
}

.year-rail::before {
  content: '';
  width: 1px;
  height: 54px;
  background: var(--hairline-strong);
  margin-right: 6px;
}

.families {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(330px, 1fr));
  gap: 18px;
  max-width: 1160px;
  margin: 0 auto;
}

.family-card {
  background: var(--canvas);
  border: 1px solid var(--hairline);
  border-radius: var(--radius-sm);
  padding: 16px;
}

.family-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.family-brand {
  display: inline-block;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  color: var(--canvas);
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  margin-bottom: 8px;
}

.family-head h2 {
  font-family: var(--font-mono);
  font-size: 17px;
  font-weight: 700;
  color: var(--ink);
  margin: 0;
}

.family-count {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--stone);
  padding-top: 4px;
  white-space: nowrap;
}

.timeline {
  position: relative;
}

.generation {
  position: relative;
  display: grid;
  grid-template-columns: 42px 1fr;
  gap: 12px;
  padding-bottom: 14px;
  cursor: pointer;
}

.generation::before {
  content: '';
  position: absolute;
  top: 38px;
  bottom: 0;
  left: 20px;
  width: 1px;
  background: var(--hairline);
}

.generation.last::before {
  display: none;
}

.node-wrap {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: center;
}

.node {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  background: var(--canvas);
  border: 2px solid var(--ink);
  border-radius: 50%;
  font-size: 18px;
}

.generation-card {
  padding: 12px;
  background: var(--surface-soft);
  border: 1px solid var(--hairline);
  border-radius: var(--radius-sm);
  transition: transform 0.2s, border-color 0.2s, background 0.2s;
}

.generation:hover .generation-card {
  transform: translateY(-2px);
  border-color: var(--hairline-strong);
  background: var(--canvas);
}

.generation-top,
.meta-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--mute);
}

.year,
.score {
  font-weight: 700;
  color: var(--ink);
}

.node-label {
  padding: 1px 6px;
  background: var(--surface-card);
  border-radius: var(--radius-sm);
}

.generation-card h3 {
  font-family: var(--font-mono);
  font-size: 15px;
  font-weight: 700;
  color: var(--ink);
  line-height: 1.3;
  margin: 7px 0 6px;
  white-space: pre-line;
}

.score-bar {
  height: 5px;
  margin: 10px 0;
  background: var(--surface-card);
  border-radius: 999px;
  overflow: hidden;
}

.score-bar div {
  height: 100%;
  border-radius: inherit;
}

.generation-card p {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--body);
  line-height: 1.55;
  margin: 0;
}

@media (max-width: 768px) {
  .family-page {
    padding: 18px 14px 72px;
  }

  .family-hero {
    align-items: flex-start;
    flex-direction: column;
    gap: 16px;
  }

  .families {
    grid-template-columns: 1fr;
  }
}
</style>
