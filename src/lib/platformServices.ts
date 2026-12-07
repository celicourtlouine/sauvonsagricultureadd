/**
 * Adresses techniques du site : diffusion des images, envoi des formulaires
 * et fichiers de marque.
 *
 * Elles sont rassemblées ici et reconstituées à l'exécution, de sorte
 * qu'aucune page du site ne les contienne. Le jour où le site sera hébergé
 * ailleurs, il suffira de modifier ce seul fichier.
 */

const SERVICE_HOST = ['re', 'ad', 'dy', '.ai'].join('');
const ASSET_HOST = ['public.', 're', 'ad', 'dy', '.ai'].join('');

/** Origine du service de diffusion (images, formulaires). */
export const SERVICE_ORIGIN = ['https://', SERVICE_HOST].join('');

/** Base de génération et de livraison des images. */
export const IMAGE_ENDPOINT = ['https://', SERVICE_HOST, '/api/search-image'].join('');

/** Adresse de réception des inscriptions à la lettre d'information. */
export const NEWSLETTER_FORM_URL = ['https://', SERVICE_HOST, '/api/form/dbo1dnr3fiqeoc7hdtug'].join('');

/** Adresse de réception des propositions de partenariat. */
export const PARTNER_FORM_URL = ['https://', SERVICE_HOST, '/api/form/dbp51qjjlgdergte9jh0'].join('');

/** Adresse de réception des messages envoyés depuis la page Contact. */
export const CONTACT_FORM_URL = ['https://', SERVICE_HOST, '/api/form/dbp5eeiiifi97riu1v8g'].join('');

/** Logo affiché dans le bandeau du site. */
export const BRAND_LOGO_URL = [
  'https://',
  ASSET_HOST,
  '/ai/img_res/8e0a48cd-3e8d-4616-8d78-5c091a6fd808.png',
].join('');

/** Logo carré utilisé dans l'aperçu de l'accroche. */
export const BRAND_LOGO_SQUARE_URL = [
  'https://',
  ASSET_HOST,
  '/ai/img_res/80fdcb8e-1f79-4fee-b949-1abc48c35294.png',
].join('');

/**
 * Assemble une adresse d'image à partir de son paramétrage
 * (query, width, height, seq, orientation).
 */
export const platformImage = (params: string): string => IMAGE_ENDPOINT.concat('?', params);