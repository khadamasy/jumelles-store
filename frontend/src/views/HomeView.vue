<template>
  <div class="home">
    <!-- ================= HÉROS ================= -->
    <section class="wrap" aria-labelledby="hero-title">
      <div class="hero">
        <div class="hero-txt">
          <span class="hero-tag"><Sparkles aria-hidden="true" />Nouvelle collection · Dakar</span>
          <h1 id="hero-title">Sacs &amp; souliers <em>qui font sourire</em> votre tenue.</h1>
          <p class="lead">
            Des pièces choisies une à une, en couleurs douces et en cuir. Commandez en 2 minutes, on confirme avec vous
            sur WhatsApp, vous payez à la livraison.
          </p>
          <div class="cta">
            <router-link to="/catalog?type=SAC" class="btn dark lg">
              Je découvre les sacs
              <ArrowRight aria-hidden="true" />
            </router-link>
            <router-link to="/catalog?type=CHAUSSURE" class="btn lg hero-btn2">Les chaussures</router-link>
          </div>
          <ul class="hero-proof">
            <li><Truck aria-hidden="true" />Livré en 24 h</li>
            <li><Banknote aria-hidden="true" />Payé à la livraison</li>
          </ul>
        </div>

        <div class="hero-vis">
          <router-link to="/product/sac-main-cuir-graine-cadenas" class="hv-main" aria-label="Sac à main à cadenas, rose poudré">
            <img src="/products/sac-cadenas-rose-poudre.jpg" alt="Sac à main à cadenas rose poudré" fetchpriority="high" />
          </router-link>
          <router-link
            to="/product/mules-nu-pieds-jacquard-brode-coffret"
            class="hv-mini"
            aria-label="Mules jacquard brodées, rose"
          >
            <img src="/products/mules-jacquard-rose-coffret.jpg" alt="Mules jacquard brodées rose dans leur coffret" />
          </router-link>
          <span class="sticker" aria-hidden="true">
            <Heart />
            Coup de cœur
          </span>
          <span class="price-chip" aria-hidden="true">
            <small>Sac à cadenas</small>
            15 000 FCFA
          </span>
        </div>
      </div>
    </section>

    <!-- ================= BANDEAU DÉFILANT ================= -->
    <div class="marq" aria-label="Nos engagements en bref">
      <div class="marq-in">
        <template v-for="n in 2" :key="n">
          <span v-for="m in marqueeItems" :key="`${n}-${m}`" :aria-hidden="n === 2 ? 'true' : undefined">
            {{ m }}<i aria-hidden="true">✦</i>
          </span>
        </template>
      </div>
    </div>

    <!-- ================= ENGAGEMENTS ================= -->
    <section class="wrap" aria-label="Nos engagements">
      <ul class="perks">
        <li v-for="(p, i) in perks" :key="p.title" class="perk" :class="`tone-${p.tone}`" :style="{ animationDelay: `${i * 70}ms` }">
          <span class="perk-ic"><component :is="p.icon" aria-hidden="true" /></span>
          <span class="perk-t">
            <b>{{ p.title }}</b>
            <span>{{ p.text }}</span>
          </span>
        </li>
      </ul>
    </section>

    <div class="wrap">
      <!-- ================= RAYONS ================= -->
      <section class="sec rv" aria-labelledby="rayons-title">
        <div class="sec-hd">
          <div>
            <span class="kicker">Nos rayons</span>
            <h2 id="rayons-title">Faites votre choix</h2>
          </div>
          <router-link to="/catalog" class="see-all">Tout voir <ArrowRight aria-hidden="true" /></router-link>
        </div>
        <div class="rayons">
          <router-link
            v-for="r in rayons"
            :key="r.label"
            :to="r.to"
            class="rayon"
            :class="`tone-${r.tone}`"
          >
            <span class="rayon-img"><img :src="r.img" alt="" loading="lazy" /></span>
            <span class="rayon-txt">
              <b>{{ r.label }}</b>
              <span>{{ r.text }}</span>
            </span>
            <span class="rayon-go" aria-hidden="true"><ArrowUpRight /></span>
          </router-link>
        </div>
      </section>

      <!-- ================= COUPS DE CŒUR ================= -->
      <section class="sec rv" aria-labelledby="rail-title">
        <div class="sec-hd">
          <div>
            <span class="kicker">En vitrine</span>
            <h2 id="rail-title">Les pièces du moment</h2>
          </div>
          <div class="rail-nav">
            <button type="button" class="ib" aria-label="Articles précédents" @click="scrollRail(-1)">
              <ChevronLeft aria-hidden="true" />
            </button>
            <button type="button" class="ib" aria-label="Articles suivants" @click="scrollRail(1)">
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
        </div>

        <div ref="railRef" class="rail" tabindex="0" aria-label="Produits du moment">
          <article v-for="(item, idx) in railProducts" :key="item.id || idx" class="rc" :class="`tone-${tones[idx % tones.length]}`">
            <router-link :to="`/product/${item.slug}`" class="rc-img" :aria-label="item.name">
              <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.name" loading="lazy" decoding="async" />
              <span v-if="item.badge" class="badge" :class="item.badge.kind">{{ item.badge.text }}</span>
            </router-link>
            <div class="rc-in">
              <router-link :to="`/product/${item.slug}`" class="rc-name" :title="item.name">{{ shortName(item.name) }}</router-link>
              <span class="rc-price tnum">{{ formatFcfa(item.price) }}</span>
              <button type="button" class="rc-add" @click="quickAddToCart(item)">
                <component :is="item.needsChoice ? ArrowRight : Plus" aria-hidden="true" />
                {{ item.needsChoice ? 'Choisir taille / coloris' : 'Ajouter au panier' }}
              </button>
            </div>
          </article>
          <router-link to="/catalog" class="rc rc-all">
            <span class="rc-all-ic"><ArrowRight aria-hidden="true" /></span>
            Toute la collection
          </router-link>
        </div>
      </section>

      <!-- ================= COMMENT COMMANDER ================= -->
      <section class="sec rv" aria-labelledby="steps-title">
        <div class="how">
          <div class="how-hd">
            <span class="kicker">Simple comme bonjour</span>
            <h2 id="steps-title">Commander en 3 étapes</h2>
            <p>Pas de carte bancaire, pas de mauvaise surprise : on vous appelle ou on vous écrit avant d'envoyer.</p>
          </div>
          <ol class="steps">
            <li v-for="(s, i) in steps" :key="s.title" class="step">
              <span class="step-n">{{ i + 1 }}</span>
              <span>
                <b>{{ s.title }}</b>
                <span>{{ s.text }}</span>
              </span>
            </li>
          </ol>
          <div class="how-cta">
            <router-link to="/catalog" class="btn dark lg">
              Je commence mon panier
              <ArrowRight aria-hidden="true" />
            </router-link>
            <a :href="waUrl" class="btn wa lg" target="_blank" rel="noopener noreferrer">
              <IconWhatsApp className="w-5 h-5" />
              Une question ? WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  Truck,
  Repeat,
  Banknote,
  ShieldCheck,
  MessageCircle,
  Sparkles,
  Heart,
} from 'lucide-vue-next';
import IconWhatsApp from '../components/icons/IconWhatsApp.vue';
import { shortName } from '../utils/text';
import { ProductService } from '../services/api';
import { buildWhatsAppSendUrl } from '../stores/phone';
import { useCartStore } from '../stores/cart';
import { useToastStore } from '../stores/toast';
import { useReveal } from '../composables/useReveal';

const router = useRouter();
const cartStore = useCartStore();
const toastStore = useToastStore();
const { rescan } = useReveal();

const products = ref<any[]>([]);
const railRef = ref<HTMLElement | null>(null);

const waUrl = buildWhatsAppSendUrl('Bonjour Jumelles Store, j’ai une question avant de commander.');

/** Teintes de fond des cartes, dans l'ordre */
const tones = ['rose', 'peach', 'sage', 'butter'] as const;

const perks = [
  { icon: Truck, tone: 'rose', title: 'Livraison 24 h à Dakar', text: 'Suivie par numéro et téléphone' },
  { icon: Repeat, tone: 'peach', title: 'Échange de pointure 48 h', text: 'Une pointure qui ne va pas : on la change' },
  { icon: MessageCircle, tone: 'sage', title: 'Confirmation WhatsApp', text: 'Commande vérifiée avec vous' },
  { icon: ShieldCheck, tone: 'butter', title: 'Paiement à la livraison', text: 'Vous payez à la remise du colis' },
];

const marqueeItems = [
  'Livraison 24h à Dakar',
  'Échange de pointure 48h',
  'Confirmation sur WhatsApp',
  'Règlement à la livraison',
];

const rayons = [
  {
    label: 'Sacs à main',
    text: 'Cadenas, cabas, besaces',
    to: '/catalog?category=sacs-a-main',
    img: '/products/sac-perfore-chaine-rose.jpg',
    tone: 'rose',
  },
  {
    label: 'Pochettes',
    text: 'Matelassées, à chaîne',
    to: '/catalog?category=pochettes-matelassees',
    img: '/products/sac-matelasse-chaine-collection.jpg',
    tone: 'peach',
  },
  {
    label: 'Mules & escarpins',
    text: 'Talons, brides bijou',
    to: '/catalog?category=mules-escarpins',
    img: '/products/mules-talon-coeur-argent.jpg',
    tone: 'sage',
  },
  {
    label: 'Sandales & tongs',
    text: 'Plates, jacquard, dorées',
    to: '/catalog?category=sandales-plates',
    img: '/products/tongs-cuir-bijou-dore.jpg',
    tone: 'butter',
  },
];

const steps = [
  { title: 'Choisissez', text: 'Ajoutez vos articles au panier, taille et coloris compris.' },
  { title: 'On confirme', text: 'Nous vous écrivons sur WhatsApp pour valider la commande.' },
  { title: 'Vous recevez', text: 'Livraison en 24 h à Dakar, paiement à la remise du colis.' },
];

const fallbackRail = [
  {
    id: 'prod-sac-1',
    variantId: 'var-birk-1',
    name: 'Sac prestige cuir et cadenas',
    price: 15000,
    slug: 'sac-main-cuir-graine-cadenas',
    imageUrl: '/products/sac-cadenas-camel.jpg',
    color: 'Camel Caramel',
    sizeOrShoeSize: 'Standard',
    maxStock: 10,
  },
  {
    id: 'prod-sac-2',
    variantId: 'var-chan-1',
    name: 'Sac matelassé à rabat et chaîne',
    price: 15000,
    slug: 'sac-matelasse-rabat-iconique-chaine',
    imageUrl: '/products/sac-matelasse-chaine-collection.jpg',
    color: 'Noir Classique',
    sizeOrShoeSize: 'Standard',
    maxStock: 10,
  },
  {
    id: 'prod-shoe-1',
    variantId: 'var-mules-coeur-blk-38',
    name: 'Mules stiletto brides cœur',
    price: 12000,
    slug: 'mules-stiletto-brides-coeur-diamant-strass',
    imageUrl: '/products/mules-talon-coeur-noir.jpg',
    color: 'Noir Strass',
    sizeOrShoeSize: '38',
    maxStock: 10,
  },
  {
    id: 'prod-shoe-3',
    variantId: 'var-sand-verni-blk-38',
    name: 'Sandales plates cuir verni croisées',
    price: 12000,
    slug: 'sandales-plates-cuir-verni-croise',
    imageUrl: '/products/sandales-plates-verni-collection.jpg',
    color: 'Bordeaux Verni',
    sizeOrShoeSize: '38',
    maxStock: 10,
  },
];

type Badge = { text: string; kind: 'love' | 'low' | 'out' } | null;

const railProducts = computed(() => {
  // API injoignable : vitrine statique, chaque carte renvoie vers la fiche article
  // (stock et identifiants de variante inconnus, l'ajout direct au panier serait refusé)
  if (products.value.length === 0) return fallbackRail.map((f) => ({ ...f, needsChoice: true, badge: null as Badge }));
  // Coups de cœur d'abord
  const sorted = [...products.value].sort((a, b) => Number(!!b.isFeatured) - Number(!!a.isFeatured));
  return sorted.map((p) => {
    const variants = p.variants || [];
    const inStock = variants.filter((x: any) => x.stockQuantity > 0);
    const v = inStock[0] || variants[0];
    const totalStock = variants.reduce((n: number, x: any) => n + Math.max(0, x.stockQuantity || 0), 0);
    // Étiquette tirée des vraies données : rupture, stock bas, ou coup de cœur de la boutique
    let badge: Badge = null;
    if (totalStock === 0) badge = { text: 'Épuisé', kind: 'out' };
    else if (totalStock <= 3) badge = { text: `Plus que ${totalStock}`, kind: 'low' };
    else if (p.isFeatured) badge = { text: 'Coup de cœur', kind: 'love' };
    return {
      // Plusieurs pointures / coloris (ou rupture) : choix sur la fiche article
      needsChoice: inStock.length !== 1,
      id: p.id,
      variantId: v?.id || p.id,
      name: p.name,
      price: p.basePrice + (v?.priceAdjustment || 0),
      slug: p.slug,
      imageUrl: p.images?.[0]?.minioUrl || '',
      color: v?.color || 'Unique',
      sizeOrShoeSize: v?.sizeOrShoeSize || 'Standard',
      maxStock: v?.stockQuantity || 0,
      badge,
    };
  });
});

const formatFcfa = (n: number) => `${new Intl.NumberFormat('fr-FR').format(n)} FCFA`;

const scrollRail = (dir: number) => {
  const el = railRef.value;
  if (!el) return;
  el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
};

const quickAddToCart = (item: any) => {
  if (item.needsChoice || item.maxStock <= 0) {
    router.push(`/product/${item.slug}`);
    return;
  }
  cartStore.addItem({
    variantId: item.variantId,
    productId: item.id,
    productName: item.name,
    imageUrl: item.imageUrl,
    color: item.color,
    sizeOrShoeSize: item.sizeOrShoeSize,
    price: item.price,
    quantity: 1,
    maxStock: item.maxStock,
  });
  toastStore.show(`Ajouté : ${item.name}`, 'success');
};

onMounted(async () => {
  try {
    const res = await ProductService.getAll();
    if (Array.isArray(res.data?.data)) {
      products.value = res.data.data;
      rescan();
    }
  } catch {
    // fallbackRail utilisé si l'API est hors ligne
  }
});
</script>

<style scoped>
/* ================= TEINTES ================= */
.tone-rose {
  --tone-bg: var(--tint-rose);
  --tone-fg: var(--tint-rose-text);
}
.tone-peach {
  --tone-bg: var(--tint-peach);
  --tone-fg: var(--tint-peach-text);
}
.tone-sage {
  --tone-bg: var(--tint-sage);
  --tone-fg: var(--tint-sage-text);
}
.tone-butter {
  --tone-bg: var(--tint-butter);
  --tone-fg: var(--tint-butter-text);
}

/* ================= HÉROS ================= */
.hero {
  position: relative;
  display: grid;
  gap: var(--s-8);
  margin-top: var(--s-4);
  padding: var(--s-8) var(--s-5) var(--s-6);
  border-radius: var(--r-xl);
  overflow: hidden;
  isolation: isolate;
  background: var(--tint-rose);
}
/* Deux grandes bulles de couleur en fond */
.hero::before,
.hero::after {
  content: '';
  position: absolute;
  z-index: -1;
  border-radius: 50%;
  pointer-events: none;
}
.hero::before {
  width: 420px;
  height: 420px;
  right: -140px;
  top: -160px;
  background: var(--tint-peach);
}
.hero::after {
  width: 260px;
  height: 260px;
  left: -120px;
  bottom: -140px;
  background: rgb(var(--c-rose-200) / 0.6);
}
.hero-txt {
  animation: rise-in var(--dur-4) var(--ease-out) both;
}
.hero-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: var(--r-full);
  background: var(--surface);
  color: var(--tint-rose-text);
  font-size: var(--fs-xs);
  font-weight: 700;
  letter-spacing: 0.04em;
  box-shadow: var(--sh-1);
}
.hero-tag svg {
  width: 14px;
  height: 14px;
}
.hero h1 {
  font-size: var(--fs-4xl);
  line-height: 1.04;
  font-weight: 400;
  letter-spacing: -0.025em;
  margin: var(--s-4) 0;
  max-width: 13ch;
  font-variation-settings: 'opsz' 144;
}
.hero h1 em {
  font-style: italic;
  color: var(--tint-rose-text);
}
.lead {
  margin: 0;
  max-width: 34em;
  color: var(--text-muted);
  font-size: var(--fs-base);
}
.cta {
  display: grid;
  gap: var(--s-3);
  margin-top: var(--s-6);
}
/* Boutons arrondis « pastille » sur la vitrine */
.cta .btn,
.how-cta .btn {
  border-radius: var(--r-full);
}
.hero-btn2 {
  --btn-bg: var(--surface);
  --btn-fg: var(--text);
  --btn-bd: var(--surface);
}
.hero-btn2:hover {
  --btn-bg: var(--surface-2);
}
.hero-proof {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s-2) var(--s-5);
  list-style: none;
  margin: var(--s-5) 0 0;
  padding: 0;
  font-size: var(--fs-sm);
  font-weight: 600;
  color: var(--text-muted);
}
.hero-proof li {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.hero-proof svg {
  width: 16px;
  height: 16px;
  color: var(--tint-rose-text);
}

.hero-vis {
  position: relative;
  max-width: 440px;
  width: 100%;
  margin: 0 auto;
  padding: 0 var(--s-6) var(--s-6) 0;
}
.hv-main {
  display: block;
  aspect-ratio: 4 / 5;
  border-radius: 999px 999px var(--r-xl) var(--r-xl);
  overflow: hidden;
  border: 6px solid var(--surface);
  background: var(--surface);
  box-shadow: var(--sh-3);
  animation: rise-in 0.7s var(--ease-out) 80ms both;
}
.hv-main img,
.hv-mini img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.9s var(--ease-out);
}
.hv-main:hover img,
.hv-mini:hover img {
  transform: scale(1.05);
}
.hv-mini {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 42%;
  aspect-ratio: 1;
  border-radius: 50%;
  overflow: hidden;
  border: 5px solid var(--surface);
  background: var(--surface);
  box-shadow: var(--sh-2);
  animation: rise-in 0.7s var(--ease-out) 220ms both;
}
.sticker {
  position: absolute;
  top: 14%;
  left: -6px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: var(--r-full);
  background: var(--ink);
  color: var(--on-ink);
  font-size: var(--fs-xs);
  font-weight: 700;
  transform: rotate(-6deg);
  box-shadow: var(--sh-2);
  animation: pop-in 0.6s var(--ease-spring) 420ms both;
}
.sticker svg {
  width: 14px;
  height: 14px;
  fill: rgb(var(--c-rose-200));
  stroke: rgb(var(--c-rose-200));
}
.price-chip {
  position: absolute;
  left: 8%;
  bottom: 8%;
  padding: 10px 14px;
  border-radius: var(--r-md);
  background: var(--surface);
  font-family: var(--font-display);
  font-size: var(--fs-md);
  line-height: 1.1;
  box-shadow: var(--sh-2);
  animation: pop-in 0.6s var(--ease-spring) 520ms both;
}
.price-chip small {
  display: block;
  margin-bottom: 2px;
  font: 600 var(--fs-2xs) / 1 var(--font-sans);
  color: var(--text-muted);
}
@keyframes pop-in {
  from {
    opacity: 0;
    scale: 0.6;
  }
}

/* ================= BANDEAU DÉFILANT ================= */
.marq {
  overflow: hidden;
  margin: var(--s-6) 0 var(--s-2);
  border-block: 1px solid rgb(var(--c-rose-200));
  background: var(--tint-rose-soft);
}
.marq-in {
  display: flex;
  width: max-content;
  padding: 14px 0;
  animation: slide 36s linear infinite;
}
.marq:hover .marq-in {
  animation-play-state: paused;
}
.marq span {
  display: inline-flex;
  align-items: center;
  gap: var(--s-6);
  padding-right: var(--s-6);
  font-family: var(--font-display);
  font-size: var(--fs-md);
  font-style: italic;
  white-space: nowrap;
  color: var(--text);
}
.marq i {
  font-style: normal;
  font-size: 10px;
  color: var(--tint-rose-text);
}
@keyframes slide {
  to {
    transform: translateX(-50%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .marq-in {
    animation: none;
    flex-wrap: wrap;
    width: auto;
  }
}

/* ================= ENGAGEMENTS ================= */
.perks {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--s-2);
  list-style: none;
  margin: var(--s-4) 0 0;
  padding: 0;
}
.perk {
  display: flex;
  flex-direction: column;
  gap: var(--s-3);
  padding: var(--s-4);
  border-radius: var(--r-lg);
  background: var(--tone-bg);
  animation: rise-in var(--dur-4) var(--ease-out) both;
}
.perk-ic {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  flex: none;
  border-radius: 50%;
  background: var(--surface);
  color: var(--tone-fg);
  transition: transform var(--dur-3) var(--ease-spring);
}
.perk:hover .perk-ic {
  transform: scale(1.08) rotate(-6deg);
}
.perk-ic svg {
  width: 20px;
  height: 20px;
  stroke-width: 1.7;
}
.perk-t {
  display: grid;
  gap: 2px;
}
.perk-t b {
  font-size: var(--fs-sm);
  font-weight: 700;
  line-height: var(--lh-snug);
}
.perk-t span {
  font-size: var(--fs-xs);
  line-height: 1.4;
  color: var(--text-muted);
}

/* ================= SECTIONS ================= */
.sec {
  padding: var(--s-12) 0 var(--s-2);
}
.sec-hd {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--s-4);
  margin-bottom: var(--s-5);
}
.sec h2 {
  margin: 4px 0 0;
  font-size: var(--fs-2xl);
  line-height: var(--lh-tight);
}
.kicker {
  font-size: var(--fs-xs);
  font-weight: 700;
  letter-spacing: var(--tracking-caps);
  text-transform: uppercase;
  color: var(--tint-rose-text);
}
.see-all {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex: none;
  font-size: var(--fs-sm);
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 4px;
  text-decoration-color: rgb(var(--c-rose-200));
}
.see-all svg {
  width: 16px;
  height: 16px;
  transition: transform var(--dur-2) var(--ease-out);
}
.see-all:hover svg {
  transform: translateX(3px);
}

/* ----- Rayons ----- */
.rayons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--s-3);
}
.rayon {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--s-3);
  padding: var(--s-3) var(--s-3) var(--s-4);
  border-radius: var(--r-xl);
  background: var(--tone-bg);
  transition: transform var(--dur-3) var(--ease-out), box-shadow var(--dur-3) var(--ease-out);
}
.rayon:hover {
  transform: translateY(-4px);
  box-shadow: var(--sh-2);
}
.rayon-img {
  display: block;
  aspect-ratio: 1;
  border-radius: calc(var(--r-xl) - 6px);
  overflow: hidden;
  background: var(--surface);
}
.rayon-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.9s var(--ease-out);
}
.rayon:hover .rayon-img img {
  transform: scale(1.06);
}
.rayon-txt {
  padding: 0 var(--s-1);
}
.rayon-txt b {
  display: block;
  font-family: var(--font-display);
  font-size: var(--fs-md);
  font-weight: 500;
  line-height: 1.15;
}
.rayon-txt span {
  font-size: var(--fs-xs);
  color: var(--tone-fg);
  font-weight: 600;
}
.rayon-go {
  position: absolute;
  top: calc(var(--s-3) + 10px);
  right: calc(var(--s-3) + 10px);
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--surface);
  color: var(--tone-fg);
  box-shadow: var(--sh-1);
  transition: transform var(--dur-3) var(--ease-out), background-color var(--dur-2);
}
.rayon-go svg {
  width: 18px;
  height: 18px;
}
.rayon:hover .rayon-go {
  transform: rotate(45deg);
}

/* ----- Rail ----- */
.rail-nav {
  display: none;
  gap: var(--s-1);
}
.rail-nav .ib {
  border: 1px solid var(--border);
  border-radius: 50%;
  background: var(--surface);
}
.rail {
  display: flex;
  gap: var(--s-3);
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: var(--gutter);
  padding: 4px var(--gutter) var(--s-4);
  margin: 0 calc(-1 * var(--gutter));
  scrollbar-width: none;
}
.rail::-webkit-scrollbar {
  display: none;
}
.rc {
  flex: 0 0 68%;
  max-width: 270px;
  scroll-snap-align: start;
  display: flex;
  flex-direction: column;
  padding: 8px;
  background: var(--tone-bg);
  border-radius: var(--r-xl);
  transition: transform var(--dur-3) var(--ease-out), box-shadow var(--dur-3) var(--ease-out);
}
.rc:hover {
  transform: translateY(-4px);
  box-shadow: var(--sh-2);
}
.rc-img {
  position: relative;
  display: block;
  aspect-ratio: 4 / 5;
  border-radius: calc(var(--r-xl) - 6px);
  background: var(--surface);
  overflow: hidden;
}
.rc-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.7s var(--ease-out);
}
.rc:hover .rc-img img {
  transform: scale(1.04);
}
.badge {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 5px 10px;
  border-radius: var(--r-full);
  font-size: var(--fs-2xs);
  font-weight: 800;
  letter-spacing: 0.02em;
  box-shadow: var(--sh-1);
}
.badge.love {
  background: var(--surface);
  color: var(--tint-rose-text);
}
.badge.low {
  background: var(--warning-soft);
  color: rgb(var(--c-warning-800));
}
.badge.out {
  background: var(--ink);
  color: var(--on-ink);
}
.rc-in {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: var(--s-3) var(--s-2) var(--s-1);
}
.rc-name {
  font-size: 15px;
  line-height: var(--lh-snug);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.rc-price {
  font-weight: 800;
  font-size: var(--fs-sm);
  color: var(--tone-fg);
}
.rc-add {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: var(--tap);
  margin-top: var(--s-3);
  padding: 0 var(--s-3);
  border: 0;
  border-radius: var(--r-full);
  background: var(--surface);
  color: var(--text);
  font: 600 var(--fs-sm) / 1.2 var(--font-sans);
  cursor: pointer;
  transition: background-color var(--dur-2), color var(--dur-2);
}
.rc-add svg {
  width: 16px;
  height: 16px;
  flex: none;
}
.rc-add:hover {
  background: var(--ink);
  color: var(--on-ink);
}
.rc-add:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
}
.rc-all {
  flex-basis: 44%;
  align-items: center;
  justify-content: center;
  gap: var(--s-3);
  padding: var(--s-5);
  text-align: center;
  font-family: var(--font-display);
  font-size: var(--fs-md);
  background: var(--surface);
  border: 2px dashed rgb(var(--c-rose-200));
}
.rc-all-ic {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: var(--tint-rose);
  color: var(--tint-rose-text);
  transition: transform var(--dur-3) var(--ease-out);
}
.rc-all:hover .rc-all-ic {
  transform: translateX(4px);
}
.rc-all svg {
  width: 20px;
  height: 20px;
}

/* ----- Comment commander ----- */
.how {
  display: grid;
  gap: var(--s-6);
  padding: var(--s-8) var(--s-5);
  border-radius: var(--r-xl);
  background: var(--tint-peach);
}
.how-hd p {
  margin: var(--s-3) 0 0;
  max-width: 34em;
  color: var(--text-muted);
  font-size: var(--fs-sm);
}
.how .kicker {
  color: var(--tint-peach-text);
}
.steps {
  display: grid;
  gap: var(--s-3);
  list-style: none;
  margin: 0;
  padding: 0;
}
.step {
  display: flex;
  align-items: flex-start;
  gap: var(--s-4);
  padding: var(--s-4);
  border-radius: var(--r-lg);
  background: var(--surface);
}
.step-n {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  flex: none;
  border-radius: 50%;
  background: var(--tint-peach);
  color: var(--tint-peach-text);
  font: 500 var(--fs-lg) / 1 var(--font-display);
}
.step b {
  display: block;
  font-size: var(--fs-base);
}
.step span span {
  font-size: var(--fs-sm);
  color: var(--text-muted);
}
.how-cta {
  display: grid;
  gap: var(--s-3);
}

/* ================= TABLETTE ================= */
@media (min-width: 720px) {
  .hero {
    grid-template-columns: 1.15fr 1fr;
    align-items: center;
    gap: var(--s-10);
    padding: var(--s-12) var(--s-12) var(--s-10);
  }
  .hero::before {
    width: 560px;
    height: 560px;
    right: -120px;
    top: -200px;
  }
  .cta,
  .how-cta {
    display: flex;
    flex-wrap: wrap;
  }
  .perks {
    grid-template-columns: repeat(4, 1fr);
    gap: var(--s-3);
  }
  .perk {
    flex-direction: row;
    align-items: center;
    padding: var(--s-4) var(--s-5);
  }
  .rayons {
    grid-template-columns: repeat(4, 1fr);
    gap: var(--s-4);
  }
  .rayon-txt b {
    font-size: var(--fs-xl);
  }
  .rail-nav {
    display: flex;
  }
  .rc {
    flex-basis: 250px;
  }
  .rc-all {
    flex-basis: 200px;
  }
  .sec {
    padding-top: var(--s-16);
  }
  .how {
    grid-template-columns: 1fr 1.2fr;
    align-items: center;
    gap: var(--s-8) var(--s-12);
    padding: var(--s-12);
  }
  .how-cta {
    grid-column: 1 / -1;
  }
  .steps {
    grid-template-columns: repeat(3, 1fr);
  }
  .step {
    flex-direction: column;
  }
}

@media (min-width: 1024px) {
  .hero {
    padding: var(--s-16) var(--s-16) var(--s-12);
  }
  .how {
    grid-template-columns: 1fr;
  }
}
</style>
