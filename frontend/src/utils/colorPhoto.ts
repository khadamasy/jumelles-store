/**
 * Lien coloris ↔ photo d'un article.
 *
 * Les données ne relient pas une photo à un coloris : on compare les mots du nom du coloris
 * (« Rose Poudré ») à ceux du nom de fichier et de la description de la photo
 * (« sac-cadenas-rose-poudre.jpg », « Sac prestige rose poudré »).
 * Le premier mot du coloris (la couleur principale) compte double, les suivants (« Verni »,
 * « Jacquard »…) départagent seulement.
 */

type Photo = { minioUrl?: string; altText?: string };

const words = (s: string): string[] =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '') // retire les accents (é → e)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3);

const photoWords = (p: Photo): Set<string> => {
  const file = (p.minioUrl || '').split('/').pop() || '';
  return new Set(words(`${file.replace(/\.[a-z0-9]+$/i, '')} ${p.altText || ''}`));
};

const score = (color: string, p: Photo): number => {
  const pw = photoWords(p);
  return words(color).reduce((n, w, i) => n + (pw.has(w) ? (i === 0 ? 2 : 1) : 0), 0);
};

/** Photo qui montre ce coloris (la première en cas d'égalité), ou null si aucune ne lui correspond */
export const photoForColor = <T extends Photo>(color: string, photos: T[]): T | null => {
  let best: T | null = null;
  let bestScore = 0;
  for (const p of photos) {
    const s = score(color, p);
    if (s > bestScore) {
      best = p;
      bestScore = s;
    }
  }
  return best;
};

/**
 * Coloris montré par cette photo, ou null : photo de groupe, ou aucune couleur principale reconnue.
 * Il faut que la couleur principale corresponde (score ≥ 2) et qu'un seul coloris l'emporte.
 */
export const colorForPhoto = (photo: Photo, colors: string[]): string | null => {
  let best: string | null = null;
  let bestScore = 0;
  let tie = false;
  for (const c of colors) {
    const s = score(c, photo);
    if (s > bestScore) {
      best = c;
      bestScore = s;
      tie = false;
    } else if (s === bestScore && s > 0) {
      tie = true;
    }
  }
  return bestScore >= 2 && !tie ? best : null;
};
