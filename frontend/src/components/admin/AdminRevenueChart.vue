<template>
  <div class="ch">
    <!-- Résumé : total de la période, ou détail de la barre touchée / survolée -->
    <div class="ch-head" aria-live="polite">
      <template v-if="active !== null && points[active]">
        <span class="ch-k">{{ points[active].full }}</span>
        <b class="ch-v tnum">{{ formatMoney(points[active].value) }}</b>
      </template>
      <template v-else>
        <span class="ch-k">Total {{ periodLabel }}</span>
        <b class="ch-v tnum">{{ formatMoney(total) }}</b>
      </template>
    </div>

    <div class="ch-plot">
      <!-- Graduation : montant maximum et moitié -->
      <div class="ch-axis" aria-hidden="true">
        <span class="tnum">{{ hasSales ? short(maxVal) : '' }}</span>
        <span class="tnum">{{ hasSales ? short(maxVal / 2) : '' }}</span>
        <span>0</span>
      </div>

      <div class="ch-area">
        <svg class="ch-svg" viewBox="0 0 300 120" preserveAspectRatio="none" role="img" :aria-label="ariaLabel">
          <line v-for="g in [4, 60, 116]" :key="g" x1="0" x2="300" :y1="g" :y2="g" class="ch-grid" />
          <g :key="barsKey" class="ch-bars">
            <rect
              v-for="(bar, idx) in bars"
              :key="idx"
              :x="bar.x"
              :y="bar.y"
              :width="bar.w"
              :height="bar.h"
              rx="3"
              :class="{ zero: bar.value === 0, on: active === idx }"
              :style="{ animationDelay: `${idx * 30}ms` }"
            />
          </g>
        </svg>
        <!-- Zones de touche / survol plus larges que les barres (utilisables au doigt) -->
        <div class="ch-hits">
          <button
            v-for="(p, idx) in points"
            :key="idx"
            type="button"
            class="ch-hit"
            :aria-label="`${p.full} : ${formatMoney(p.value)}`"
            :aria-pressed="active === idx"
            @mouseenter="active = idx"
            @mouseleave="active = null"
            @focus="active = idx"
            @blur="active = null"
            @click="active = active === idx ? null : idx"
          />
        </div>
        <p v-if="!hasSales" class="ch-empty">Aucune vente confirmée sur cette période</p>
      </div>
    </div>

    <div class="ch-lbls" aria-hidden="true">
      <span v-for="(p, idx) in points" :key="idx" :class="{ hide: !showLabel(idx) }">{{ p.label }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { formatMoney } from '../../utils/adminOrders';

const props = defineProps<{
  /** Une entrée par barre : montant, étiquette courte (axe) et libellé complet (détail) */
  points: Array<{ value: number; label: string; full: string }>;
  periodLabel: string;
}>();

const active = ref<number | null>(null);

const total = computed(() => props.points.reduce((s, p) => s + p.value, 0));
const hasSales = computed(() => total.value > 0);
const maxVal = computed(() => Math.max(...props.points.map((p) => p.value), 1));

/** Barres : largeur limitée pour qu'une période d'un jour ne donne pas un bloc géant */
const bars = computed(() => {
  const n = Math.max(props.points.length, 1);
  const slot = 300 / n;
  const w = Math.min(slot * 0.7, 36);
  return props.points.map((p, idx) => {
    const h = p.value > 0 ? Math.max(6, (p.value / maxVal.value) * 112) : 2;
    return { x: idx * slot + (slot - w) / 2, y: 116 - h, w, h, value: p.value };
  });
});

// Une étiquette sur deux au-delà de 8 barres (lisible sur téléphone), toujours la dernière
const showLabel = (idx: number) => {
  const n = props.points.length;
  return n <= 8 || idx === n - 1 || (n - 1 - idx) % 2 === 0;
};

/** 45 000 → « 45 k », 1 250 000 → « 1,3 M » (graduation compacte) */
const short = (v: number) => {
  if (v >= 1_000_000) return `${(v / 1_000_000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} M`;
  if (v >= 1_000) return `${Math.round(v / 1_000).toLocaleString('fr-FR')} k`;
  return String(Math.round(v));
};

const ariaLabel = computed(() => `Chiffre d’affaires ${props.periodLabel} : ${formatMoney(total.value)}`);

// Relance l'animation quand la période ou les montants changent
const barsKey = computed(() => props.points.map((p) => `${p.label}:${p.value}`).join('|'));

// Autre période : on revient au total (la barre sélectionnée n'existe plus)
watch(barsKey, () => {
  active.value = null;
});
</script>

<style scoped>
/* La largeur vient du cadre, jamais du contenu : 14 dates côte à côte n'élargissent plus la page */
.ch {
  contain: inline-size;
}
.ch-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--s-3);
  min-height: 28px;
  margin-bottom: var(--s-3);
}
.ch-k {
  font-size: var(--fs-sm);
  color: var(--text-muted);
}
.ch-v {
  font-family: var(--font-display);
  font-size: var(--fs-lg);
  font-weight: 500;
}

.ch-plot {
  display: flex;
  gap: var(--s-2);
}
.ch-axis {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 34px;
  flex: none;
  height: 160px;
  margin: -6px 0;
  font-size: var(--fs-2xs);
  color: var(--text-faint);
  text-align: right;
}
.ch-area {
  position: relative;
  flex: 1;
  min-width: 0;
}
.ch-svg {
  display: block;
  width: 100%;
  height: 160px;
  overflow: visible;
}
.ch-grid {
  stroke: var(--border);
  stroke-width: 1;
  stroke-dasharray: 3 4;
  vector-effect: non-scaling-stroke;
}
.ch-bars rect {
  fill: var(--accent);
  transform-box: fill-box;
  transform-origin: bottom;
  animation: bar-grow 0.6s var(--ease-out) both;
  transition: fill var(--dur-2);
}
.ch-bars rect.on {
  fill: var(--ink);
}
.ch-bars rect.zero {
  fill: var(--border-strong);
}
.ch-hits {
  position: absolute;
  inset: 0;
  display: flex;
}
.ch-hit {
  flex: 1;
  border: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
}
.ch-hit:focus-visible {
  outline: none;
  box-shadow: inset var(--focus-ring);
  border-radius: var(--r-xs);
}
.ch-empty {
  position: absolute;
  left: 50%;
  top: 42%;
  translate: -50% -50%;
  margin: 0;
  padding: 6px 12px;
  border-radius: var(--r-full);
  background: var(--surface-2);
  width: max-content;
  max-width: 92%;
  font-size: var(--fs-sm);
  text-align: center;
  color: var(--text-muted);
  pointer-events: none;
}

.ch-lbls {
  display: flex;
  margin: var(--s-2) 0 0 calc(34px + var(--s-2));
  font-size: var(--fs-2xs);
  color: var(--text-faint);
}
.ch-lbls span {
  flex: 1;
  min-width: 0;
  overflow: visible;
  text-align: center;
  white-space: nowrap;
}
.ch-lbls .hide {
  visibility: hidden;
}

@keyframes bar-grow {
  from {
    transform: scaleY(0);
  }
}
</style>
