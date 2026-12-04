import { defineStore } from 'pinia';
import { ref } from 'vue';
import { PhoneService } from '../services/api';

const GITHUB_RAW_BASE =
  'https://raw.githubusercontent.com/khadamasy/jumelles-store/main/frontend/public';

/**
 * Retourne une URL HTTPS publique pour la photo du sac ou de la chaussure.
 * - En local (localhost / 127.0.0.1), les images "/products/..." pointent vers le dépôt GitHub public
 *   afin que WhatsApp et le téléphone de la gérance puissent ouvrir et prévisualiser la photo.
 */
export const toAbsolutePhotoUrl = (imageUrl?: string): string => {
  if (!imageUrl) return '';
  if (/^https?:\/\//i.test(imageUrl)) {
    // Si l'URL contient localhost et /products/, basculer sur l'URL publique HTTPS
    const localMatch = imageUrl.match(/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(\/products\/.+)$/i);
    if (localMatch) {
      return `${GITHUB_RAW_BASE}${localMatch[1]}`;
    }
    return imageUrl;
  }

  const cleanPath = imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`;
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    const isLocal = host === 'localhost' || host === '127.0.0.1' || host.startsWith('192.168.');
    if (isLocal && cleanPath.startsWith('/products/')) {
      return `${GITHUB_RAW_BASE}${cleanPath}`;
    }
    return `${window.location.origin}${cleanPath}`;
  }
  return `${GITHUB_RAW_BASE}${cleanPath}`;
};

/**
 * Copie l'image réelle de l'article dans le presse-papiers (pour pouvoir aussi faire Ctrl+V dans WhatsApp).
 */
export const copyPhotoToClipboard = async (imageUrl?: string): Promise<boolean> => {
  if (!imageUrl || typeof window === 'undefined' || !navigator.clipboard || typeof ClipboardItem === 'undefined') {
    return false;
  }
  try {
    const localSrc = imageUrl.startsWith('http') ? imageUrl : imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Image load error'));
      img.src = localSrc;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || 800;
    canvas.height = img.naturalHeight || 1000;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    ctx.drawImage(img, 0, 0);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) return false;
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return true;
  } catch {
    return false;
  }
};

export const buildWhatsAppSendUrl = (message: string, phone = '221772087820'): string => {
  return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
};

/**
 * Lien de partage court d'un article : /p/<identifiant de la variante> (coloris + taille).
 * WhatsApp y trouve la photo du coloris, le nom et le prix (aperçu en haut du message) ;
 * en cliquant, la gérance arrive sur la fiche, coloris et taille déjà sélectionnés.
 */
export const buildProductShareUrl = (variantId: string): string => {
  const base = (import.meta.env.VITE_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : '')).replace(/\/$/, '');
  return `${base}/p/${encodeURIComponent(variantId)}`;
};

export type WhatsAppArticle = { variantId: string; quantity: number };

/**
 * Message de commande : le lien de chaque article (sa fiche donne déjà toutes les informations),
 * puis une phrase. Pas de détails recopiés. Quantité ajoutée seulement si elle dépasse 1.
 */
export const buildOrderWhatsAppMessage = (articles: WhatsAppArticle[]): string => {
  const links = articles
    .map((a) => `${buildProductShareUrl(a.variantId)}${a.quantity > 1 ? ` (x${a.quantity})` : ''}`)
    .join('\n');
  const phrase =
    articles.length > 1
      ? 'Je souhaite commander les articles ci-dessus. Sont-ils disponibles ?'
      : 'Je souhaite commander l’article ci-dessus. Est-il disponible ?';
  return `${links}\n\nBonjour Jumelles Store 👋\n${phrase}\nMerci de me confirmer la livraison 🙏`;
};

export const usePhoneStore = defineStore('phone', () => {
  const isOpen = ref(false);
  const phoneNumber = ref('+221 77 208 78 20');
  const phoneRaw = ref('221772087820');
  const productContext = ref<string>('');
  const productImage = ref<string>('');
  const productLocalImage = ref<string>('');
  /** Message WhatsApp prêt à envoyer (avec les liens photo), distinct du texte affiché sans lien */
  const productMessage = ref<string>('');
  const isSubmittingCallback = ref(false);
  const callbackSuccess = ref(false);
  const callbackError = ref('');
  const copied = ref(false);
  const copyFailed = ref(false);

  /**
   * context : texte affiché dans la fenêtre (sans lien) ; message : texte WhatsApp complet
   * (voir buildOrderWhatsAppMessage). Sans message, il est construit à partir du contexte et de la photo.
   */
  const openModal = (context?: string, imageUrl?: string, message?: string) => {
    productContext.value = context || '';
    productMessage.value = message || '';
    productLocalImage.value = imageUrl || '';
    productImage.value = imageUrl ? toAbsolutePhotoUrl(imageUrl) : '';
    callbackSuccess.value = false;
    callbackError.value = '';
    isOpen.value = true;
  };

  const closeModal = () => {
    isOpen.value = false;
  };

  /** « Copié » seulement si la copie a vraiment réussi (sinon le numéro reste affiché à recopier) */
  const copyPhoneNumber = async () => {
    try {
      await navigator.clipboard.writeText(phoneNumber.value);
      copied.value = true;
      copyFailed.value = false;
    } catch {
      copied.value = false;
      copyFailed.value = true;
    }
    setTimeout(() => {
      copied.value = false;
      copyFailed.value = false;
    }, 3000);
  };

  const callNow = () => {
    window.location.href = 'tel:+221772087820';
  };

  const openWhatsApp = async (customMessage?: string) => {
    let msg = customMessage;
    if (!msg) {
      if (productMessage.value) {
        msg = productMessage.value;
      } else if (productContext.value) {
        // Un seul lien, en première ligne (aperçu de la photo en haut du message)
        msg = `${productImage.value ? `${productImage.value}\n\n` : ''}Bonjour Jumelles Store, je souhaite commander :\n\n${productContext.value}`;
      } else {
        msg = `Bonjour Jumelles Store, je souhaite passer une commande par téléphone ou avoir des informations.`;
      }
    }
    // Ouverture immédiate (dans le clic) : après un await, Safari iOS bloquerait la fenêtre
    const url = buildWhatsAppSendUrl(msg, phoneRaw.value);
    window.open(url, '_blank', 'noopener,noreferrer');
    if (productLocalImage.value) {
      void copyPhotoToClipboard(productLocalImage.value);
    }
  };

  const submitCallback = async (customerName: string, customerPhone: string, notes?: string) => {
    isSubmittingCallback.value = true;
    callbackError.value = '';
    try {
      const interestWithPhoto =
        productContext.value && productImage.value && !productContext.value.includes(productImage.value)
          ? `${productContext.value} (Photo: ${productImage.value})`
          : productContext.value || 'Commande générale';

      await PhoneService.requestCallback({
        customerName,
        customerPhone,
        productInterest: interestWithPhoto,
        notes,
      });
      callbackSuccess.value = true;
      return true;
    } catch (err: any) {
      // Message affiché dans la fenêtre (et non une alerte brute du navigateur)
      callbackError.value =
        err?.response?.data?.message ||
        "Envoi impossible pour le moment. Écrivez-nous directement sur WhatsApp au +221 77 208 78 20.";
      return false;
    } finally {
      isSubmittingCallback.value = false;
    }
  };

  return {
    isOpen,
    phoneNumber,
    phoneRaw,
    productContext,
    productImage,
    productLocalImage,
    productMessage,
    isSubmittingCallback,
    callbackSuccess,
    callbackError,
    copied,
    copyFailed,
    toAbsolutePhotoUrl,
    copyPhotoToClipboard,
    buildWhatsAppSendUrl,
    openModal,
    closeModal,
    copyPhoneNumber,
    callNow,
    openWhatsApp,
    submitCallback,
  };
});
