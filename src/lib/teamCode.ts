/**
 * Code d'équipe de l'espace rédaction.
 *
 * Seule l'empreinte SHA-256 est stockée ici : le code en clair n'existe nulle
 * part dans le site et ne peut pas être déduit de cette valeur.
 */
const SALT_PREFIX = 'sauvons-agri::';
const SALT_SUFFIX = '::2026';
const TEAM_CODE_HASH = 'fab7c8e9bcf37b7bd2212225ad09f3717dfcec50c535011e0f5597e028913061';

/** Neutralise les espaces, tirets et majuscules/minuscules. */
export function normalizeTeamCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/**
 * Vérifie le code d'équipe saisi en comparant son empreinte SHA-256.
 * Lève une erreur explicite si le navigateur ne peut pas calculer d'empreinte.
 */
export async function verifyTeamCode(raw: string): Promise<boolean> {
  const normalized = normalizeTeamCode(raw);
  if (normalized.length < 4) return false;

  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error(
      'Vérification impossible dans ce contexte. Ouvrez le site en HTTPS, puis réessayez.',
    );
  }

  const bytes = new TextEncoder().encode(`${SALT_PREFIX}${normalized}${SALT_SUFFIX}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hex = Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');

  return hex === TEAM_CODE_HASH;
}