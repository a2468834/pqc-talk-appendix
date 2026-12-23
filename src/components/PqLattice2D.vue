<script setup lang="ts">
import { computed, ref } from 'vue'

// 2D lattice explorer for approximate SVP.
// "好用基底" and "難用基底" are two bases of the SAME lattice (related by the unimodular matrix [[5,2],[2,1]]).
// With the bad basis the points are hidden, so the audience has to guess where the shortest vector is;
// "揭曉" shows it together with its coefficients, and "化簡基底" animates Lagrange–Gauss reduction
// step by step back to a good basis. The tips of b1 / b2 can also be dragged.
type Vec = [number, number]

const GOOD: [Vec, Vec] = [[2, 0], [1, 2]]
const BAD: [Vec, Vec] = [[12, 4], [5, 2]]

const b1 = ref<Vec>([...GOOD[0]])
const b2 = ref<Vec>([...GOOD[1]])
const gamma = ref(2)
const showPoints = ref(true)
const revealed = ref(true)
const busy = ref(false)
const stepText = ref('')

const W = 440
const H = 300
const UNIT = 18 // px per lattice unit
const cx = W / 2
const cy = H / 2
const toPx = ([x, y]: Vec): Vec => [cx + x * UNIT, cy - y * UNIT]

const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1]
const len = (v: Vec) => Math.hypot(v[0], v[1])
const det = computed(() => b1.value[0] * b2.value[1] - b1.value[1] * b2.value[0])

// lattice points inside the view, plus the shortest nonzero vector and its coefficients
const lattice = computed(() => {
  const pts: Vec[] = []
  let best: { v: Vec, i: number, j: number } | null = null
  if (Math.abs(det.value) < 0.2)
    return { pts, best }
  for (let i = -30; i <= 30; i++) {
    for (let j = -30; j <= 30; j++) {
      const v: Vec = [i * b1.value[0] + j * b2.value[0], i * b1.value[1] + j * b2.value[1]]
      const [px, py] = toPx(v)
      if (px >= -4 && px <= W + 4 && py >= -4 && py <= H + 4)
        pts.push(v)
      if ((i || j) && (!best || len(v) < len(best.v) - 1e-9))
        best = { v, i, j }
    }
  }
  // ±v are both shortest; keep the one with a positive leading coefficient
  if (best && (best.i < 0 || (best.i === 0 && best.j < 0)))
    best = { v: [-best.v[0], -best.v[1]], i: -best.i, j: -best.j }
  return { pts, best }
})

const lambda1 = computed(() => (lattice.value.best ? len(lattice.value.best.v) : 0))

function term(k: number, name: string, first: boolean) {
  if (k === 0)
    return ''
  const sign = k < 0 ? ' − ' : (first ? '' : ' + ')
  const mag = `${Math.abs(k)}·`
  return `${first && k < 0 ? '−' : sign}${mag}${name}`
}

const coeffText = computed(() => {
  const b = lattice.value.best
  if (!b)
    return '—'
  const t1 = term(b.i, 'b₁', true)
  return `${t1}${term(b.j, 'b₂', !t1)}`
})

// ---------- buttons ----------
function preset(p: [Vec, Vec], hide: boolean) {
  if (busy.value)
    return
  b1.value = [...p[0]]
  b2.value = [...p[1]]
  showPoints.value = !hide
  revealed.value = !hide
  stepText.value = hide ? '格點藏起來了：最短向量在哪？' : ''
}

function reveal() {
  showPoints.value = true
  revealed.value = true
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

// tween both vectors to new values
function animateTo(n1: Vec, n2: Vec, ms = 650) {
  const s1: Vec = [...b1.value]
  const s2: Vec = [...b2.value]
  const t0 = performance.now()
  return new Promise<void>((resolve) => {
    const frame = (t: number) => {
      const k = Math.min(1, (t - t0) / ms)
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2
      b1.value = [s1[0] + (n1[0] - s1[0]) * e, s1[1] + (n1[1] - s1[1]) * e]
      b2.value = [s2[0] + (n2[0] - s2[0]) * e, s2[1] + (n2[1] - s2[1]) * e]
      if (k < 1)
        requestAnimationFrame(frame)
      else resolve()
    }
    requestAnimationFrame(frame)
  })
}

// Lagrange–Gauss reduction, one visible step at a time
async function reduce() {
  if (busy.value || Math.abs(det.value) < 0.2)
    return
  busy.value = true
  let u: Vec = [...b1.value]
  let v: Vec = [...b2.value]
  for (let guard = 0; guard < 20; guard++) {
    if (dot(u, u) > dot(v, v)) {
      stepText.value = '交換 b₁、b₂（讓 b₁ 是較短的那個）';
      [u, v] = [v, u]
      await animateTo(u, v)
      await sleep(450)
    }
    const m = Math.round(dot(u, v) / dot(u, u))
    if (m === 0)
      break
    stepText.value = `b₂ ← b₂ ${m > 0 ? '−' : '+'} ${Math.abs(m) === 1 ? '' : `${Math.abs(m)}·`}b₁`
    v = [v[0] - m * u[0], v[1] - m * u[1]]
    await animateTo(u, v)
    await sleep(450)
  }
  stepText.value = '化簡完成：又短、又接近垂直，最短向量一眼可見'
  reveal()
  busy.value = false
}

// ---------- dragging ----------
const svg = ref<SVGSVGElement | null>(null)
const dragging = ref<'b1' | 'b2' | null>(null)

function onDown(which: 'b1' | 'b2', e: PointerEvent) {
  if (busy.value)
    return
  dragging.value = which
  ;(e.target as Element).setPointerCapture(e.pointerId)
}

function onMove(e: PointerEvent) {
  if (!dragging.value || !svg.value)
    return
  const r = svg.value.getBoundingClientRect()
  const x = ((e.clientX - r.left) / r.width) * W
  const y = ((e.clientY - r.top) / r.height) * H
  const v: Vec = [Math.round(((x - cx) / UNIT) * 2) / 2, Math.round(((cy - y) / UNIT) * 2) / 2]
  if (dragging.value === 'b1')
    b1.value = v
  else b2.value = v
}

function onUp() {
  dragging.value = null
}

const fmt = (n: number) => String(Math.round(n * 10) / 10)
const fmtVec = ([x, y]: Vec) => `(${fmt(x)}, ${fmt(y)})`
</script>

<template>
  <div class="pq-lat">
    <svg
      ref="svg" :viewBox="`0 0 ${W} ${H}`" class="pq-lat-svg" role="img"
      aria-label="二維格點：可拖動的兩個基底向量、最短非零向量，以及 γ 倍最短長度的圓"
      @pointermove="onMove" @pointerup="onUp" @pointerleave="onUp"
    >
      <circle v-if="revealed" :cx="cx" :cy="cy" :r="gamma * lambda1 * UNIT" class="pq-lat-ball" />
      <template v-if="showPoints">
        <circle v-for="(p, i) in lattice.pts" :key="i" :cx="toPx(p)[0]" :cy="toPx(p)[1]" r="2.6" class="pq-lat-pt" />
      </template>
      <template v-if="revealed && lattice.best">
        <line :x1="cx" :y1="cy" :x2="toPx(lattice.best.v)[0]" :y2="toPx(lattice.best.v)[1]" class="pq-lat-short" />
        <circle :cx="toPx(lattice.best.v)[0]" :cy="toPx(lattice.best.v)[1]" r="5" class="pq-lat-short-tip" />
      </template>
      <circle :cx="cx" :cy="cy" r="3.5" class="pq-lat-origin" />
      <line :x1="cx" :y1="cy" :x2="toPx(b1)[0]" :y2="toPx(b1)[1]" class="pq-lat-b pq-lat-b1" />
      <line :x1="cx" :y1="cy" :x2="toPx(b2)[0]" :y2="toPx(b2)[1]" class="pq-lat-b pq-lat-b2" />
      <circle :cx="toPx(b1)[0]" :cy="toPx(b1)[1]" r="9" class="pq-lat-handle pq-lat-b1" @pointerdown="onDown('b1', $event)" />
      <circle :cx="toPx(b2)[0]" :cy="toPx(b2)[1]" r="9" class="pq-lat-handle pq-lat-b2" @pointerdown="onDown('b2', $event)" />
      <text :x="toPx(b1)[0] + 10" :y="toPx(b1)[1] - 8" class="pq-lat-lbl">b₁</text>
      <text :x="toPx(b2)[0] + 10" :y="toPx(b2)[1] - 8" class="pq-lat-lbl">b₂</text>
    </svg>

    <div class="pq-lat-side">
      <div class="pq-lat-btns">
        <button :disabled="busy" @click="preset(GOOD, false)">好用基底</button>
        <button :disabled="busy" @click="preset(BAD, true)">難用基底（同一個格）</button>
        <button :disabled="busy || revealed" @click="reveal">揭曉最短向量</button>
        <button :disabled="busy" @click="reduce">化簡基底</button>
      </div>
      <p class="pq-lat-step" aria-live="polite">{{ stepText }}</p>
      <dl class="pq-lat-info">
        <dt><span class="pq-lat-sw pq-lat-sw--b1" />b₁</dt><dd>{{ fmtVec(b1) }}</dd>
        <dt><span class="pq-lat-sw pq-lat-sw--b2" />b₂</dt><dd>{{ fmtVec(b2) }}</dd>
        <dt><span class="pq-lat-sw pq-lat-sw--short" />最短向量</dt>
        <dd v-if="revealed && lattice.best">長 {{ lambda1.toFixed(2) }}<br><b>= {{ coeffText }}</b></dd>
        <dd v-else>？</dd>
      </dl>
      <label class="pq-lat-ctl">
        <span>γ = {{ gamma.toFixed(1) }}</span>
        <input v-model.number="gamma" type="range" min="1" max="4" step="0.1">
      </label>
    </div>
  </div>
</template>

<style scoped>
.pq-lat {
  display: grid;
  grid-template-columns: 1fr 15rem;
  gap: 1.2rem;
  align-items: start;
  margin-top: 0.6rem;
}

/* narrow screens: controls go under the plot */
@media (max-width: 640px) {
  .pq-lat {
    grid-template-columns: 1fr;
  }
}

.pq-lat-svg {
  width: 100%;
  background: var(--pq-surface);
  border: 1px solid var(--pq-rule);
  border-radius: 8px;
  touch-action: none;
}

.pq-lat-pt { fill: var(--pq-muted); }
.pq-lat-origin { fill: var(--pq-ink); }
.pq-lat-ball { fill: var(--pq-primary-tint); stroke: var(--pq-primary); stroke-width: 1.5; stroke-dasharray: 5 4; }
.pq-lat-b { stroke-width: 3; }
.pq-lat-b1 { stroke: var(--pq-secondary); fill: var(--pq-secondary); }
.pq-lat-b2 { stroke: var(--pq-primary); fill: var(--pq-primary); }
.pq-lat-short { stroke: var(--pq-emph); stroke-width: 3.5; stroke-dasharray: 2 3; }
.pq-lat-short-tip { fill: var(--pq-emph); }
.pq-lat-handle { fill-opacity: 0.25; stroke-width: 2; cursor: grab; }
.pq-lat-lbl { font-size: 14px; font-weight: 700; fill: var(--pq-ink); }

.pq-lat-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.pq-lat-btns button {
  font-size: 0.85rem;
  padding: 0.3rem 0.7rem;
  border: 1px solid var(--pq-primary);
  border-radius: 4px;
  color: var(--pq-primary);
  background: var(--pq-surface);
}

.pq-lat-btns button:hover:not(:disabled) {
  background: var(--pq-primary-tint);
}

.pq-lat-btns button:disabled {
  opacity: 0.45;
  cursor: default;
}

.pq-lat-step {
  min-height: 2.6em;
  margin: 0.6rem 0 0;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.3;
  color: var(--pq-emph);
}

.pq-lat-info {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.2rem 0.6rem;
  margin: 0.4rem 0 0.8rem;
  font-size: 0.8rem;
  font-variant-numeric: tabular-nums;
}

.pq-lat-info dt {
  display: flex;
  align-items: flex-start;
  gap: 0.3rem;
  font-weight: 700;
}

.pq-lat-info dd {
  margin: 0;
}

.pq-lat-sw {
  display: inline-block;
  width: 1.2rem;
  margin-top: 0.55em;
}

.pq-lat-sw--b1 { border-top: 3px solid var(--pq-secondary); }
.pq-lat-sw--b2 { border-top: 3px solid var(--pq-primary); }
.pq-lat-sw--short { border-top: 3px dotted var(--pq-emph); }

.pq-lat-ctl {
  display: flex;
  flex-direction: column;
  font-size: 0.8rem;
  font-weight: 700;
}

.pq-lat-ctl input {
  accent-color: var(--pq-primary);
}
</style>
