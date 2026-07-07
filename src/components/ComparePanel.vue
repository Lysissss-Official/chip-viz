<template>
  <aside class="compare-panel">
    <div class="compare-head">
      <div>
        <div class="compare-label">[COMPARE]</div>
        <h2 class="compare-title">Chip Compare</h2>
      </div>
      <button class="clear-btn" :disabled="chips.length === 0" @click="$emit('clear')">Clear</button>
    </div>

    <div v-if="chips.length === 0" class="empty-state">
      Click chips in the moving grid to add them here.
    </div>

    <div v-else class="compare-table-wrap">
      <table class="compare-table">
        <thead>
          <tr>
            <th>Metric</th>
            <th v-for="chip in chips" :key="chip.id">
              <div class="chip-heading">
                <BrandLogo :brand="chip.brand" size="sm" />
                <span class="chip-name">{{ chip.name }}</span>
                <button class="remove-btn" @click="$emit('remove', chip.id)">[x]</button>
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Score</td>
            <td v-for="chip in chips" :key="chip.id" class="score-cell">
              <span>{{ chip.score.toLocaleString() }}</span>
              <div class="mini-bar"><div :style="barStyle(chip)"></div></div>
            </td>
          </tr>
          <tr><td>Brand</td><td v-for="chip in chips" :key="chip.id">{{ brandNames[chip.brand] || chip.brand }}</td></tr>
          <tr><td>Year</td><td v-for="chip in chips" :key="chip.id">{{ chip.year }}</td></tr>
          <tr><td>Tier</td><td v-for="chip in chips" :key="chip.id">{{ tierLabels[chip.tier] || chip.tier }}</td></tr>
          <tr><td>Process</td><td v-for="chip in chips" :key="chip.id">{{ chip.process }}</td></tr>
          <tr><td>Node</td><td v-for="chip in chips" :key="chip.id">{{ chip.node }}</td></tr>
          <tr><td>CPU</td><td v-for="chip in chips" :key="chip.id">{{ chip.cpu }}</td></tr>
          <tr><td>GPU</td><td v-for="chip in chips" :key="chip.id">{{ chip.gpu }}</td></tr>
          <tr><td>Spec</td><td v-for="chip in chips" :key="chip.id">{{ chip.spec }}</td></tr>
        </tbody>
      </table>
    </div>
  </aside>
</template>

<script setup>
import { brandColors, brandNames, tierLabels } from '../data/chips.js'
import BrandLogo from './BrandLogo.vue'

defineProps({
  chips: { type: Array, default: () => [] },
})

defineEmits(['remove', 'clear'])

function barStyle(chip) {
  return {
    width: `${Math.min((chip.score / 12000) * 100, 100)}%`,
    background: brandColors[chip.brand] || '#201d1d',
  }
}
</script>

<style scoped>
.compare-panel {
  position: fixed;
  left: 20px;
  right: 20px;
  bottom: 48px;
  max-height: 46vh;
  background: var(--canvas);
  border: 1px solid var(--hairline);
  border-radius: var(--radius-sm);
  box-shadow: 0 8px 40px rgba(15, 0, 0, 0.12);
  z-index: 30;
  overflow: hidden;
}

.compare-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--hairline);
  background: var(--canvas);
}

.compare-label {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  color: var(--mute);
}

.compare-title {
  font-family: var(--font-mono);
  font-size: 16px;
  font-weight: 700;
  color: var(--ink);
  line-height: 1.3;
}

.clear-btn,
.remove-btn {
  font-family: var(--font-mono);
  border: 1px solid var(--hairline);
  background: var(--canvas);
  color: var(--ink);
  border-radius: var(--radius-sm);
  cursor: pointer;
}

.clear-btn {
  padding: 6px 12px;
  font-size: 12px;
}

.clear-btn:disabled {
  color: var(--ash);
  cursor: not-allowed;
}

.remove-btn {
  padding: 2px 6px;
  font-size: 11px;
}

.empty-state {
  padding: 30px 16px;
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--mute);
}

.compare-table-wrap {
  overflow: auto;
  max-height: calc(46vh - 66px);
}

.compare-table {
  min-width: 860px;
  width: 100%;
  border-collapse: collapse;
  font-family: var(--font-mono);
  font-size: 12px;
}

.compare-table th,
.compare-table td {
  vertical-align: top;
  text-align: left;
  padding: 10px 12px;
  border-bottom: 1px solid var(--hairline);
  border-right: 1px solid var(--hairline);
}

.compare-table th:first-child,
.compare-table td:first-child {
  position: sticky;
  left: 0;
  z-index: 2;
  width: 110px;
  min-width: 110px;
  background: var(--surface-soft);
  font-weight: 700;
  color: var(--ink);
}

.compare-table thead th {
  position: sticky;
  top: 0;
  z-index: 3;
  background: var(--canvas);
}

.compare-table thead th:first-child {
  z-index: 4;
}

.chip-heading {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 8px;
  min-width: 190px;
}

.chip-name {
  font-size: 12px;
  font-weight: 700;
  white-space: pre-line;
}

.score-cell span {
  display: inline-block;
  margin-bottom: 6px;
  font-weight: 700;
}

.mini-bar {
  height: 5px;
  width: 100%;
  background: var(--surface-card);
  border-radius: 999px;
  overflow: hidden;
}

.mini-bar div {
  height: 100%;
  border-radius: inherit;
}

@media (max-width: 768px) {
  .compare-panel {
    left: 0;
    right: 0;
    bottom: 0;
    max-height: 58vh;
  }

  .compare-table-wrap {
    max-height: calc(58vh - 66px);
  }
}
</style>
