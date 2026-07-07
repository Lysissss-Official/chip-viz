<template>
  <canvas ref="canvasRef" class="visual-canvas"></canvas>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const canvasRef = ref(null)

const palette = [
  '#007aff', '#ff9f0a', '#ff3b30', '#30d158', '#5ac8fa',
  '#ff6b9c', '#8e44ad', '#f39c12', '#1abc9c', '#e74c3c',
]

const scenes = []
let animFrame = null
let width = 0
let height = 0
let dragging = false
let pointerDownX = 0
let pointerDownY = 0
let pointerMoved = false
let ignoreNextClick = false
let sequence = 0
let sceneTypeIndex = 0

function colorAt(seed, fallback) {
  return fallback || palette[Math.abs(seed) % palette.length]
}

function clamp01(n) {
  return Math.max(0, Math.min(1, n))
}

function easeOut(t) {
  return 1 - Math.pow(1 - t, 3)
}

function easeInOut(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function rgba(hex, alpha) {
  const v = hex.replace('#', '')
  const r = parseInt(v.slice(0, 2), 16)
  const g = parseInt(v.slice(2, 4), 16)
  const b = parseInt(v.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

class Scene {
  constructor(type, x, y, color, duration = 62) {
    this.type = type
    this.x = x
    this.y = y
    this.color = color
    this.alt = palette[(palette.indexOf(color) + 3 + palette.length) % palette.length] || '#ff9f0a'
    this.life = duration
    this.maxLife = duration
    this.phase = sequence++
  }

  update() {
    this.life--
  }

  draw(ctx) {
    const t = clamp01(1 - this.life / this.maxLife)
    const e = easeOut(t)
    const a = 1 - t
    if (this.type === 0) drawMikuTapCircle(ctx, this, e, a)
    else if (this.type === 1) drawPanelWipe(ctx, this, e, a)
    else if (this.type === 2) drawRhythmBars(ctx, this, e, a)
    else drawLogoBeat(ctx, this, e, a)
  }

  get alive() {
    return this.life > 0
  }
}

function drawMikuTapCircle(ctx, scene, e, alpha) {
  const maxR = Math.max(width, height) * 0.58
  ctx.save()
  ctx.globalAlpha = 0.18 * alpha
  ctx.fillStyle = scene.color
  ctx.beginPath()
  ctx.arc(scene.x, scene.y, maxR * e, 0, Math.PI * 2)
  ctx.fill()

  ctx.globalAlpha = 0.72 * alpha
  ctx.strokeStyle = scene.color
  ctx.lineWidth = 10 * (1 - e) + 2
  ctx.beginPath()
  ctx.arc(scene.x, scene.y, 34 + maxR * 0.22 * e, 0, Math.PI * 2)
  ctx.stroke()

  ctx.globalAlpha = 0.44 * alpha
  ctx.strokeStyle = scene.alt
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.arc(scene.x, scene.y, 72 + maxR * 0.12 * e, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

function drawPanelWipe(ctx, scene, e, alpha) {
  const p = easeInOut(e)
  const blockW = width * 0.28
  ctx.save()
  ctx.globalAlpha = 0.2 * alpha
  ctx.fillStyle = scene.color
  ctx.fillRect(0, 0, width, height)

  ctx.globalAlpha = 0.58 * alpha
  ctx.fillStyle = scene.color
  ctx.fillRect(-blockW + p * (scene.x + blockW), 0, blockW, height)
  ctx.fillStyle = scene.alt
  ctx.fillRect(width - p * (width - scene.x + blockW), 0, blockW, height)

  ctx.globalAlpha = 0.42 * alpha
  ctx.fillStyle = scene.color
  ctx.fillRect(0, scene.y - 22, width * p, 44)
  ctx.restore()
}

function drawRhythmBars(ctx, scene, e, alpha) {
  const count = 9
  const gap = width / count
  const pulse = Math.sin(e * Math.PI)
  ctx.save()
  ctx.globalAlpha = 0.46 * alpha
  for (let i = 0; i < count; i++) {
    const h = height * (0.18 + 0.42 * pulse * ((i % 3) + 1) / 3)
    const y = i % 2 ? scene.y - h / 2 : scene.y + h / 2 - h
    ctx.fillStyle = i % 2 ? scene.color : scene.alt
    ctx.fillRect(i * gap + 5, y, gap - 10, h)
  }
  ctx.restore()
}

function drawLogoBeat(ctx, scene, e, alpha) {
  const size = 58 + 80 * Math.sin(e * Math.PI)
  const spread = 70 + 140 * e
  const marks = ['[', '+', 'x', ']']
  ctx.save()
  ctx.translate(scene.x, scene.y)
  ctx.font = `700 ${size}px JetBrains Mono, monospace`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.globalAlpha = 0.58 * alpha
  for (let i = 0; i < marks.length; i++) {
    const angle = -Math.PI / 2 + i * Math.PI / 2
    ctx.fillStyle = i % 2 ? scene.alt : scene.color
    ctx.fillText(marks[i], Math.cos(angle) * spread, Math.sin(angle) * spread)
  }
  ctx.globalAlpha = 0.2 * alpha
  ctx.fillStyle = scene.color
  ctx.fillRect(-width / 2, -12, width, 24)
  ctx.restore()
}

function pushScene(type, x, y, color, duration) {
  scenes.push(new Scene(type, x, y, color, duration))
  while (scenes.length > 2) scenes.shift()
}

function nextSceneType() {
  const type = sceneTypeIndex
  sceneTypeIndex = (sceneTypeIndex + 1) % 4
  return type
}

function trigger(x, y, color, type = nextSceneType(), duration = 62) {
  pushScene(type, x, y, colorAt(sequence, color), duration)
}

function burst(x, y, color, intensity = 1) {
  trigger(x, y, color, nextSceneType(), Math.floor(58 * intensity))
}

function softPulse(x, y, color) {
  trigger(x, y, color, 0, 38)
}

function animate() {
  const ctx = canvasRef.value?.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, width, height)
  for (let i = scenes.length - 1; i >= 0; i--) {
    scenes[i].update()
    scenes[i].draw(ctx)
    if (!scenes[i].alive) scenes.splice(i, 1)
  }
  animFrame = requestAnimationFrame(animate)
}

function handleResize() {
  const canvas = canvasRef.value
  if (!canvas) return
  const dpr = window.devicePixelRatio || 1
  width = window.innerWidth
  height = window.innerHeight
  canvas.width = width * dpr
  canvas.height = height * dpr
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`
  canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0)
}

function isInteractiveTarget(target) {
  return Boolean(target?.closest?.('button, a, input, select, textarea, summary, [role="button"], .chip-card, .family-chip, .rank-row, .soc-node, .die-zone'))
}

function handleClick(e) {
  if (ignoreNextClick) {
    ignoreNextClick = false
    return
  }
  if (isInteractiveTarget(e.target)) return
  trigger(e.clientX, e.clientY, null)
}

function handleMove(e) {
  if (!dragging) return
  if (Math.abs(e.clientX - pointerDownX) + Math.abs(e.clientY - pointerDownY) > 4) {
    pointerMoved = true
  }
}

function handlePointerDown(e) {
  if (isInteractiveTarget(e.target)) return
  dragging = true
  pointerDownX = e.clientX
  pointerDownY = e.clientY
  pointerMoved = false
}

function handlePointerUp(e) {
  if (dragging && !pointerMoved && !isInteractiveTarget(e.target)) {
    trigger(e.clientX, e.clientY, null)
    ignoreNextClick = true
  }
  dragging = false
}

function handleKeyDown(e) {
  const code = e.key?.charCodeAt(0) || sequence
  trigger(
    90 + Math.random() * Math.max(width - 180, 1),
    90 + Math.random() * Math.max(height - 180, 1),
    colorAt(code),
    code % 4,
  )
}

function handleVisualEvent(e) {
  const { x, y, color, intensity = 1, soft = false } = e.detail || {}
  if (typeof x !== 'number' || typeof y !== 'number') return
  ignoreNextClick = true
  trigger(x, y, color, soft ? 0 : nextSceneType(), soft ? 32 : Math.floor(58 * intensity))
}

defineExpose({ burst, softPulse })

onMounted(() => {
  handleResize()
  window.addEventListener('resize', handleResize)
  window.addEventListener('click', handleClick)
  window.addEventListener('mousemove', handleMove)
  window.addEventListener('pointerdown', handlePointerDown)
  window.addEventListener('pointerup', handlePointerUp)
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('chipviz:visual', handleVisualEvent)
  animate()
})

onUnmounted(() => {
  cancelAnimationFrame(animFrame)
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('click', handleClick)
  window.removeEventListener('mousemove', handleMove)
  window.removeEventListener('pointerdown', handlePointerDown)
  window.removeEventListener('pointerup', handlePointerUp)
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('chipviz:visual', handleVisualEvent)
})
</script>

<style scoped>
.visual-canvas {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}
</style>
