import fs from 'fs';
import path from 'path';

/**
 * Sessions de gérance fermées par une déconnexion.
 *
 * Le jeton de session est autonome (signé, valable 8 h) : effacer le cookie ne suffit pas, une copie
 * volée resterait utilisable. Chaque jeton porte un identifiant unique (jti) ; à la déconnexion il
 * est inscrit ici jusqu'à son expiration, et toute requête qui le présente est refusée.
 * Le registre est aussi écrit sur disque pour survivre à un redémarrage du serveur.
 */

const REVOKED_FILE = path.join(
  process.env.JUMELLES_DATA_DIR || path.resolve(__dirname, '../../data'),
  'revoked-sessions.json'
);

/** jti → date d'expiration du jeton (secondes depuis 1970) */
const revoked = new Map<string, number>();

const nowSec = () => Math.floor(Date.now() / 1000);

const prune = () => {
  const now = nowSec();
  for (const [jti, exp] of revoked) if (exp <= now) revoked.delete(jti);
};

const save = () => {
  try {
    fs.mkdirSync(path.dirname(REVOKED_FILE), { recursive: true });
    fs.writeFileSync(REVOKED_FILE, JSON.stringify(Object.fromEntries(revoked)), { mode: 0o600 });
  } catch (err: any) {
    console.warn(`[SÉCURITÉ] Registre des sessions fermées non enregistré sur disque : ${err.message}`);
  }
};

// Chargement au démarrage
try {
  if (fs.existsSync(REVOKED_FILE)) {
    const data = JSON.parse(fs.readFileSync(REVOKED_FILE, 'utf8'));
    for (const [jti, exp] of Object.entries(data)) {
      if (typeof exp === 'number') revoked.set(jti, exp);
    }
    prune();
  }
} catch (err: any) {
  console.warn(`[SÉCURITÉ] Lecture du registre des sessions fermées impossible : ${err.message}`);
}

/** Ferme définitivement la session (jusqu'à l'expiration naturelle du jeton) */
export const revokeSession = (jti: string, exp: number) => {
  if (!jti || !Number.isFinite(exp) || exp <= nowSec()) return;
  prune();
  revoked.set(jti, exp);
  save();
};

export const isSessionRevoked = (jti: string | undefined): boolean => !!jti && revoked.has(jti);
